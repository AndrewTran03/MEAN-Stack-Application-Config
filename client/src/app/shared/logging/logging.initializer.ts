import { inject, provideAppInitializer } from "@angular/core";

import type { LoggingConfig } from "./logging.config";
import { LoggerService } from "./logging.service";

export function provideLoggingInitializer(config: LoggingConfig) {
  return provideAppInitializer(() => {
    const logger = inject(LoggerService);
    logger.initialize(config);
  });
}
