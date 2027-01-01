import { Request, Response } from "express";

import { Alien } from "../../assets/types.js";
import { alienService } from "../services/alien.service.js";
import { createExpressResponse, HTTP_STATUS_CODE } from "../shared/api-response.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

export async function getAliens(_: Request, res: Response) {
  try {
    const currItems = await alienService.findAll();
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: currItems
    });
  } catch (err: unknown) {
    LOGGER.error("Did not find any aliens", LogField.error(err instanceof Error ? err : new Error(String(err))));
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message: "No items found in MongoDB database"
    });
  }
}

export async function createAlien(req: Request, res: Response) {
  const body = req.body as Partial<Alien>;
  try {
    const alienInsertResult = await alienService.create(body);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.CREATED,
      message: alienInsertResult
    });
  } catch (err: unknown) {
    LOGGER.error(
      "Could not insert the specified alien",
      LogField.error(err instanceof Error ? err : new Error(String(err)))
    );
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message: "Failed to insert into the MongoDB database"
    });
  }
}

export async function updateAlien(req: Request, res: Response) {
  const body = req.body as Alien & { _id: string };
  // eslint-disable-next-line no-underscore-dangle
  const alienToUpdateId = body._id;
  const alienToUpdateFields: Alien = {
    name: body.name,
    tech: body.tech,
    age: body.age,
    sub: body.sub
  };

  try {
    const alienUpdateResult = await alienService.updateById(alienToUpdateId, alienToUpdateFields);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: alienUpdateResult
    });
  } catch (err: unknown) {
    LOGGER.error(
      "Could not update the specified alien",
      LogField.error(err instanceof Error ? err : new Error(String(err)))
    );
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message: "Failed to update the MongoDB database"
    });
  }
}

export async function deleteAlien(req: Request, res: Response) {
  const alienToDeleteId = req.params["_id"] ?? "";
  try {
    const alienDeleteResult = await alienService.deleteById(alienToDeleteId);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: alienDeleteResult
    });
  } catch (err: unknown) {
    LOGGER.error(
      "Could not delete the specified alien",
      LogField.error(err instanceof Error ? err : new Error(String(err)))
    );
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message: "Failed to delete from the MongoDB database"
    });
  }
}
