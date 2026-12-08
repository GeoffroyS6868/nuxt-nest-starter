import { oauthProvider } from "@better-auth/oauth-provider";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import type { Pool } from "pg";
import { mcpOAuth } from "./oauth/mcp-oauth.plugin";
import { isRegisteredStandIn } from "./oauth/oauth-client-registration";
import { DEFAULT_USER_ROLE } from "../user/domain/user-role";

const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
const SESSION_REFRESH_SECONDS = 24 * 60 * 60;

export const AUTH_BASE_PATH = "/auth";
export const MCP_SCOPE = "starter:mcp";
export const MCP_SCOPES_SUPPORTED = [MCP_SCOPE, "offline_access"];

export const BETTER_AUTH = Symbol("BetterAuth");

export interface McpOAuthUrls {
  issuer: string;
  resource: string;
}

/** The OAuth issuer and the MCP resource it signs access tokens for. */
export function mcpOAuthUrls(apiUrl: string): McpOAuthUrls {
  const origin = apiUrl.replace(/\/$/, "");
  return { issuer: `${origin}${AUTH_BASE_PATH}`, resource: `${origin}/mcp` };
}

function toColumnName(name: string): string {
  return name.replaceAll(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
}

function snakeCaseFields(fields: readonly string[]): Record<string, string> {
  return Object.fromEntries(fields.map((field) => [field, toColumnName(field)]));
}

/** Maps a plugin schema onto snake_case tables and columns, like MikroORM's naming strategy. */
function snakeCaseSchema(schema: Record<string, { fields: object }>) {
  return Object.fromEntries(
    Object.entries(schema).map(([model, { fields }]) => [
      model,
      { modelName: toColumnName(model), fields: snakeCaseFields(Object.keys(fields)) },
    ]),
  );
}

function oauthProviderOptions(frontUrl: string) {
  return {
    loginPage: `${frontUrl}/login`,
    consentPage: `${frontUrl}/oauth/consent`,
    allowDynamicClientRegistration: true,
    allowUnauthenticatedClientRegistration: true,
    enforcePerClientResources: false,
    scopes: ["openid", "profile", "email", ...MCP_SCOPES_SUPPORTED],
    validateRedirectUri: (uri: string, registeredUris: readonly string[], matches: boolean) =>
      matches || isRegisteredStandIn(uri, registeredUris),
  } satisfies Parameters<typeof oauthProvider>[0];
}

export interface BetterAuthSettings {
  apiUrl: string;
  frontUrl: string;
  secret: string;
  trustedOrigins: string[];
  google: { clientId: string; clientSecret: string };
  cookieDomain: string | undefined;
  secureCookies: boolean;
}

export function createBetterAuth(database: Pool, settings: BetterAuthSettings) {
  const { issuer, resource } = mcpOAuthUrls(settings.apiUrl);
  const oauthOptions = oauthProviderOptions(settings.frontUrl);
  const googleConfigured = Boolean(settings.google.clientId && settings.google.clientSecret);

  return betterAuth({
    appName: "Nuxt Nest Starter",
    baseURL: settings.apiUrl,
    basePath: AUTH_BASE_PATH,
    secret: settings.secret,
    trustedOrigins: settings.trustedOrigins,
    database,
    telemetry: { enabled: false },
    user: {
      fields: {
        ...snakeCaseFields(["createdAt", "emailVerified", "updatedAt"]),
        name: "user_name",
        image: "avatar_url",
      },
      // Exposed on the session for AuthGuard; sign-up cannot set it.
      additionalFields: {
        role: { type: "string", required: false, defaultValue: DEFAULT_USER_ROLE, input: false },
      },
    },
    session: {
      expiresIn: SESSION_TTL_SECONDS,
      updateAge: SESSION_REFRESH_SECONDS,
      fields: snakeCaseFields([
        "createdAt",
        "expiresAt",
        "ipAddress",
        "updatedAt",
        "userAgent",
        "userId",
      ]),
    },
    account: {
      accountLinking: { enabled: true, trustedProviders: ["google"] },
      fields: snakeCaseFields([
        "accessToken",
        "accessTokenExpiresAt",
        "accountId",
        "createdAt",
        "idToken",
        "providerId",
        "refreshToken",
        "refreshTokenExpiresAt",
        "updatedAt",
        "userId",
      ]),
    },
    verification: {
      fields: snakeCaseFields(["createdAt", "expiresAt", "updatedAt"]),
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 100,
    },
    socialProviders: googleConfigured
      ? {
          google: {
            clientId: settings.google.clientId,
            clientSecret: settings.google.clientSecret,
            prompt: "select_account",
          },
        }
      : {},
    rateLimit: {
      enabled: true,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 60, max: 5 },
      },
    },
    plugins: [
      jwt({
        jwt: { issuer },
        disableSettingJwtHeader: true,
        schema: snakeCaseSchema(jwt().schema),
      }),
      oauthProvider({
        ...oauthOptions,
        schema: snakeCaseSchema(oauthProvider(oauthOptions).schema),
      }),
      mcpOAuth({ resource, defaultScope: MCP_SCOPES_SUPPORTED.join(" ") }),
    ],
    advanced: {
      cookiePrefix: "starter",
      useSecureCookies: settings.secureCookies,
      crossSubDomainCookies: settings.cookieDomain
        ? { enabled: true, domain: settings.cookieDomain }
        : undefined,
      database: { generateId: "uuid" },
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] },
    },
  });
}

export type BetterAuth = ReturnType<typeof createBetterAuth>;
