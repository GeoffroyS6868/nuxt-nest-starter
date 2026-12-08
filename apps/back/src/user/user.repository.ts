import { EntityRepository, type FilterQuery } from "@mikro-orm/core";
import { User } from "./domain/user.entity";
import { IUserRepository } from "./domain/user.repository.interface";

export class UserRepository extends EntityRepository<User> implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    return this.findOne({ id });
  }

  async existsByUserName(userName: string, excludeUserId?: string): Promise<boolean> {
    const where: FilterQuery<User> = excludeUserId
      ? { userName, id: { $ne: excludeUserId } }
      : { userName };
    const count = await this.count(where);
    return count > 0;
  }

  async save(user: User): Promise<void> {
    user.updatedAt = new Date();
    await this.em.persist(user).flush();
  }
}
