import { describe, expect, it, jest } from "@jest/globals";

import { processEnvSchema } from "../src/env-validation.js";

jest.setTimeout(1000);

describe("processEnvSchema", () => {
  it("validates a complete environment object", () => {
    const result = processEnvSchema.safeParse({
      BACKEND_PORT: "3000",
      FRONTEND_PORT: "4200",
      USERNAME: "user",
      PASSWORD: "password",
      DEPLOYMENT_NAME: "cluster0",
      MONGO_DB_NAME: "testdb",
      ALIEN_COLLECTION_NAME: "aliens",
      HUMAN_COLLECTION_NAME: "humans",
      AUTH_COLLECTION_NAME: "users"
    });

    expect(result.success).toBe(true);
  });

  it("rejects missing required environment variables", () => {
    const result = processEnvSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});
