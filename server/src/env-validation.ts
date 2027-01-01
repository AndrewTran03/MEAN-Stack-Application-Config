import { z } from "zod";
import { fromZodError } from "zod-validation-error";

// Include secret environment variables here
export const processEnvSchema = z.object({
  BACKEND_PORT: z.string().min(1),
  FRONTEND_PORT: z.string().min(1),
  USERNAME: z.string().min(1),
  PASSWORD: z.string().min(1),
  DEPLOYMENT_NAME: z.string().min(1),
  MONGO_DB_NAME: z.string().min(1),
  ALIEN_COLLECTION_NAME: z.string().min(1),
  HUMAN_COLLECTION_NAME: z.string().min(1),
  AUTH_COLLECTION_NAME: z.string().min(1),
  DB_HOST: z.string().min(1).optional(),
  DB_PORT: z.string().min(1).optional(),
  DB_USERNAME: z.string().min(1).optional(),
  DB_PASSWORD: z.string().optional(),
  DB_NAME: z.string().min(1).optional()
});

export function validateProcessEnv() {
  const envParseResult = processEnvSchema.safeParse(process.env);
  if (!envParseResult.success) {
    // eslint-disable-next-line no-console
    console.error(fromZodError(envParseResult.error));
    process.exit(1);
  }
}
