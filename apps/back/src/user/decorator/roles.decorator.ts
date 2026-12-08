import { SetMetadata } from "@nestjs/common";
import type { UserRole } from "../domain/user-role";

export const ROLES_KEY = "roles";

/** Restricts a route to the listed roles. Pair with `@UseGuards(AuthGuard, RolesGuard)`. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
