import { Request, Response } from "express";

import { userService } from "../services/user.service.js";
import { createExpressResponse, handleControllerError, HTTP_STATUS_CODE } from "../shared/api-response.js";
import { parseBodyWithSchema, parseNumericIdParam, userPayloadSchema } from "../shared/request-validation.js";

export async function getUsers(_: Request, res: Response) {
  try {
    const users = await userService.findAll();
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: users
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to fetch users from Users2", err);
  }
}

export async function getUserById(req: Request, res: Response) {
  try {
    const userId = parseNumericIdParam(req);
    const user = await userService.findById(userId);
    if (user == null) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `User with ID ${userId} not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: user
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to fetch user from Users2", err);
  }
}

export async function createUser(req: Request, res: Response) {
  try {
    const payload = parseBodyWithSchema(userPayloadSchema, req.body);
    const createdUser = await userService.create(payload);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.CREATED,
      message: createdUser
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to create user in Users2", err);
  }
}

export async function updateUser(req: Request, res: Response) {
  try {
    const userId = parseNumericIdParam(req);
    const payload = parseBodyWithSchema(userPayloadSchema, req.body);
    const updatedUser = await userService.updateById(userId, payload);
    if (updatedUser == null) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `User with ID ${userId} not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: updatedUser
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to update user in Users2", err);
  }
}

export async function deleteUser(req: Request, res: Response) {
  try {
    const userId = parseNumericIdParam(req);
    const isDeleted = await userService.deleteById(userId);
    if (!isDeleted) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `User with ID ${userId} not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: null
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to delete user from Users2", err);
  }
}
