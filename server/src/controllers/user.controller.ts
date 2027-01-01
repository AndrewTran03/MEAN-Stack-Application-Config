import { Request, Response } from "express";

import { userService } from "../services/user.service.js";
import { createExpressResponse, HTTP_STATUS_CODE } from "../shared/api-response.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

export async function getUsers(_: Request, res: Response) {
  try {
    const users = await userService.findAll();
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: users
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    LOGGER.error("Failed to fetch users from Users2", LogField.error(err instanceof Error ? err : new Error(message)));
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.INTERNAL_SERVER_ERROR,
      message
    });
  }
}

export async function createUser(req: Request, res: Response) {
  const body = req.body as {
    firstName: string;
    lastName: string;
    age: number;
    isActive?: boolean;
  };

  try {
    const createdUser = await userService.create(body);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.CREATED,
      message: createdUser
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    LOGGER.error("Failed to create user in Users2", LogField.error(err instanceof Error ? err : new Error(message)));
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message
    });
  }
}
