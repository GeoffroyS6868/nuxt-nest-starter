import { describe, expect, it, vi } from "vitest";
import { ForbiddenException, UnauthorizedException, type ExecutionContext } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { AuthGuard, type SessionReader } from "./auth.guard";

const ALLOWED_ORIGIN = "http://localhost:4000";

function createGuard(session: Awaited<ReturnType<SessionReader["api"]["getSession"]>>) {
  const auth: SessionReader = { api: { getSession: vi.fn().mockResolvedValue(session) } };
  const config = { getOrThrow: () => [ALLOWED_ORIGIN] } as unknown as ConfigService;
  return new AuthGuard(auth, config);
}

interface FakeRequest {
  method: string;
  headers: { origin?: string };
  user?: { id: string; email: string; role: string };
}

function createContext(request: FakeRequest): ExecutionContext {
  return { switchToHttp: () => ({ getRequest: () => request }) } as ExecutionContext;
}

describe("AuthGuard", () => {
  it("rejects a request without a session", async () => {
    const guard = createGuard(null);

    await expect(
      guard.canActivate(createContext({ method: "GET", headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it("attaches the session user", async () => {
    const guard = createGuard({ user: { id: "user-1", email: "a@b.com", role: "user" } });
    const request: FakeRequest = { method: "GET", headers: {} };

    await expect(guard.canActivate(createContext(request))).resolves.toBe(true);
    expect(request.user).toEqual({ id: "user-1", email: "a@b.com", role: "user" });
  });

  it("rejects a write from an unknown origin", async () => {
    const guard = createGuard({ user: { id: "user-1", email: "a@b.com", role: "user" } });

    await expect(
      guard.canActivate(
        createContext({ method: "PATCH", headers: { origin: "https://evil.example" } }),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("accepts a write from the front origin", async () => {
    const guard = createGuard({ user: { id: "user-1", email: "a@b.com", role: "user" } });

    await expect(
      guard.canActivate(createContext({ method: "PATCH", headers: { origin: ALLOWED_ORIGIN } })),
    ).resolves.toBe(true);
  });

  it("rejects a session whose role is unknown", async () => {
    const guard = createGuard({ user: { id: "user-1", email: "a@b.com", role: "editor" } });

    await expect(
      guard.canActivate(createContext({ method: "GET", headers: {} })),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
