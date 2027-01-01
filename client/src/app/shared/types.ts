// Shared Typescript Types/Interfaces/Other Global-Variables Used Throughout the Project:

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

export const HTTP_REQUEST_METHODS = {
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  PATCH: "PATCH",
  DELETE: "DELETE",
  HEAD: "HEAD",
  OPTIONS: "OPTIONS",
  DEFAULT_DOES_NOT_WORK: "DEFAULT_DOES_NOT_WORK"
} as const;

export const BACKEND_API_ENDPOINTS = {
  ALIENS: "/api/alien"
} as const;

export const backendUrlBase = "http://localhost:3000";

// Example Type
export type GenericUser = {
  id: number;
  fName: string;
};

// Required with All MongoDB Entries:
export type MongoDBEntry = {
  readonly _id: string; // Primary Key (IDentifier)
  readonly __v: number; // Version Number (Auto-Increments - Avoiding Duplicate Entry-Modification)
  readonly createdDate: string;
  readonly updatedDate: string;
};

type MongoDBCombined<T> = Prettify<MongoDBEntry & T>;

// Required for CRUD Operations with the fetch() API:
export type JsonRequestConfig = {
  method: keyof typeof HTTP_REQUEST_METHODS;
  headers?: Record<string, string>;
  body?: string;
};

export type APIErrorResponse = {
  errorLoc: string;
  errorMsg: string;
};

export type AlienBase = {
  name: string;
  tech: string;
  age: number;
  sub: boolean;
};

export type Alien = MongoDBCombined<AlienBase>;
