import pino, { type Logger as PinoLogger, type LoggerOptions } from "pino";

import { type LoggingConfig } from "./logging.config";

export function createPino(config: LoggingConfig): PinoLogger {
  const options: LoggerOptions = {
    level: config.level,

    browser: {
      asObject: true,
      formatters: {
        level(label: string) {
          return {
            level: label
          };
        }
      }
    },

    timestamp: pino.stdTimeFunctions.isoTime
  };

  const logger: PinoLogger = pino(options);

  // Pino's browser logger ignores the top-level `base` option, so metadata must
  // be seeded via a child logger's bindings to appear in the emitted asObject output.
  return logger.child({
    service: config.service,
    version: config.version,
    environment: config.environment,
    ...config.base
  });
}
