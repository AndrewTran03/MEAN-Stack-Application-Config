import { Injectable } from "@angular/core";
import { map, Observable, tap } from "rxjs";
import { fromZodError } from "zod-validation-error";

import { FrontendParser } from "../frontend.parser";
import { LoggerService } from "../logging/logging.service";
import { LogField } from "../logging/logging.types";
import { AlienSchema } from "../models/alien.schema";
import { Alien, AlienBase, BACKEND_API_ENDPOINTS } from "../types";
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
    return this.httpService.get<unknown[]>(this.baseEndpoint).pipe(
      map((res) => FrontendParser.parseAlienEntries(res.response)),
      tap((aliens) =>
        this.loggerService.debug(
          "Fetched aliens",
          LogField.int("count", aliens.length)
        )
      )
    );
  }

  public insertAlien(alienToInsert: AlienBase): Observable<unknown> {
    const result = AlienSchema.safeParse(alienToInsert);
    if (!result.success) {
      this.loggerService.error(fromZodError(result.error).toString());
    }

    return this.httpService.post(this.baseEndpoint, alienToInsert).pipe(
      map((res) => res.response),
      tap(() => this.loggerService.info("Inserted alien"))
    );
  }

  public deleteAlien(alienToDeleteId: string): Observable<unknown> {
    return this.httpService
      .delete(`${this.baseEndpoint}/${encodeURIComponent(alienToDeleteId)}`)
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

  public updateAlien(alienToUpdate: Alien): Observable<unknown> {
    const alienToUpdateParseCheck: AlienBase = {
      name: alienToUpdate.name,
      tech: alienToUpdate.tech,
      age: alienToUpdate.age,
      sub: alienToUpdate.sub
    };
    const result = AlienSchema.safeParse(alienToUpdateParseCheck);
    if (!result.success) {
      this.loggerService.error(fromZodError(result.error).toString());
    }

    return this.httpService.put(this.baseEndpoint, alienToUpdate).pipe(
      map((res) => res.response),
      tap(() => this.loggerService.info("Updated alien"))
    );
  }
}
