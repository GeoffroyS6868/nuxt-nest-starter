import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { createAuthClient } from "better-auth/vue";
import type { LocationQuery } from "vue-router";

/**
 * Better Auth's client. Its OAuth provider plugin carries a signed MCP sign-in request
 * (`?sig=…`) through login and consent.
 */
export function useAuthClient() {
  return createAuthClient({
    baseURL: useRuntimeConfig().public.apiBase,
    basePath: "/auth",
    fetchOptions: { credentials: "include" },
    plugins: [oauthProviderClient()],
  });
}

/** The answer Better Auth gives once an MCP sign-in can resume. */
export interface OAuthRedirect {
  redirect?: boolean;
  url?: string;
}

/** Follows the URL Better Auth returns once an MCP sign-in can resume. */
export function followOAuthRedirect(data: OAuthRedirect | null | undefined): boolean {
  if (data?.redirect !== true || !data.url) {
    return false;
  }
  window.location.assign(data.url);
  return true;
}

export function isOAuthSignIn(query: LocationQuery): boolean {
  return query.sig !== undefined;
}
