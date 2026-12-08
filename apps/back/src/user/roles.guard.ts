import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { AuthenticatedRequest } from "src/common/types/authenticated.interface";
import { ROLES_KEY } from "./decorator/roles.decorator";
import type { UserRole } from "./domain/user-role";

/** Allows the roles set with `@Roles()`. Runs after `AuthGuard`, which attaches the user. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles?.length) {
      throw new ForbiddenException("This route has no @Roles(). Contact a maintainer.");
    }

    const user = context.switchToHttp().getRequest<AuthenticatedRequest>().user;
    if (!user || !roles.includes(user.role)) {
      throw new ForbiddenException("Your role does not allow this action.");
    }
    return true;
  }
}
