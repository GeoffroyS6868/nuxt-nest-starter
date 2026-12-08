import { User } from "./user.entity";

export const USER_REPOSITORY = Symbol("USER_REPOSITORY");

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  existsByUserName(userName: string, excludeUserId?: string): Promise<boolean>;
  save(user: User): Promise<void>;
}
