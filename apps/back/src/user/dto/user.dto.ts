import type { UserRole } from "../domain/user-role";

export class UserDto {
  id!: string;
  role!: UserRole;
  email!: string;
  userName!: string;
  avatarUrl?: string;
}
