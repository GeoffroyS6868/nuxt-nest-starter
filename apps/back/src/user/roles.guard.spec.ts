import { describe, expect, it } from "vitest";
import { ForbiddenException, type ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ExecutionContextHost } from "@nestjs/core/helpers/execution-context-host";
import type { AuthenticatedUser } from "src/common/types/authenticated.interface";
import { Roles } from "./decorator/roles.decorator";
import type { UserRole } from "./domain/user-role";
import { RolesGuard } from "./roles.guard";

class Routes {
  @Roles("admin")
  adminOnly() {}

  open() {}
}

function createContext(handler: () => void, user?: AuthenticatedUser): ExecutionContext {
  return new ExecutionContextHost([{ user }], Routes, handler);
}

function userWith(role: UserRole): AuthenticatedUser {
  return { id: "user-1", email: "a@b.com", role };
}

describe("RolesGuard", () => {
  const guard = new RolesGuard(new Reflector());
  const routes = new Routes();

  it("allows a listed role", () => {
    expect(guard.canActivate(createContext(routes.adminOnly, userWith("admin")))).toBe(true);
  });

  it("rejects another role", () => {
    expect(() => guard.canActivate(createContext(routes.adminOnly, userWith("user")))).toThrow(
      ForbiddenException,
    );
  });

  it("rejects a request without a user", () => {
    expect(() => guard.canActivate(createContext(routes.adminOnly))).toThrow(ForbiddenException);
  });

  it("rejects a route without @Roles()", () => {
    expect(() => guard.canActivate(createContext(routes.open, userWith("admin")))).toThrow(
      ForbiddenException,
    );
  });
});
