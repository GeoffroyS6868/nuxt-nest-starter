import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  createLocalJWKSet,
  errors,
  jwtVerify,
  type JSONWebKeySet,
  type JWTPayload,
  type JWTVerifyGetKey,
} from "jose";
import { z } from "zod";
import {
  BETTER_AUTH,
  MCP_SCOPE,
  mcpOAuthUrls,
  type McpOAuthUrls,
  type BetterAuth,
} from "src/auth/better-auth";

const KEYS_MAX_AGE_MS = 10 * 60_000;

const accessClaims = z.object({
  sub: z.string(),
  azp: z.string(),
  scope: z.string().default(""),
});

export type McpTokenCheck =
  | { status: "valid"; userId: string; clientId: string }
  | { status: "invalid" }
  | { status: "insufficient_scope" };

export function bearerToken(header: string | undefined): string | null {
  const match = /^Bearer\s+(\S+)$/i.exec(header ?? "");
  return match?.[1] ?? null;
}

/** Verifies the JWT access tokens Better Auth's OAuth provider signs for the MCP resource. */
@Injectable()
export class McpAccessTokenVerifier {
  private keys: { getKey: JWTVerifyGetKey; loadedAt: number } | null = null;
  private readonly urls: McpOAuthUrls;

  constructor(
    @Inject(BETTER_AUTH) private readonly auth: BetterAuth,
    config: ConfigService,
  ) {
    this.urls = mcpOAuthUrls(config.getOrThrow<string>("api_url"));
  }

  /** Accepts a token only while the client keeps the user's consent, so revoking it signs out. */
  async check(token: string): Promise<McpTokenCheck> {
    const claims = accessClaims.safeParse(await this.verify(token));
    if (!claims.success) {
      return { status: "invalid" };
    }

    const { sub: userId, azp: clientId, scope } = claims.data;
    if (!scope.split(" ").includes(MCP_SCOPE)) {
      return { status: "insufficient_scope" };
    }

    const { adapter } = await this.auth.$context;
    const consent = await adapter.findOne({
      model: "oauthConsent",
      where: [
        { field: "clientId", value: clientId },
        { field: "userId", value: userId },
      ],
    });

    return consent === null ? { status: "invalid" } : { status: "valid", userId, clientId };
  }

  private async verify(token: string, reload = false): Promise<JWTPayload | null> {
    try {
      const { payload } = await jwtVerify(token, await this.getKey(reload), {
        issuer: this.urls.issuer,
        audience: this.urls.resource,
      });
      return payload;
    } catch (error) {
      return !reload && error instanceof errors.JWKSNoMatchingKey ? this.verify(token, true) : null;
    }
  }

  private async getKey(reload: boolean): Promise<JWTVerifyGetKey> {
    if (!reload && this.keys && Date.now() - this.keys.loadedAt < KEYS_MAX_AGE_MS) {
      return this.keys.getKey;
    }
    const jwks: JSONWebKeySet = await this.auth.api.getJwks();
    this.keys = { getKey: createLocalJWKSet(jwks), loadedAt: Date.now() };
    return this.keys.getKey;
  }
}
