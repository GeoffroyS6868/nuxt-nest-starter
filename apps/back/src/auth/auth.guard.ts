import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { fromNodeHeaders } from "better-auth/node";
import type { AuthenticatedRequest } from "src/common/types/authenticated.interface";
import { isUserRole } from "src/user/domain/user-role";
import { BETTER_AUTH } from "./better-auth";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** The part of Better Auth the guard reads, so tests can stub it. */
export interface SessionReader {
  api: {
    getSession(input: {
      headers: Headers;
    }): Promise<{ user: { id: string; email: string; role?: string | null } } | null>;
  };
}

/** Requires a Better Auth session cookie and attaches its user to the request. */
@Injectable()
export class AuthGuard implements CanActivate {
  private readonly allowedOrigins: string[];

  constructor(
    @Inject(BETTER_AUTH) private readonly auth: SessionReader,
    config: ConfigService,
  ) {
    this.allowedOrigins = config.getOrThrow<string[]>("cors_origins");
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const origin = request.headers.origin;

    if (origin && !SAFE_METHODS.has(request.method) && !this.allowedOrigins.includes(origin)) {
      throw new ForbiddenException("Request origin is not allowed.");
    }

    const session = await this.auth.api.getSession({ headers: fromNodeHeaders(request.headers) });
    if (!session) {
      throw new UnauthorizedException("Sign in to continue.");
    }

    const { id, email, role } = session.user;
    if (!isUserRole(role)) {
      throw new ForbiddenException("Your account has no valid role. Ask an admin to set it.");
    }
    request.user = { id, email, role };
    return true;
  }
}
