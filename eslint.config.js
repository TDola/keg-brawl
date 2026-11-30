import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import stylistic from '@stylistic/eslint-plugin';

export default defineConfig(
  {
    ignores: ['dist/**', 'public/dist/**', 'coverage/**', 'node_modules/**'],
  },
  tseslint.configs.recommended,
  {
    plugins: {
      '@stylistic': stylistic,
    },
    rules: {
      // Forces curly braces {} on all if, else, for, while, and do statements
      'curly': ['error', 'all'],

      // Enforces K&R brace style (opening brace on the same line)
      '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: false }],

      // Forces statements inside blocks onto their own lines
      '@stylistic/curly-newline': ['error', 'always'],
    },
  }
);
