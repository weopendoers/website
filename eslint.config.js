import astro from "eslint-plugin-astro";
import js from "@eslint/js";
import tsParser from "@typescript-eslint/parser";

export default [
  {
    ignores: [
      "dist/**",
      ".astro/**",
      "node_modules/**",
      "public/demos/daily-nutritions/**",
    ],
  },
  js.configs.recommended,
  ...astro.configs.recommended,
  {
    files: ["**/*.astro"],
    languageOptions: { parserOptions: { parser: tsParser } },
  },
  {
    files: ["**/*.mjs"],
    languageOptions: { globals: { URL: "readonly", Buffer: "readonly" } },
  },
];
