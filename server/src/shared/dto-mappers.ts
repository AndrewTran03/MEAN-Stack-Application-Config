import type { HydratedDocument } from "mongoose";

import type { User } from "../entities/user.entity.js";
import type { AlienBase, AlienDTO } from "../models/alien.model.js";
import type { HumanBase, HumanDTO } from "../models/human.model.js";
import type { AuthenticationUser, SQLUserDTO } from "../models/sql-auth.model.js";
import type { UserDTO } from "../models/user.model.js";
import type { AuthUserDTO, UserAuthInput } from "../models/user-auth.model.js";

type MongoTimestampFields = {
  created_date?: Date | string;
  updated_date?: Date | string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

type MongoEntityMetadata = {
  id: string;
  createdAt: string;
  updatedAt: string;
};

function toIsoTimestamp(value: Date | string | undefined): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string" && value.length > 0) {
    return new Date(value).toISOString();
  }
  return new Date(0).toISOString();
}

function extractMongoMetadata<T>(doc: HydratedDocument<T>): MongoEntityMetadata {
  const raw = doc.toObject() as MongoTimestampFields & { _id: { toString(): string } };
  // eslint-disable-next-line no-underscore-dangle -- Mongoose persists document IDs under `_id`
  const id = raw._id.toString();

  return {
    id,
    createdAt: toIsoTimestamp(raw.created_date ?? raw.createdAt),
    updatedAt: toIsoTimestamp(raw.updated_date ?? raw.updatedAt)
  };
}

/**
 * Maps a Mongoose `Alien` document into a clean API DTO.
 */
export function toAlienDTO(doc: HydratedDocument<AlienBase>): AlienDTO {
  return {
    ...extractMongoMetadata(doc),
    name: doc.name,
    tech: doc.tech,
    age: doc.age,
    sub: doc.sub
  };
}

/**
 * Maps a Mongoose `Human` document into a clean API DTO.
 */
export function toHumanDTO(doc: HydratedDocument<HumanBase>): HumanDTO {
  return {
    ...extractMongoMetadata(doc),
    name: doc.name,
    personality: doc.personality,
    age: doc.age,
    isACitizen: doc.isACitizen
  };
}

/**
 * Maps a Mongoose `UserAuth` document into a public API DTO without exposing `password`.
 */
export function toAuthUserDTO(doc: HydratedDocument<UserAuthInput>): AuthUserDTO {
  return {
    ...extractMongoMetadata(doc),
    username: doc.username,
    userLevel: doc.userLevel
  };
}

/**
 * Maps a TypeORM `User` entity into a clean API DTO with ISO timestamps.
 */
export function toUserDTO(entity: User): UserDTO {
  return {
    id: entity.id,
    firstName: entity.firstName,
    lastName: entity.lastName,
    age: entity.age,
    isActive: entity.isActive,
    createdAt: toIsoTimestamp(entity.createdAt),
    updatedAt: toIsoTimestamp(entity.updatedAt)
  };
}

/**
 * Maps an internal SQLite authentication record into a public DTO without exposing `password`.
 */
export function toSQLUserDTO(record: AuthenticationUser): SQLUserDTO {
  return {
    id: record.id,
    username: record.username,
    userLevel: record.userLevel
  };
}
