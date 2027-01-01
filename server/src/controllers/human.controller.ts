import { Request, Response } from "express";

import { Human } from "../../assets/types.js";
import { humanService } from "../services/human.service.js";
import { createExpressResponse, HTTP_STATUS_CODE } from "../shared/api-response.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

export async function getHumans(_: Request, res: Response) {
  try {
    const currItems = await humanService.findAll();
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: currItems
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    LOGGER.error("Did not find any humans", LogField.error(err instanceof Error ? err : new Error(message)));
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message
    });
  }
}

export async function createHuman(req: Request, res: Response) {
  const body = req.body as Human;
  try {
    const humanInsertResult = await humanService.create(body);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.CREATED,
      message: humanInsertResult
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    LOGGER.error(
      "Could not insert the specified human",
      LogField.error(err instanceof Error ? err : new Error(message))
    );
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message
    });
  }
}

export async function updateHuman(req: Request, res: Response) {
  const body = req.body as Human & { _id: string };
  // eslint-disable-next-line no-underscore-dangle
  const humanToUpdateId = body._id;
  const humanToUpdateFields: Human = {
    name: body.name,
    personality: body.personality,
    age: body.age,
    isACitizen: body.isACitizen
  };

  try {
    const humanUpdateResult = await humanService.updateById(humanToUpdateId, humanToUpdateFields);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: humanUpdateResult
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    LOGGER.error(
      "Could not update the specified human",
      LogField.error(err instanceof Error ? err : new Error(message))
    );
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message
    });
  }
}

export async function deleteHuman(req: Request, res: Response) {
  const body = req.body as { _id: string };
  // eslint-disable-next-line no-underscore-dangle
  const humanToDeleteId = body._id;

  try {
    const humanDeleteResult = await humanService.deleteById(humanToDeleteId);
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.OK,
      message: humanDeleteResult
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    LOGGER.error(
      "Could not delete the specified human",
      LogField.error(err instanceof Error ? err : new Error(message))
    );
    return createExpressResponse(res, {
      status: HTTP_STATUS_CODE.BAD_REQUEST,
      message
    });
  }
}
