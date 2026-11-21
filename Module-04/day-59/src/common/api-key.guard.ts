import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { timingSafeEqual } from "node:crypto";
import type { Request } from "express";

export const API_KEY_HEADER = "x-api-key";

// 401 = "who are you?" (no key at all). 403 = "I know what you sent, and no" (wrong key).
// The expected key comes from configuration (API_KEY in .env), never from the source code.
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const header = request.headers[API_KEY_HEADER];
    const supplied = Array.isArray(header) ? header[0] : header;

    if (!supplied) throw new UnauthorizedException("API key required");

    const expected = this.config.getOrThrow<string>("API_KEY");
    if (!sameSecret(supplied, expected)) throw new ForbiddenException("Invalid API key");

    return true;
  }
}

// Constant-time comparison, so response timing does not leak how much of a guess was right.
function sameSecret(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
