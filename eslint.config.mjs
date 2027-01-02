import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const TYPED_IN_PATH =
  "/^\\u002F(printers|accessories|collections|printer-repair|privacy|photos|share|admin)(\\u002F|\\?|$)/";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    ignores: ["components/ui/**"],
    rules: {
      "func-style": ["error", "expression"],
      "no-nested-ternary": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: `Literal[value=${TYPED_IN_PATH}], TemplateElement[value.raw=${TYPED_IN_PATH}]`,
          message: "Use ROUTES or a helper from utils/routes.ts.",
        },
        {
          selector:
            "MemberExpression[object.object.name='process'][object.property.name='env']",
          message: "Read environment variables in constants/env.ts.",
        },
      ],
    },
  },
  {
    files: ["constants/routes.ts", "constants/env.ts"],
    rules: { "no-restricted-syntax": "off" },
  },
  {
    files: ["{app,components,hooks,services,utils}/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["drizzle-orm", "drizzle-orm/*", "@/lib/database"],
              message: "Write queries in the repositories folder.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "next-env.d.ts"]),
]);
