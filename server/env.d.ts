import type { z } from "zod";

import type { processEnvSchema } from "./src/env-validation.js";

// Allows for global TypeScript intellisense of 'process.env' variables in the Backend
declare global {
  namespace NodeJS {
    // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
    interface ProcessEnv extends z.infer<typeof processEnvSchema> {}
  }
}

export {};
