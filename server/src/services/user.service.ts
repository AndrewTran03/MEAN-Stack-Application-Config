import { AppDataSourceTypeORM } from "../database/typeorm-data-source.js";
import { User } from "../entities/user.entity.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

type CreateUserInput = {
  firstName: string;
  lastName: string;
  age: number;
  isActive?: boolean;
};

class UserService {
  public async findAll(): Promise<User[]> {
    const userRepo = AppDataSourceTypeORM.getRepository(User);
    const users = await userRepo.find();
    LOGGER.info("Fetched Users2 records", LogField.int("count", users.length));
    return users;
  }

  public async create(input: CreateUserInput): Promise<User> {
    const userRepo = AppDataSourceTypeORM.getRepository(User);
    const userEntity = userRepo.create({
      firstName: input.firstName,
      lastName: input.lastName,
      age: input.age,
      isActive: input.isActive ?? false
    });
    const savedUser = await userRepo.save(userEntity);
    LOGGER.info("Created Users2 record", LogField.int("id", savedUser.id));
    return savedUser;
  }
}

export const userService = new UserService();
