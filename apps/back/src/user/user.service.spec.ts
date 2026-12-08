import { beforeEach, describe, expect, it, vi } from "vitest";
import { Test, TestingModule } from "@nestjs/testing";
import { ConflictException, NotFoundException } from "@nestjs/common";
import { UserService } from "./user.service";
import { USER_REPOSITORY } from "./domain/user.repository.interface";
import { User } from "./domain/user.entity";

describe("UserService", () => {
  let service: UserService;
  const userRepository = {
    findById: vi.fn(),
    existsByUserName: vi.fn(),
    save: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserService, { provide: USER_REPOSITORY, useValue: userRepository }],
    }).compile();

    service = module.get(UserService);
  });

  describe("updateUserName", () => {
    it("updates the username when it is available", async () => {
      const user = new User("a@b.com", "alice");
      user.id = "user-1";
      userRepository.findById.mockResolvedValue(user);
      userRepository.existsByUserName.mockResolvedValue(false);

      const updated = await service.updateUserName("user-1", "alice2");

      expect(updated.userName).toBe("alice2");
      expect(userRepository.existsByUserName).toHaveBeenCalledWith("alice2", "user-1");
      expect(userRepository.save).toHaveBeenCalledWith(user);
    });

    it("throws ConflictException when the username is taken", async () => {
      const user = new User("a@b.com", "alice");
      user.id = "user-1";
      userRepository.findById.mockResolvedValue(user);
      userRepository.existsByUserName.mockResolvedValue(true);

      await expect(service.updateUserName("user-1", "bob")).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it("throws NotFoundException when the user does not exist", async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(service.updateUserName("missing", "name")).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
