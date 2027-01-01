import { Request, Response } from "express";

import { createExpressResponse, HTTP_STATUS_CODE } from "../shared/api-response.js";

export function getExample(_: Request, res: Response) {
  return createExpressResponse(res, {
    status: HTTP_STATUS_CODE.OK,
    message: "Example GET request at /api/example"
  });
}

export function createExample(_: Request, res: Response) {
  return createExpressResponse(res, {
    status: HTTP_STATUS_CODE.CREATED,
    message: "NEW example created!"
  });
}
