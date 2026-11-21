import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from "@nestjs/common";
import type { Request, Response } from "express";
import { Observable, tap } from "rxjs";
import { REQUEST_ID_HEADER } from "./request-id.middleware.js";

// Writes exactly ONE line per request that reaches a handler: method, path, handler
// name, outcome, duration and request id.
//
// The line is written on the response's "finish" event rather than inside the
// observable, for two reasons: it always carries the status code the client really
// got (after the exception filter has run), and it can only fire once per request.
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger("HTTP");

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const startedAt = performance.now();
    const handler = `${context.getClass().name}.${context.getHandler().name}`;
    let failure: string | undefined;

    res.once("finish", () => {
      const ms = (performance.now() - startedAt).toFixed(1);
      const requestId = String(res.getHeader(REQUEST_ID_HEADER) ?? "-");
      const line = `${req.method} ${req.path} ${handler} ${res.statusCode} ${ms}ms rid=${requestId}`;

      if (failure === undefined && res.statusCode < 400) {
        this.logger.log(`OK   ${line}`);
      } else {
        this.logger.warn(`FAIL ${line} (${failure ?? "error response"})`);
      }
    });

    // Only remembers WHAT failed; the line above is what gets written.
    return next.handle().pipe(
      tap({
        error: (err: unknown) => {
          failure = err instanceof Error ? err.name : "unknown error";
        },
      }),
    );
  }
}
