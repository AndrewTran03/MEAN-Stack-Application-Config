// Shared TypeScript Types & Constants Used Throughout the Frontend:

// Reference: https://www.totaltypescript.com/concepts/the-prettify-helper
export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

export type ApiSuccessResponse<TResponse> = {
  response: TResponse;
};

export type ApiResponse<TResponse, TError = string> =
  | { response: TResponse; error?: never }
  | { response?: never; error: TError };

export type Optional<T> = T | null;

export type WithoutId<T> = Omit<T, "id">;

export const BACKEND_API_ENDPOINTS = {
  ALIENS: "/api/alien",
  HUMANS: "/api/human",
  USERS: "/api/user",
  SQL_USERS: "/api/sql-users",
  AUTH_USERS: "/api/auth/users",
  REGISTER: "/api/register",
  LOGIN: "/api/login"
} as const;

// Example Type
export type GenericUser = {
  id: number;
  fName: string;
};

export type EntityWireMetadata = {
  readonly id: string;
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type EntityMetadata = {
  readonly id: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type AlienBase = {
  name: string;
  tech: string;
  age: number;
  sub: boolean;
};

export type AlienWire = Prettify<EntityWireMetadata & AlienBase>;

export type Alien = Prettify<EntityMetadata & AlienBase>;
