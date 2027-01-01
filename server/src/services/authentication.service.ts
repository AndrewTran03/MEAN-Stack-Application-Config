import bcrypt from "bcrypt";

import { UserAuth } from "../../assets/types.js";
import { UserAuthModel } from "../models/user-auth.model.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

type LoginResult = { status: "ok"; user: UserAuth } | { status: "invalid_username" } | { status: "invalid_password" };

const SALT_ROUNDS = 10;

class AuthenticationService {
  private requestCount = 0;

  public async findAllUsers() {
    const currItems = await UserAuthModel.find();

    LOGGER.info(
      "Fetched users",
      LogField.int("requestIndex", this.requestCount),
      LogField.int("count", currItems.length)
    );
    this.requestCount++;
    return currItems;
  }

  public async register(fields: UserAuth) {
    const hashedPassword = bcrypt.hashSync(fields.password, SALT_ROUNDS);
    const newUserToInsert = new UserAuthModel({
      username: fields.username,
      password: hashedPassword,
      user_level: fields.user_level
    });

    const userInsertResult = await newUserToInsert.save();
    LOGGER.info("Registered user successfully", LogField.string("username", fields.username));
    return userInsertResult;
  }

  public async login(username: string, password: string): Promise<LoginResult> {
    const matchingUser = await UserAuthModel.findOne<UserAuth>({ username });
    if (matchingUser == null) {
      LOGGER.warn("Login failed: unknown username", LogField.string("username", username));
      return { status: "invalid_username" };
    }

    const isValidUser = bcrypt.compareSync(password, matchingUser.password);
    if (isValidUser) {
      LOGGER.info("User signed in", LogField.string("username", username));
      return { status: "ok", user: matchingUser };
    }

    LOGGER.warn("Login failed: invalid password", LogField.string("username", username));
    return { status: "invalid_password" };
  }
}

export const authenticationService = new AuthenticationService();
