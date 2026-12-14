// ESLint 10 Flat Config (#434). Ersetzt die frühere `.eslintrc.js`, die nie
// lief (`@react-native/eslint-config` war nicht installiert).
//
// Bewusst ohne `eslint-plugin-react`: Die aktuelle Version (7.37.x) unterstützt
// ESLint 10 nicht (peer `^9.7`), und JSX-Fehler wie undefinierte Komponenten
// fängt bereits `tsc`. Kernzweck ist `react-hooks/rules-of-hooks`
// (React Error #310, siehe CLAUDE.md).
//
// Regel-Philosophie: `error` nur für echte Fehlerklassen, Stil/Altlasten als
// `warn`, damit die Einführung die CI nicht an Bestandscode scheitern lässt.
//
// Wichtig (Lehre aus Energy_Price_Germany#474): Jeder Block, der eine
// `<plugin>/<rule>` setzt, registriert das Plugin in seinem eigenen
// `plugins`-Objekt. Nach Änderungen immer `npm run lint` über den vollen Scope.
import typescriptParser from '@typescript-eslint/parser';
import typescriptPlugin from '@typescript-eslint/eslint-plugin';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import jestPlugin from 'eslint-plugin-jest';
import prettierConfig from 'eslint-config-prettier';
import globals from 'globals';

const reactNativeGlobals = {
  __DEV__: 'readonly',
};

export default [
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'android/**',
      'ios/**',
      'web-build/**',
      '.expo/**',
      'coverage/**',
      'public/**',
      'aab-archive/**',
      '*.config.js',
      'babel.config.js',
      'jest.config.js',
      'index.js',
    ],
  },

  // ── TypeScript / React ────────────────────────────────────────────────
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
        ...globals.es2021,
        ...reactNativeGlobals,
      },
    },
    plugins: {
      '@typescript-eslint': typescriptPlugin,
      'react-hooks': reactHooksPlugin,
    },
    rules: {
      // ── Fehlerklassen ───────────────────────────────────────────────
      'no-const-assign': 'error',
      'no-dupe-class-members': 'off', // TS-Overloads; tsc prüft das
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-eval': 'error',
      'no-new-func': 'error',
      'no-global-assign': 'error',
      'no-var': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-undef': 'off', // TypeScript
      'no-unused-vars': 'off', // @typescript-eslint/no-unused-vars

      // ── Hinweise ────────────────────────────────────────────────────
      'prefer-const': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-debugger': 'warn',
      'no-fallthrough': 'warn',
      'no-useless-escape': 'warn',

      // ── TypeScript ──────────────────────────────────────────────────
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          caughtErrors: 'none',
        },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-non-null-assertion': 'warn',

      // ── React Hooks ─────────────────────────────────────────────────
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },

  // ── Tests ─────────────────────────────────────────────────────────────
  {
    files: ['**/__tests__/**', '**/*.test.ts', '**/*.test.tsx', '__mocks__/**'],
    plugins: {
      '@typescript-eslint': typescriptPlugin,
      jest: jestPlugin,
    },
    languageOptions: {
      globals: {
        ...globals.jest,
        ...globals.node,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      'jest/no-focused-tests': 'error',
      'jest/no-identical-title': 'error',
      'jest/valid-expect': 'error',
      'jest/no-disabled-tests': 'warn',
    },
  },

  // ── Node-Skripte und Config-Plugins (CommonJS) ────────────────────────
  {
    files: ['scripts/**/*.js', 'plugins/**/*.js', '__mocks__/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        ...globals.jest,
      },
    },
    rules: {
      'no-console': 'off',
      'no-undef': 'error',
    },
  },

  // Prettier (muss zuletzt stehen – schaltet kollidierende Format-Regeln ab)
  prettierConfig,
];
