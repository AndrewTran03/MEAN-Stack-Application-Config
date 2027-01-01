import config from "config";

import { DEFAULT_LOGGING_CONFIG, type LoggingConfig } from "./logging.config.js";
import { LoggerService } from "./logging.service.js";

export { LoggerService } from "./logging.service.js";
export { LogField } from "./logging.types.js";

const environment = (process.env["NODE_ENV"] as LoggingConfig["environment"] | null) ?? "development";
const level = (
  config.has("logLevel") ? config.get<string>("logLevel") : DEFAULT_LOGGING_CONFIG.level
) as LoggingConfig["level"];

export const LOGGER = new LoggerService();
LOGGER.initialize({
  ...DEFAULT_LOGGING_CONFIG,
  level,
  pretty: environment !== "production",
  environment
});
