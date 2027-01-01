import { Injectable } from "@angular/core";
import { type Logger as PinoLogger } from "pino";

import { DEFAULT_LOGGING_CONFIG, type LoggingConfig } from "./logging.config";
import { type Field, fieldsToObject } from "./logging.types";
import { createPino } from "./pino.factory";

@Injectable({
  providedIn: "root"
})
export class LoggerService {
  private logger: PinoLogger | null = null;
  private isInitialized = false;

  private ensureInitialized() {
    if (!this.isInitialized || this.logger == null) {
      this.initialize(DEFAULT_LOGGING_CONFIG);
    }
  }

  public initialize(config: LoggingConfig) {
    this.logger = createPino(config);
    this.isInitialized = true;
  }

  public trace(message: string, ...fields: Field[]) {
    this.ensureInitialized();
    this.logger!.trace(fieldsToObject(fields), message);
  }

  public debug(message: string, ...fields: Field[]) {
    this.ensureInitialized();
    this.logger!.debug(fieldsToObject(fields), message);
  }

  public info(message: string, ...fields: Field[]) {
    this.ensureInitialized();
    this.logger!.info(fieldsToObject(fields), message);
  }

  public warn(message: string, ...fields: Field[]) {
    this.ensureInitialized();
    this.logger!.warn(fieldsToObject(fields), message);
  }

  public error(message: string, ...fields: Field[]) {
    this.ensureInitialized();
    this.logger!.error(fieldsToObject(fields), message);
  }

  public fatal(message: string, ...fields: Field[]) {
    this.ensureInitialized();
    this.logger!.fatal(fieldsToObject(fields), message);
  }

  public with(...fields: Field[]): LoggerService {
    this.ensureInitialized();

    const child = new LoggerService();
    child.logger = this.logger!.child(fieldsToObject(fields));
    child.isInitialized = true;

    return child;
  }

  public get raw(): PinoLogger {
    this.ensureInitialized();
    return this.logger!;
  }
}
