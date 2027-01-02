import { Request, Response } from "express";

import { AuthenticationUser, UserAuth } from "../../assets/types.js";
import { sqlAuthenticationService } from "../services/sql-authentication.service.js";
import { createExpressResponse, HTTP_STATUS_CODE } from "../shared/api-response.js";

export function getSqlUsers(_: Request, res: Response) {
  const rows = sqlAuthenticationService.getUsers();
  if (rows != null) {
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: rows
    });
  }
  return createExpressResponse(res, {
    status: HTTP_STATUS_CODE.BAD_REQUEST,
    message: "GET - FAILED"
  });
}

export function createSqlUser(req: Request, res: Response) {
  const body = req.body as UserAuth;
  const insertFields: UserAuth = {
    username: body.username,
    password: body.password,
    user_level: body.user_level
  };
  const isInserted = sqlAuthenticationService.insertUser(insertFields);
  if (isInserted) {
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.CREATED,
      message: "INSERT - TRUE"
    });
  }
  return createExpressResponse(res, {
    status: HTTP_STATUS_CODE.BAD_REQUEST,
    message: "INSERT - FALSE"
  });
}

export function deleteSqlUser(req: Request, res: Response) {
  const body = req.body as { id: number };
  const isDeleted = sqlAuthenticationService.deleteUser(body.id);
  if (isDeleted) {
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: "DELETE - TRUE"
    });
  }
  return createExpressResponse(res, {
    status: HTTP_STATUS_CODE.BAD_REQUEST,
    message: "DELETE - FALSE"
  });
}

export function updateSqlUser(req: Request, res: Response) {
  const body = req.body as AuthenticationUser;
  const updateFields: UserAuth = {
    username: body.username,
    password: body.password,
    user_level: body.user_level
  };
  const isUpdated = sqlAuthenticationService.updateUser(body.id, updateFields);
  if (isUpdated) {
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: "UPDATE - TRUE"
    });
  }
  return createExpressResponse(res, {
    status: HTTP_STATUS_CODE.BAD_REQUEST,
    message: "UPDATE - FALSE"
  });
}
