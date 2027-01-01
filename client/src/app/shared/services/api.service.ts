import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams
} from "@angular/common/http";
import { Injectable } from "@angular/core";
import {
  catchError,
  map,
  Observable,
  OperatorFunction,
  pipe,
  throwError
} from "rxjs";

import { LoggerService } from "../logging/logging.service";
import { LogField } from "../logging/logging.types";
import { ApiResponse, ApiSuccessResponse } from "../types";
import { API_BACKEND_URL } from "../utils/server";
import { DisplayService } from "./display.service";

export type Primitive = string | number | boolean;
export type PlainObject = Record<
  string,
  Primitive | readonly Primitive[] | undefined
>;

export type HttpOptions<TParams extends PlainObject = PlainObject> = {
  headers?: HttpHeaders | { [header: string]: string | string[] };
  params?: TParams;
  withCredentials?: boolean;
};

type MappedHttpOptions = Omit<HttpOptions, "params"> & {
  params?: HttpParams;
};

@Injectable({
  providedIn: "root"
})
export class HTTPService {
  private readonly baseUrl = API_BACKEND_URL;

  constructor(
    private readonly http: HttpClient,
    private readonly displayService: DisplayService,
    private readonly loggerService: LoggerService
  ) {}

  public get<TResponse = unknown, TParams extends PlainObject = PlainObject>(
    endpoint: string,
    options?: HttpOptions<TParams>
  ): Observable<ApiSuccessResponse<TResponse>> {
    return this.http
      .get<
        TResponse | ApiResponse<TResponse>
      >(this.resolveUrl(endpoint), this.mapOptions(options))
      .pipe(this.handleResponse<TResponse>());
  }

  // Post: Creates a new resource (non-idempotent).
  public post<TResponse = unknown, TParams extends PlainObject = PlainObject>(
    endpoint: string,
    body: unknown,
    options?: HttpOptions<TParams>
  ): Observable<ApiSuccessResponse<TResponse>> {
    return this.http
      .post<
        TResponse | ApiResponse<TResponse>
      >(this.resolveUrl(endpoint), body, this.mapOptions(options))
      .pipe(this.handleResponse<TResponse>());
  }

  // Put: Replaces an entire existing resource (idempotent).
  public put<TResponse = unknown, TParams extends PlainObject = PlainObject>(
    endpoint: string,
    body: unknown,
    options?: HttpOptions<TParams>
  ): Observable<ApiSuccessResponse<TResponse>> {
    return this.http
      .put<
        TResponse | ApiResponse<TResponse>
      >(this.resolveUrl(endpoint), body, this.mapOptions(options))
      .pipe(this.handleResponse<TResponse>());
  }

  // Patch: Partially updates specific fields of an existing resource.
  public patch<TResponse = unknown, TParams extends PlainObject = PlainObject>(
    endpoint: string,
    body: unknown,
    options?: HttpOptions<TParams>
  ): Observable<ApiSuccessResponse<TResponse>> {
    return this.http
      .patch<
        TResponse | ApiResponse<TResponse>
      >(this.resolveUrl(endpoint), body, this.mapOptions(options))
      .pipe(this.handleResponse<TResponse>());
  }

  public delete<TResponse = unknown, TParams extends PlainObject = PlainObject>(
    endpoint: string,
    options?: HttpOptions<TParams>
  ): Observable<ApiSuccessResponse<TResponse>> {
    return this.http
      .delete<
        TResponse | ApiResponse<TResponse>
      >(this.resolveUrl(endpoint), this.mapOptions(options))
      .pipe(this.handleResponse<TResponse>());
  }

  private handleResponse<TResponse>(): OperatorFunction<
    TResponse | ApiResponse<TResponse>,
    ApiSuccessResponse<TResponse>
  > {
    return pipe(
      map((payload) => this.normalizeSuccessResponse<TResponse>(payload)),
      catchError((error: unknown) => {
        const message = this.extractErrorMessage(error);
        const err = error instanceof Error ? error : new Error(message);
        this.loggerService.error(
          "[HTTPService] Request failed",
          LogField.string("message", message),
          LogField.error(err)
        );
        this.displayService.showErrorModal(message);
        return throwError(() => new Error(message));
      })
    );
  }

  private normalizeSuccessResponse<TResponse>(
    payload: TResponse | ApiResponse<TResponse>
  ): ApiSuccessResponse<TResponse> {
    if (
      typeof payload === "object" &&
      payload !== null &&
      !Array.isArray(payload)
    ) {
      const keys = Object.keys(payload);
      if (keys.length === 1) {
        if (keys[0] === "error") {
          throw new Error((payload as { error: string }).error);
        }

        if (keys[0] === "response") {
          return payload as ApiSuccessResponse<TResponse>;
        }
      }
    }

    return { response: payload as TResponse };
  }

  private extractErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (
        typeof error.error === "object" &&
        error.error !== null &&
        "error" in error.error &&
        typeof (error.error as { error?: unknown }).error === "string"
      ) {
        return (error.error as { error: string }).error;
      }

      if (error.error instanceof ErrorEvent) {
        return `Client Error: ${error.error.message}`;
      }

      return `Server Error: ${error.status} - ${error.message}`;
    }

    if (error instanceof Error) {
      return error.message;
    }

    return "Unknown HTTP error";
  }

  private mapOptions<TParams extends PlainObject>(
    options?: HttpOptions<TParams>
  ): MappedHttpOptions | undefined {
    if (options == null) {
      return;
    }

    const { params, ...rest } = options;

    if (params == null) {
      return rest;
    }

    const flattened: Record<string, string | string[]> = {};

    for (const [key, value] of Object.entries(params)) {
      if (value == null) {
        continue;
      }

      flattened[key] = Array.isArray(value) ? value.map(String) : String(value);
    }

    return {
      ...rest,
      params: new HttpParams({
        fromObject: flattened
      })
    };
  }

  private resolveUrl(endpoint: string): string {
    if (/^https?:\/\//i.test(endpoint)) {
      return endpoint;
    }

    return `${this.baseUrl.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;
  }
}
