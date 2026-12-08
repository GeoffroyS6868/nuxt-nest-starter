import { getCookie } from "h3";
import { useUser } from "~/composables/state";
import { getProfile, SESSION_COOKIES } from "~/composables/user";

/**
 * Resolves session once per app load.
 * `undefined` = unknown, `null` = guest, `User` = authenticated.
 *
 * SSR skips the profile request when the httpOnly Better Auth session cookie is absent.
 * Read the cookie with h3 `getCookie` (not `useCookie`) so Nuxt never tries to
 * re-serialize the httpOnly session token into the payload / Set-Cookie.
 */
export default defineNuxtRouteMiddleware(async () => {
  const user = useUser();

  if (user.value !== undefined) {
    return;
  }

  if (import.meta.client) {
    user.value = await getProfile();
    return;
  }

  if (import.meta.server) {
    const event = useRequestEvent();
    const signedIn = SESSION_COOKIES.some((name) => Boolean(event && getCookie(event, name)));
    if (!signedIn) {
      user.value = null;
      return;
    }
  }

  user.value = await getProfile();
});
