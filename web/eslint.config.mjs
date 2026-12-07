import { globalIgnores } from "eslint/config";
import js from "@eslint/js";
import pluginVue from "eslint-plugin-vue";
import pluginVuetify from "eslint-plugin-vuetify";
import { withVueTs, vueTsConfigs } from "@vue/eslint-config-typescript";
import skipFormatting from "eslint-config-prettier/flat";

export default withVueTs(
  { name: "app/files-to-lint", files: ["**/*.{vue,ts,mts,tsx}"] },
  globalIgnores(["dist/**", "coverage/**", "src/types/imports-components.d.ts"]),

  js.configs.recommended,
  pluginVue.configs["flat/recommended"],
  vueTsConfigs.recommendedTypeChecked,
  pluginVuetify.configs["flat/recommended-v4"],
  {
    // Temporary: the code still uses `any` and single-word component names.
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-return": "off",
      "vue/multi-word-component-names": "off",
    },
  },

  skipFormatting,
);
