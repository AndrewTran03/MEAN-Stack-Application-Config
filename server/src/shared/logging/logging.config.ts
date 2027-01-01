type LogLevel = "trace" | "debug" | "info" | "warn" | "error" | "fatal";

export type LoggingConfig = {
  level: LogLevel;
  pretty?: boolean;
  service: string;
  version: string;
  environment: "development" | "staging" | "production";
  includeBrowserInfo?: boolean;
  includeLocation?: boolean;
  includeUser?: boolean;
  includeTracingContext?: boolean;
  base?: Record<string, unknown>;
};

export const DEFAULT_LOGGING_CONFIG: Readonly<LoggingConfig> = {
  level: "info",
  pretty: false,
  service: "MEAN-Stack-Application (Server)",
  version: "unknown",
  environment: "development",
  includeBrowserInfo: true,
  includeLocation: true,
  includeUser: true,
  includeTracingContext: true,
  base: {}
};
