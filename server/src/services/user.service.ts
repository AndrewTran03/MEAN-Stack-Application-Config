import { AppDataSourceTypeORM } from "../database/typeorm-data-source.js";
import { User } from "../entities/user.entity.js";
import { UserDTO, UserInput } from "../models/user.model.js";
import { toUserDTO } from "../shared/dto-mappers.js";
import { LogField, LOGGER } from "../shared/logging/index.js";
import { Optional } from "../shared/types.js";

class UserService {
  public async findAll(): Promise<UserDTO[]> {
    const userRepo = AppDataSourceTypeORM.getRepository(User);
    const users = await userRepo.find();
    LOGGER.info("Fetched Users2 records", LogField.int("count", users.length));
    return users.map(toUserDTO);
  }

  public async findById(id: number): Promise<Optional<UserDTO>> {
    const userRepo = AppDataSourceTypeORM.getRepository(User);
    const user = await userRepo.findOneBy({ id });
    if (user == null) {
      return null;
    }

    LOGGER.debug("Fetched Users2 record by ID", LogField.int("id", id));
    return toUserDTO(user);
  }

  public async create(input: UserInput): Promise<UserDTO> {
    const userRepo = AppDataSourceTypeORM.getRepository(User);
    const userEntity = userRepo.create({
      firstName: input.firstName,
      lastName: input.lastName,
      age: input.age,
      isActive: input.isActive
    });
    const savedUser = await userRepo.save(userEntity);
    LOGGER.info("Created Users2 record", LogField.int("id", savedUser.id));
    return toUserDTO(savedUser);
  }

  public async updateById(id: number, input: UserInput): Promise<Optional<UserDTO>> {
    const userRepo = AppDataSourceTypeORM.getRepository(User);
    const existing = await userRepo.findOneBy({ id });
    if (existing == null) {
      return null;
    }

    existing.firstName = input.firstName;
    existing.lastName = input.lastName;
    existing.age = input.age;
    existing.isActive = input.isActive;

    const updated = await userRepo.save(existing);
    LOGGER.info("Updated Users2 record", LogField.int("id", id));
    return toUserDTO(updated);
  }

  public async deleteById(id: number): Promise<boolean> {
    const userRepo = AppDataSourceTypeORM.getRepository(User);
    const result = await userRepo.delete({ id });
    const isDeleted = (result.affected ?? 0) > 0;
    if (isDeleted) {
      LOGGER.info("Deleted Users2 record", LogField.int("id", id));
    }
    return isDeleted;
  }
}

export const userService = new UserService();
