/**
 * MikroORM entity registry — single manifest for CLI and runtime.
 *
 * Layout convention:
 * - Feature barrels (`*.schemas.ts`) for domains with multiple related entities.
 * - Single `*.entity.ts` files for standalone entities.
 *
 * Datetime conventions (schema `.type()`):
 * - `timestamptz` — instants (createdAt, updatedAt)
 * - `date` — calendar-only fields
 */
import { AccountSchema, SessionSchema, VerificationSchema } from "./auth/persistence/auth.schemas";
import {
  JwksSchema,
  OauthAccessTokenSchema,
  OauthClientAssertionSchema,
  OauthClientResourceSchema,
  OauthClientSchema,
  OauthConsentSchema,
  OauthRefreshTokenSchema,
  OauthResourceSchema,
} from "./auth/persistence/oauth.schemas";
import { UserSchema } from "./user/domain/user.entity";

export const mikroOrmEntities = [
  UserSchema,
  SessionSchema,
  AccountSchema,
  VerificationSchema,
  JwksSchema,
  OauthClientSchema,
  OauthResourceSchema,
  OauthClientResourceSchema,
  OauthRefreshTokenSchema,
  OauthAccessTokenSchema,
  OauthConsentSchema,
  OauthClientAssertionSchema,
];
