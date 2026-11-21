import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  RequestTimeoutException,
} from "@nestjs/common";
import { Observable, TimeoutError, catchError, throwError, timeout } from "rxjs";

export const REQUEST_TIMEOUT_MS = 5000;

// If the handler has not answered within five seconds, answer 408 instead.
// (The underlying work is not cancelled; the caller just stops waiting for it.)
@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      timeout(REQUEST_TIMEOUT_MS),
      catchError((err: unknown) =>
        err instanceof TimeoutError
          ? throwError(() => new RequestTimeoutException("Request timed out after 5 seconds"))
          : throwError(() => err),
      ),
    );
  }
}
