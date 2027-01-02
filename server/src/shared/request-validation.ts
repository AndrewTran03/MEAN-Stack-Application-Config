import { Request } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";

import { AppError, HTTP_STATUS_CODE } from "./api-response.js";

/**
 * Extracts and trims a required string path parameter, throwing `400` if missing.
 */
export function parseStringIdParam(req: Request, paramName = "id"): string {
  const raw = req.params[paramName];
  const trimmed = typeof raw === "string" ? raw.trim() : "";

  if (trimmed.length === 0) {
    throw new AppError(HTTP_STATUS_CODE.BAD_REQUEST, `Path parameter '${paramName}' is required`);
  }

  return trimmed;
}

/**
 * Extracts and validates a MongoDB ObjectId path parameter, throwing `400` if missing or malformed.
 */
export function parseMongoIdParam(req: Request, paramName = "id"): string {
  const id = parseStringIdParam(req, paramName);

  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(HTTP_STATUS_CODE.BAD_REQUEST, `Invalid MongoDB ID '${id}'`);
  }

  return id;
}

/**
 * Extracts and validates a positive integer path parameter, throwing `400` if missing or invalid.
 */
export function parseNumericIdParam(req: Request, paramName = "id"): number {
  const raw = parseStringIdParam(req, paramName);
  const parsed = Number(raw);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(HTTP_STATUS_CODE.BAD_REQUEST, `Path parameter '${paramName}' must be a positive integer`);
  }

  return parsed;
}

/**
 * Validates an incoming request body against a Zod schema, throwing `400` on validation errors.
 */
export function parseBodyWithSchema<TSchema extends z.ZodTypeAny>(schema: TSchema, body: unknown): z.infer<TSchema> {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new AppError(HTTP_STATUS_CODE.BAD_REQUEST, fromZodError(result.error).message);
  }

  return result.data as z.infer<TSchema>;
}

export const alienPayloadSchema = z
  .object({
    name: z.string().trim().min(1, "name cannot be empty"),
    tech: z.string().trim().min(1, "tech cannot be empty"),
    age: z.number().finite().min(0, "age cannot be negative"),
    sub: z.boolean().default(false)
  })
  .strict();

export const humanPayloadSchema = z
  .object({
    name: z.string().trim().min(1, "name cannot be empty"),
    personality: z.string().trim().min(1, "personality cannot be empty"),
    age: z.number().finite().min(0, "age cannot be negative"),
    isACitizen: z.boolean().default(false)
  })
  .strict();

export const registerPayloadSchema = z
  .object({
    username: z.string().trim().min(1, "username cannot be empty"),
    password: z.string().min(1, "password cannot be empty"),
    userLevel: z.string().trim().min(1).default("REGULAR")
  })
  .strict();

export const loginPayloadSchema = z
  .object({
    userName: z.string().trim().min(1, "userName cannot be empty").optional(),
    username: z.string().trim().min(1, "username cannot be empty").optional(),
    password: z.string().min(1, "password cannot be empty")
  })
  .strict()
  .refine((data) => data.username != null || data.userName != null, {
    message: "username or userName is required"
  });

export const userPayloadSchema = z
  .object({
    firstName: z.string().trim().min(1, "firstName cannot be empty"),
    lastName: z.string().trim().min(1, "lastName cannot be empty"),
    age: z.number().int().min(0, "age cannot be negative"),
    isActive: z.boolean().default(false)
  })
  .strict();

export const sqlUserPayloadSchema = z
  .object({
    username: z.string().trim().min(1, "username cannot be empty"),
    password: z.string().min(1, "password cannot be empty"),
    userLevel: z.string().trim().min(1).default("REGULAR")
  })
  .strict();
