import { Request, Response } from "express";

import { UserAuth } from "../../assets/types.js";
import { authenticationService } from "../services/authentication.service.js";
import { createExpressResponse, HTTP_STATUS_CODE } from "../shared/api-response.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

export async function getAuthUsers(_: Request, res: Response) {
  try {
    const currItems = await authenticationService.findAllUsers();
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: currItems
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    LOGGER.error("Did not find any users", LogField.error(err instanceof Error ? err : new Error(message)));
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message
    });
  }
}

export async function registerUser(req: Request, res: Response) {
  const body = req.body as UserAuth;
  try {
    const userInsertResult = await authenticationService.register(body);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.CREATED,
      message: userInsertResult
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    LOGGER.error(
      "Could not insert the specified user",
      LogField.error(err instanceof Error ? err : new Error(message))
    );
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message
    });
  }
}

export async function loginUser(req: Request, res: Response) {
  const body = req.body as { userName: string; password: string };
  try {
    const loginResult = await authenticationService.login(body.userName, body.password);
    if (loginResult.status === "invalid_username") {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.UNAUTHORIZED,
        message: "Invalid username"
      });
    }
    if (loginResult.status === "invalid_password") {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.UNAUTHORIZED,
        message: "Invalid password"
      });
    }
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: loginResult.user
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    LOGGER.error("Could not find the specified user", LogField.error(err instanceof Error ? err : new Error(message)));
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message
    });
  }
}
