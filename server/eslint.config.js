import ESLINT_RULES from "@andrewt03/eslint-typescript-rules";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
import globals from "globals";
import tseslint from "typescript-eslint";
import eslintPluginSimpleImportSort from "eslint-plugin-simple-import-sort";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import eslintImportPlugin from "eslint-plugin-import";

const DIR_NAME = import.meta.dirname;

/**
 * @tutorial Note: Inspired by https://github.com/AndrewTran03/AndrewTran03-ESLint-TypeScript-Rules.
 */
export default [
  {
    ignores: ["**/dist", "tests/coverage", "logs"]
  },
  {
    files: ["src/**/*.ts", "src/**/*.js", "config/**/*.ts", "assets/**/*.ts", "tests/**/*.ts", "env.d.ts"],
    languageOptions: {
      globals: globals.builtin,
      parser: tseslint.parser,
      parserOptions: {
        projectService: {
          allowDefaultProject: ["eslint.config.js", "jest.config.js"]
        },
        tsconfigRootDir: DIR_NAME
      }
    },
    plugins: {
      unicorn: eslintPluginUnicorn,
      "@typescript-eslint": tseslint.plugin,
      "simple-import-sort": eslintPluginSimpleImportSort,
      import: eslintImportPlugin
    },
    rules: {
      // Standard ESLint Rules
      ...ESLINT_RULES.STANDARD_ESLINT_CONFIG_RULES,

      // TypeScript ESLint Rules
      ...ESLINT_RULES.TYPESCRIPT_ESLINT_CONFIG_RULES,

      // ESLint Rules: Console/Debugger to "Error"
      ...ESLINT_RULES.CONSOLE_DEBUGGER_ERROR_ESLINT_CONFIG_RULES,

      // ESLint Rules: Sorting Imports
      ...ESLINT_RULES.SORT_IMPORT_ESLINT_CONFIG_RULES
    }
  },
  eslintConfigPrettier
];
