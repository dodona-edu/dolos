// eslint.config.js
import pluginJs from '@eslint/js';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import pluginVuetify from 'eslint-plugin-vuetify'

export default [
  { ignores: ['dist/**'] },
  { files: ['**/*.{js,mjs,cjs,ts,vue}'] },
  { languageOptions: { globals: globals.browser } },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  ...pluginVue.configs['flat/essential'],
  {
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        projectService: {
          // Files outside tsconfig.json get a default project.
          allowDefaultProject: ['*.js', '*.mjs', 'index.d.ts', 'playwright.config.ts', 'vitest.config.ts', 'tests/visual/*.ts'],
        },
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.vue'],
      }
    },
    rules: {
      // The project allows any (see no-explicit-any).
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      // A failed navigation resolves the promise, so router.push needs no await.
      '@typescript-eslint/no-floating-promises': ['error', {
        allowForKnownSafeCalls: [{ from: 'package', package: 'vue-router', name: 'push' }],
      }],
    }
  },
  {
    files: ['**/*.test.ts'],
    rules: {
      // Tests pass mocked methods such as vi.mocked(axios.get) without calling them.
      '@typescript-eslint/unbound-method': 'off',
    },
  },
  {
    plugins: {
      vuetify: pluginVuetify,
    },
    rules: {
      ...pluginVuetify.configs.base.rules,
    },
  },
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      'vue/multi-word-component-names': 'off',
      "vue/valid-v-slot": "off",
      '@typescript-eslint/no-unused-expressions': [
        'error',
        {
          allowShortCircuit: true,
          allowTernary: true
        }
      ]
    }
  }
];
