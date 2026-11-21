import { Injectable, NestMiddleware } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export const REQUEST_ID_HEADER = "x-request-id";

// A client-supplied id ends up in our logs, so only accept a short, boring one.
const SAFE_ID = /^[A-Za-z0-9._-]{1,64}$/;

// Honour an incoming x-request-id, otherwise generate one. The id is set on the
// request (so guards, interceptors and handlers can read it) and on the response
// (so the caller can quote it when reporting a problem).
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const incoming = req.headers[REQUEST_ID_HEADER];
    const candidate = Array.isArray(incoming) ? incoming[0] : incoming;
    const id = candidate !== undefined && SAFE_ID.test(candidate) ? candidate : randomUUID();

    req.headers[REQUEST_ID_HEADER] = id;
    res.setHeader(REQUEST_ID_HEADER, id);
    next();
  }
}
