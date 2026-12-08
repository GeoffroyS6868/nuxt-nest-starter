import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { User } from "./domain/user.entity";
import { IUserRepository, USER_REPOSITORY } from "./domain/user.repository.interface";

@Injectable()
export class UserService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }

  async updateUserName(userId: string, userName: string): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    if (user.userName !== userName) {
      const taken = await this.userRepository.existsByUserName(userName, userId);
      if (taken) {
        throw new ConflictException("This username is already taken. Choose a different name.");
      }
      user.userName = userName;
      await this.userRepository.save(user);
    }

    return user;
  }
}
