import { UserDto } from "./dto/user.dto";
import { User } from "./domain/user.entity";

export class UserMapper {
  static toDto(user: User): UserDto {
    return {
      id: user.id,
      role: user.role,
      email: user.email,
      userName: user.userName,
      avatarUrl: user.avatarUrl ?? undefined,
    };
  }
}
