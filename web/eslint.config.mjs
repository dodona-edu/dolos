import { globalIgnores } from "eslint/config";
import pluginVue from "eslint-plugin-vue";
import pluginVuetify from "eslint-plugin-vuetify";
import pluginVitest from "@vitest/eslint-plugin";
import pluginPlaywright from "eslint-plugin-playwright";
import { withVueTs, vueTsConfigs } from "@vue/eslint-config-typescript";
import skipFormatting from "eslint-config-prettier/flat";

export default withVueTs(
  // Keep the no-unsafe-* rules on; withVueTs turns them off by default.
  { allowComponentTypeUnsafety: false },
  { name: "app/files-to-lint", files: ["**/*.{vue,ts,mts,tsx}"] },
  globalIgnores(["dist/**", "coverage/**", "src/types/imports-components.d.ts"]),

  pluginVue.configs["flat/recommended"],
  vueTsConfigs.recommendedTypeChecked,
  pluginVuetify.configs["flat/recommended-v4"],
  {
    name: "app/ts-rules",
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { destructuredArrayIgnorePattern: "^_" }],
    },
  },
  {
    name: "app/vue-rules",
    files: ["**/*.vue"],
    rules: {
      "vue/block-lang": ["error", { script: { lang: "ts" } }],
      "vue/component-api-style": ["error", ["script-setup"]],
      "vue/no-unused-properties": "error",
    },
  },
  {
    ...pluginVitest.configs.recommended,
    files: ["src/**/*.{test,spec}.ts"],
  },
  {
    ...pluginPlaywright.configs["flat/recommended"],
    files: ["tests/**/*.ts"],
  },
  skipFormatting,
);
