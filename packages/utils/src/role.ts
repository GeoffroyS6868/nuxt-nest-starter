import type { User } from "@starter/types";

export function isAdmin(user: User | null | undefined): boolean {
  return user?.role === "admin";
}
