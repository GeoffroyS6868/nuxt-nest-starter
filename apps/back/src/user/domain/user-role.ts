import type { UserRole as ClientUserRole } from "@starter/types";
import type { ApiErrorBody } from "@starter/utils";

/** Every user has one role, stored as a string. Add a role here and in `@starter/types`. */
export const USER_ROLES = ["user", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const DEFAULT_USER_ROLE: UserRole = "user";

/** Compile-time parity with `@starter/types` (workspace package smoke). */
type AssertExact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const _userRoleParity: AssertExact<UserRole, ClientUserRole> = true;
void _userRoleParity;

/** Compile-time link proving `@starter/utils` resolves in the Nest graph. */
export type NestLinkedApiErrorBody = ApiErrorBody;

export function isUserRole(value: unknown): value is UserRole {
  return USER_ROLES.some((role) => role === value);
}
