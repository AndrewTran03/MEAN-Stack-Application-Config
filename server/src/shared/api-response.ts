import { Response } from "express";

type SuccessMessage<T> = {
  response: T;
};

/**
 * Returns a standardized JSON object for a successful message.
 */
export function onSuccessMsg<T = string>(msg: T): SuccessMessage<T> {
  return { response: msg };
}

type ErrMessage = {
  error: string;
};

/**
 * Returns a standardized JSON object for an error message.
 */
export function onErrorMsg(errMsg: string): ErrMessage {
  return { error: new Error(errMsg).message };
}

/* HTTP Status Codes */
export const HTTP_STATUS_CODE = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  IM_A_TEAPOT: 418,
  UNPROCESSABLE_CONTENT: 422,
  INTERNAL_SERVER_ERROR: 500
} as const;
type HTTPStatusCodeKeys = keyof typeof HTTP_STATUS_CODE;
type HTTPStatusCodeValues = (typeof HTTP_STATUS_CODE)[HTTPStatusCodeKeys];

export type ExpressResFieldsReturnStatus<T = string> = {
  status: HTTPStatusCodeValues;
  message: T | string;
};

/**
 * Generates a default state Express Response object.
 */
export function getDefaultExpressReturnStatus<T = string>(): ExpressResFieldsReturnStatus<T> {
  return {
    status: HTTP_STATUS_CODE.OK,
    message: ""
  };
}

/**
 * Returns a formatted Express Response object (handling both
 * success and error cases appropriately).
 */
export function createExpressResponse<T = string>(
  res: Response,
  returnStatus: ExpressResFieldsReturnStatus<T>
): Response {
  const responseStatus = returnStatus.status.toString();
  const jsonResponse =
    responseStatus.startsWith("4") || responseStatus.startsWith("5")
      ? onErrorMsg(returnStatus.message as string)
      : onSuccessMsg(returnStatus.message);

  return res.status(returnStatus.status).json(jsonResponse);
}
