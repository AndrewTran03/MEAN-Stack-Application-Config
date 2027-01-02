import { Request, Response } from "express";

import { authenticationService } from "../services/authentication.service.js";
import { createExpressResponse, handleControllerError, HTTP_STATUS_CODE } from "../shared/api-response.js";
import { loginPayloadSchema, parseBodyWithSchema, registerPayloadSchema } from "../shared/request-validation.js";

export async function getAuthUsers(_: Request, res: Response) {
  try {
    const currItems = await authenticationService.findAllUsers();
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: currItems
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to fetch auth users", err);
  }
}

export async function registerUser(req: Request, res: Response) {
  try {
    const payload = parseBodyWithSchema(registerPayloadSchema, req.body);
    const userInsertResult = await authenticationService.register(payload);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.CREATED,
      message: userInsertResult
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Could not register the specified user", err);
  }
}

export async function loginUser(req: Request, res: Response) {
  try {
    const payload = parseBodyWithSchema(loginPayloadSchema, req.body);
    const username = payload.username ?? payload.userName ?? "";
    const user = await authenticationService.login(username, payload.password);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: user
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to log in user", err);
  }
}
