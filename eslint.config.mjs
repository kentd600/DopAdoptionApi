import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";
import { ESLint } from "eslint";

export default defineConfig([
  { ignores: ["node_modules/", "tests/"] },
  { files: ["**/*.{js,mjs,cjs}"], plugins: { js }, extends: ["js/recommended"], languageOptions: { globals: globals.browser } },
  { files: ["**/*.js"], languageOptions: { sourceType: "commonjs" } },
]);
