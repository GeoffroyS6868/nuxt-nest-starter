import type { User } from "@starter/types";
import { apiFetch } from "~/utils/apiFetch";

/** Better Auth session cookies, with and without the `__Secure-` prefix used over HTTPS. */
export const SESSION_COOKIES = ["__Secure-starter.session_token", "starter.session_token"];

export async function getProfile(): Promise<User | null> {
  try {
    const res = await apiFetch<{ user?: User }>("/user/profile", {
      method: "GET",
    });
    return res.user ?? null;
  } catch {
    return null;
  }
}

export async function updateUserName(userName: string): Promise<User> {
  const res = await apiFetch<{ user: User }>("/user/profile", {
    method: "PATCH",
    body: { userName },
  });
  return res.user;
}

export async function logout(): Promise<void> {
  const user = useUser();
  const { error } = await useAuthClient().signOut();
  if (error) {
    console.error("Logout failed:", error);
    throw new Error("Logout failed");
  }
  user.value = null;
  await navigateTo("/login");
}
