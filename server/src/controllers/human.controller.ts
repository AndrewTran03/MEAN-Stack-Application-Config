import { Request, Response } from "express";

import { humanService } from "../services/human.service.js";
import { createExpressResponse, handleControllerError, HTTP_STATUS_CODE } from "../shared/api-response.js";
import { humanPayloadSchema, parseBodyWithSchema, parseMongoIdParam } from "../shared/request-validation.js";

export async function getHumans(_: Request, res: Response) {
  try {
    const currItems = await humanService.findAll();
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: currItems
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to fetch humans", err);
  }
}

export async function getHumanById(req: Request, res: Response) {
  try {
    const humanId = parseMongoIdParam(req);
    const found = await humanService.findById(humanId);
    if (found == null) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `Human with ID '${humanId}' not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: found
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to fetch human by ID", err);
  }
}

export async function createHuman(req: Request, res: Response) {
  try {
    const payload = parseBodyWithSchema(humanPayloadSchema, req.body);
    const humanInsertResult = await humanService.create(payload);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.CREATED,
      message: humanInsertResult
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Could not insert the specified human", err);
  }
}

export async function updateHuman(req: Request, res: Response) {
  try {
    const humanId = parseMongoIdParam(req);
    const payload = parseBodyWithSchema(humanPayloadSchema, req.body);
    const humanUpdateResult = await humanService.updateById(humanId, payload);
    if (humanUpdateResult == null) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `Human with ID '${humanId}' not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: humanUpdateResult
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Could not update the specified human", err);
  }
}

export async function deleteHuman(req: Request, res: Response) {
  try {
    const humanId = parseMongoIdParam(req);
    const isDeleted = await humanService.deleteById(humanId);
    if (!isDeleted) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `Human with ID '${humanId}' not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: null
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Could not delete the specified human", err);
  }
}
