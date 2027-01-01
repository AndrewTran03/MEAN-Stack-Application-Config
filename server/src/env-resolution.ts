import path from "node:path";

import dotenv from "dotenv";

import { validateProcessEnv } from "./env-validation.js";

let ENV_FILE_PATH = "";
if (
  process.env["NODE_ENV"] === "development" ||
  process.env["NODE_ENV"] === "production" ||
  process.env["NODE_ENV"] === "staging"
) {
  ENV_FILE_PATH = `.env.${process.env["NODE_ENV"]}`;
} else {
  // eslint-disable-next-line no-console
  console.error('Invalid configuration for the "NODE_ENV" variable:');
  // eslint-disable-next-line no-console
  console.error(process.env["NODE_ENV"]);
  process.exit(1);
}

dotenv.config({
  debug: true,
  encoding: "utf8",
  override: true,
  path: path.resolve(process.cwd(), ENV_FILE_PATH)
});

validateProcessEnv();
