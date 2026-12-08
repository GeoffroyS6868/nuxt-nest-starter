import { defineEntity, p } from "@mikro-orm/core";
import { UserRepository } from "../user.repository";
import { DEFAULT_USER_ROLE, type UserRole } from "./user-role";

/** Better Auth creates and signs in users; Nest reads them and edits the profile. */
export class User {
  id!: string;
  role: UserRole = DEFAULT_USER_ROLE;
  email!: string;
  emailVerified = false;
  userName!: string;
  avatarUrl: string | null;
  createdAt = new Date();
  updatedAt = new Date();

  constructor(email: string, userName: string, avatarUrl: string | null = null) {
    this.email = email;
    this.userName = userName;
    this.avatarUrl = avatarUrl;
  }
}

export const UserSchema = defineEntity({
  class: User,
  repository: () => UserRepository,
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    role: p.string().$type<UserRole>().default(DEFAULT_USER_ROLE),
    email: p.string().unique(),
    emailVerified: p.boolean().default(false).hidden(),
    userName: p.string(),
    avatarUrl: p.string().nullable(),
    createdAt: p.datetime().type("timestamptz").defaultRaw("now()"),
    updatedAt: p.datetime().type("timestamptz").defaultRaw("now()").hidden(),
  },
});
