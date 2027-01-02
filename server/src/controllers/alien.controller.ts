import { Request, Response } from "express";

import { alienService } from "../services/alien.service.js";
import { createExpressResponse, handleControllerError, HTTP_STATUS_CODE } from "../shared/api-response.js";
import { alienPayloadSchema, parseBodyWithSchema, parseMongoIdParam } from "../shared/request-validation.js";

export async function getAliens(_: Request, res: Response) {
  try {
    const currItems = await alienService.findAll();
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: currItems
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to fetch aliens", err);
  }
}

export async function getAlienById(req: Request, res: Response) {
  try {
    const alienId = parseMongoIdParam(req);
    const found = await alienService.findById(alienId);
    if (found == null) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `Alien with ID '${alienId}' not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: found
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Failed to fetch alien by ID", err);
  }
}

export async function createAlien(req: Request, res: Response) {
  try {
    const payload = parseBodyWithSchema(alienPayloadSchema, req.body);
    const alienInsertResult = await alienService.create(payload);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.CREATED,
      message: alienInsertResult
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Could not insert the specified alien", err);
  }
}

export async function updateAlien(req: Request, res: Response) {
  try {
    const alienId = parseMongoIdParam(req);
    const payload = parseBodyWithSchema(alienPayloadSchema, req.body);
    const alienUpdateResult = await alienService.updateById(alienId, payload);
    if (alienUpdateResult == null) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `Alien with ID '${alienId}' not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: alienUpdateResult
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Could not update the specified alien", err);
  }
}

export async function deleteAlien(req: Request, res: Response) {
  try {
    const alienId = parseMongoIdParam(req);
    const isDeleted = await alienService.deleteById(alienId);
    if (!isDeleted) {
      return createExpressResponse(res, {
        status: HTTP_STATUS_CODE.NOT_FOUND,
        message: `Alien with ID '${alienId}' not found`
      });
    }

    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: null
    });
  } catch (err: unknown) {
    return handleControllerError(res, "Could not delete the specified alien", err);
  }
}
