import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";

export const ROLES_KEY = "roles";
export const ROLE_HEADER = "x-role";

// @Roles("staff") only STORES metadata on the handler or class (compare your Day 54
// @Role stretch goal). RolesGuard is the part that reads it back and enforces it.
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // getAllAndOverride: the handler's @Roles wins over the class's @Roles.
    const required = this.reflector.getAllAndOverride<string[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // No @Roles anywhere on this route: nothing to enforce.
    if (!required || required.length === 0) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const header = request.headers[ROLE_HEADER];
    const role = Array.isArray(header) ? header[0] : header;

    if (role === undefined || !required.includes(role)) {
      throw new ForbiddenException(`Requires role: ${required.join(", ")}`);
    }
    return true;
  }
}
