import pino, { Logger as PinoLogger, LoggerOptions } from "pino";

import { LoggingConfig } from "./logging.config.js";

export function createPino(config: LoggingConfig): PinoLogger {
  const options: LoggerOptions = {
    level: config.level,

    browser: {
      asObject: true
    },

    timestamp: pino.stdTimeFunctions.isoTime,

    formatters: {
      level(label: unknown) {
        return {
          level: label
        };
      }
    }
  };

  let logger: PinoLogger = pino(options); // Default Options
  if (config.pretty != null && config.pretty) {
    logger = pino({
      ...options,

      transport: {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          ignore: "pid,hostname",
          singleLine: false,
          levelFirst: true
        }
      }
    });
  }

  // Pino's browser logger ignores the top-level `base` option, so metadata must
  // be seeded via a child logger's bindings to appear in the emitted asObject output.
  return logger.child({
    service: config.service,
    version: config.version,
    environment: config.environment,
    ...config.base
  });
}
