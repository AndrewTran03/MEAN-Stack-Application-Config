import config from "config";
import mongoose from "mongoose";

import { LogField, LOGGER } from "../shared/logging/index.js";

async function ensureConnectionToMongoDatabase(): Promise<boolean> {
  const dbUri = config.get<string>("mongoDatabaseUri");

  try {
    LOGGER.info("Connecting to MongoDB", LogField.string("uri", dbUri));
    await mongoose.connect(dbUri);
    LOGGER.info("Successfully initiated connection to MongoDB");
  } catch (error: unknown) {
    LOGGER.error(
      "Failed to connect to MongoDB. Exiting now...",
      LogField.error(error instanceof Error ? error : new Error(String(error)))
    );
    process.exit(1);
  }

  return true;
}

export { ensureConnectionToMongoDatabase };
