import { Injectable } from "@angular/core";
import { catchError, map, Observable, throwError } from "rxjs";

import { LoggerService } from "../logging/logging.service";
import { LogField } from "../logging/logging.types";
import { Data } from "../models/data.model";
import { HTTPService } from "./api.service";

@Injectable({
  providedIn: "root"
})
export class ExecutionService {
  constructor(
    private readonly httpService: HTTPService,
    private readonly loggerService: LoggerService
  ) {}

  public getAllEntries(): Observable<Data[]> {
    return this.httpService.get<Data[]>("/api/data").pipe(
      map(({ response }) =>
        response.map((item) => ({
          ...item,
          createdAt: new Date(item.createdAt)
        }))
      ),
      catchError((error: unknown) => {
        const err = error instanceof Error ? error : new Error(String(error));
        this.loggerService.error("Error fetching data", LogField.error(err));
        return throwError(() => err);
      })
    );
  }

  public updateEntry(data: Data): Observable<Data> {
    return this.httpService.put<Data>("/api/data", data).pipe(
      map(({ response }) => ({
        ...response,
        createdAt: new Date(response.createdAt)
      }))
    );
  }
}
