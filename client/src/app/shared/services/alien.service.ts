import { Injectable } from "@angular/core";
import { map, Observable, tap, throwError } from "rxjs";
import { fromZodError } from "zod-validation-error";

import { LoggerService } from "../logging/logging.service";
import { LogField } from "../logging/logging.types";
import { AlienSchema } from "../models/alien.schema";
import { Alien, AlienBase, AlienWire, BACKEND_API_ENDPOINTS } from "../types";
import { HTTPService } from "./api.service";

@Injectable({
  providedIn: "root"
})
export class AlienService {
  private readonly baseEndpoint = BACKEND_API_ENDPOINTS.ALIENS;

  constructor(
    private readonly httpService: HTTPService,
    private readonly loggerService: LoggerService
  ) {}

  public getAliens(): Observable<Alien[]> {
    return this.httpService.get<AlienWire[]>(this.baseEndpoint).pipe(
      map((res) => res.response.map((item) => this.hydrateAlien(item))),
      tap((aliens) =>
        this.loggerService.debug(
          "Fetched aliens",
          LogField.int("count", aliens.length)
        )
      )
    );
  }

  public getAlienById(id: string): Observable<Alien> {
    return this.httpService
      .get<AlienWire>(`${this.baseEndpoint}/${encodeURIComponent(id)}`)
      .pipe(
        map((res) => this.hydrateAlien(res.response)),
        tap((alien) =>
          this.loggerService.debug(
            "Fetched alien",
            LogField.string("id", alien.id)
          )
        )
      );
  }

  public insertAlien(alienToInsert: AlienBase): Observable<Alien> {
    const validatedPayload = this.validatePayload(alienToInsert);
    if (validatedPayload instanceof Error) {
      return throwError(() => validatedPayload);
    }

    return this.httpService
      .post<AlienWire>(this.baseEndpoint, validatedPayload)
      .pipe(
        map((res) => this.hydrateAlien(res.response)),
        tap((alien) =>
          this.loggerService.info(
            "Inserted alien",
            LogField.string("id", alien.id)
          )
        )
      );
  }

  public updateAlien(id: string, alienToUpdate: AlienBase): Observable<Alien> {
    const validatedPayload = this.validatePayload(alienToUpdate);
    if (validatedPayload instanceof Error) {
      return throwError(() => validatedPayload);
    }

    return this.httpService
      .put<AlienWire>(
        `${this.baseEndpoint}/${encodeURIComponent(id)}`,
        validatedPayload
      )
      .pipe(
        map((res) => this.hydrateAlien(res.response)),
        tap((alien) =>
          this.loggerService.info(
            "Updated alien",
            LogField.string("id", alien.id)
          )
        )
      );
  }

  public deleteAlien(alienToDeleteId: string): Observable<null> {
    return this.httpService
      .delete<null>(
        `${this.baseEndpoint}/${encodeURIComponent(alienToDeleteId)}`
      )
      .pipe(
        map((res) => res.response),
        tap(() =>
          this.loggerService.info(
            "Deleted alien",
            LogField.string("id", alienToDeleteId)
          )
        )
      );
  }

  private hydrateAlien(wire: AlienWire): Alien {
    return {
      ...wire,
      createdAt: new Date(wire.createdAt),
      updatedAt: new Date(wire.updatedAt)
    };
  }

  private validatePayload(payload: AlienBase): AlienBase | Error {
    const result = AlienSchema.safeParse(payload);
    if (!result.success) {
      const errorMessage = fromZodError(result.error).toString();
      this.loggerService.error(errorMessage);
      return new Error(errorMessage);
    }
    return result.data;
  }
}
