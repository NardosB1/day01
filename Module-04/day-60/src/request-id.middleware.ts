import { Injectable, NestMiddleware } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export const REQUEST_ID_HEADER = "x-request-id";

// A client-supplied id ends up in our logs, so only accept a short, boring one.
const SAFE_ID = /^[A-Za-z0-9._-]{1,64}$/;

// Honour an incoming id when it is safe, otherwise generate one. Shared with the
// logger (src/logger.config.ts) so the log and the response header can never disagree.
export function resolveRequestId(incoming: string | string[] | undefined): string {
  const candidate = Array.isArray(incoming) ? incoming[0] : incoming;
  return candidate !== undefined && SAFE_ID.test(candidate) ? candidate : randomUUID();
}

// Set the id on the request (so guards, interceptors and handlers can read it) and on
// the response (so the caller can quote it when reporting a problem).
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const id = resolveRequestId(req.headers[REQUEST_ID_HEADER]);

    req.headers[REQUEST_ID_HEADER] = id;
    res.setHeader(REQUEST_ID_HEADER, id);
    next();
  }
}