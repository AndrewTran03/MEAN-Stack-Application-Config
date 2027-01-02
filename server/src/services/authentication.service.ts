import bcrypt from "bcrypt";

import { AuthUserDTO, UserAuthInput, UserAuthModel } from "../models/user-auth.model.js";
import { AppError, HTTP_STATUS_CODE } from "../shared/api-response.js";
import { toAuthUserDTO } from "../shared/dto-mappers.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

const SALT_ROUNDS = 10;

class AuthenticationService {
  private requestCount = 0;

  public async findAllUsers(): Promise<AuthUserDTO[]> {
    const docs = await UserAuthModel.find();

    LOGGER.info("Fetched users", LogField.int("requestIndex", this.requestCount), LogField.int("count", docs.length));
    this.requestCount++;
    return docs.map(toAuthUserDTO);
  }

  public async register(fields: UserAuthInput): Promise<AuthUserDTO> {
    const existing = await UserAuthModel.findOne({ username: fields.username });
    if (existing != null) {
      throw new AppError(HTTP_STATUS_CODE.CONFLICT, `Username '${fields.username}' is already registered`);
    }

    const hashedPassword = bcrypt.hashSync(fields.password, SALT_ROUNDS);
    const newUserToInsert = new UserAuthModel({
      username: fields.username,
      password: hashedPassword,
      userLevel: fields.userLevel
    });

    const saved = await newUserToInsert.save();
    LOGGER.info("Registered user successfully", LogField.string("username", fields.username));
    return toAuthUserDTO(saved);
  }

  public async login(username: string, password: string): Promise<AuthUserDTO> {
    const matchingUser = await UserAuthModel.findOne({ username });
    if (matchingUser == null) {
      LOGGER.warn("Login failed: unknown username", LogField.string("username", username));
      throw new AppError(HTTP_STATUS_CODE.UNAUTHORIZED, "Invalid username");
    }

    const isValidUser = bcrypt.compareSync(password, matchingUser.password);
    if (!isValidUser) {
      LOGGER.warn("Login failed: invalid password", LogField.string("username", username));
      throw new AppError(HTTP_STATUS_CODE.UNAUTHORIZED, "Invalid password");
    }

    LOGGER.info("User signed in", LogField.string("username", username));
    return toAuthUserDTO(matchingUser);
  }
}

export const authenticationService = new AuthenticationService();
