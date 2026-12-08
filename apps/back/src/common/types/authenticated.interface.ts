import { FastifyRequest } from "fastify";
import type { UserRole } from "src/user/domain/user-role";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends FastifyRequest {
  user?: AuthenticatedUser;
}

export interface AuthenticatedUserRequest extends FastifyRequest {
  user: AuthenticatedUser;
}
