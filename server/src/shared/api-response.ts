import { Response } from "express";

import { LogField, LOGGER } from "./logging/index.js";

type SuccessMessage<T> = {
  response: T;
};

/**
 * Returns a standardized JSON object for a successful payload.
 * Normalizes `undefined` to `null` so the `"response"` key is never omitted by JSON serialization.
 */
export function onSuccessMsg<T = null>(msg: T): SuccessMessage<T extends undefined ? null : T> {
  const normalized = (msg ?? null) as T extends undefined ? null : T;
  return { response: normalized };
}

type ErrMessage = {
  error: string;
};

/**
 * Returns a standardized JSON object for an error message.
 */
export function onErrorMsg(errMsg: string): ErrMessage {
  const normalized = errMsg.trim();
  return { error: normalized.length > 0 ? normalized : "Unknown server error" };
}

export const HTTP_SUCCESS_STATUS_CODE = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202
} as const;

export const HTTP_ERROR_STATUS_CODE = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  IM_A_TEAPOT: 418,
  UNPROCESSABLE_CONTENT: 422,
  INTERNAL_SERVER_ERROR: 500
} as const;

/* HTTP Status Codes */
export const HTTP_STATUS_CODE = {
  ...HTTP_SUCCESS_STATUS_CODE,
  ...HTTP_ERROR_STATUS_CODE
} as const;
export type HTTPSuccessStatusCodeValues = (typeof HTTP_SUCCESS_STATUS_CODE)[keyof typeof HTTP_SUCCESS_STATUS_CODE];
export type HTTPErrorStatusCodeValues = (typeof HTTP_ERROR_STATUS_CODE)[keyof typeof HTTP_ERROR_STATUS_CODE];

export type ExpressResFieldsReturnStatus<T = string> =
  | {
      status: HTTPSuccessStatusCodeValues;
      message: T;
    }
  | {
      status: HTTPErrorStatusCodeValues;
      message: string;
    };

/**
 * Typed HTTP error carrying the status code to emit via `createExpressResponse`.
 */
export class AppError extends Error {
  public readonly status: HTTPErrorStatusCodeValues;

  public constructor(status: HTTPErrorStatusCodeValues, message: string) {
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}

/**
 * Converts an unknown thrown value into an `Error` instance.
 */
export function toError(err: unknown): Error {
  return err instanceof Error ? err : new Error(String(err));
}

function isErrorStatus(
  returnStatus: ExpressResFieldsReturnStatus<unknown>
): returnStatus is { status: HTTPErrorStatusCodeValues; message: string } {
  return returnStatus.status >= 400;
}

/**
 * Returns a formatted Express Response object (handling both
 * success `{ response }` and error `{ error }` cases appropriately).
 */
export function createExpressResponse<T = string>(
  res: Response,
  returnStatus: ExpressResFieldsReturnStatus<T>
): Response {
  const jsonResponse = isErrorStatus(returnStatus)
    ? onErrorMsg(returnStatus.message)
    : onSuccessMsg(returnStatus.message);

  return res.status(returnStatus.status).json(jsonResponse);
}

/**
 * Logs an unexpected or typed controller error and responds with a standardized `{ error }` payload.
 */
export function handleControllerError(
  res: Response,
  logContext: string,
  err: unknown,
  fallbackStatus: HTTPErrorStatusCodeValues = HTTP_STATUS_CODE.INTERNAL_SERVER_ERROR
): Response {
  const error = toError(err);
  const status = err instanceof AppError ? err.status : fallbackStatus;

  if (status >= 500) {
    LOGGER.error(logContext, LogField.error(error));
  } else {
    LOGGER.warn(logContext, LogField.string("error", error.message));
  }

  return createExpressResponse(res, {
    status,
    message: error.message
  });
}
