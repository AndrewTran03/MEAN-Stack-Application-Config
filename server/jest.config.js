/** @type {import("ts-jest").JestConfigWithTsJest} */
const config = {
  verbose: true,
  collectCoverage: true,
  collectCoverageFrom: ["src/**/*.ts"],
  preset: "ts-jest/presets/default-esm",
  testEnvironment: "node",
  extensionsToTreatAsEsm: [".ts"],
  automock: false,
  clearMocks: true,
  testPathIgnorePatterns: ["/node_modules/", "/dist/"],
  coveragePathIgnorePatterns: ["/node_modules/", "/tests/", "/dist/"],
  coverageReporters: ["text", "lcov", "text-summary", "json-summary"],
  coverageDirectory: "tests/coverage",
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1"
  },
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        useESM: true,
        tsconfig: "tsconfig.spec.json"
      }
    ]
  }
};

export default config;
