export type UserRole = "user" | "admin";

export interface User {
  id: string;
  role: UserRole;
  email: string;
  userName: string;
  avatarUrl: string | null;
}
