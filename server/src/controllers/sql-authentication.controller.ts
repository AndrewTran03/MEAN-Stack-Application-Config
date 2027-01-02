import { Request, Response } from "express";

import { sqlAuthenticationService } from "../services/sql-authentication.service.js";
import { createExpressResponse, handleControllerError, HTTP_STATUS_CODE } from "../shared/api-response.js";
import { parseBodyWithSchema, parseNumericIdParam, sqlUserPayloadSchema } from "../shared/request-validation.js";

export function getSqlUsers(_: Request, res: Response) {
  try {
    const rows = sqlAuthenticationService.getUsers();
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: rows
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to fetch SQL users", err);
  }
}

export function getSqlUserById(req: Request, res: Response) {
  try {
    const userId = parseNumericIdParam(req);
    const found = sqlAuthenticationService.getUserById(userId);
    if (found == null) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `SQL user with ID ${userId} not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: found
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to fetch SQL user by ID", err);
  }
}

export function createSqlUser(req: Request, res: Response) {
  try {
    const payload = parseBodyWithSchema(sqlUserPayloadSchema, req.body);
    const createdUser = sqlAuthenticationService.insertUser(payload);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.CREATED,
      message: createdUser
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to insert SQL user", err);
  }
}

export function updateSqlUser(req: Request, res: Response) {
  try {
    const userId = parseNumericIdParam(req);
    const payload = parseBodyWithSchema(sqlUserPayloadSchema, req.body);
    const updatedUser = sqlAuthenticationService.updateUser(userId, payload);
    if (updatedUser == null) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `SQL user with ID ${userId} not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: updatedUser
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to update SQL user", err);
  }
}

export function deleteSqlUser(req: Request, res: Response) {
  try {
    const userId = parseNumericIdParam(req);
    const isDeleted = sqlAuthenticationService.deleteUser(userId);
    if (!isDeleted) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `SQL user with ID ${userId} not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: null
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to delete SQL user", err);
  }
}
