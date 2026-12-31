import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import storybook from 'eslint-plugin-storybook';

// Folders already moved to shadcn and the tokens in src/styles/globals.css.
// Add a folder here when its page is migrated, so old styling cannot creep back in.
const MIGRATED = ['src/components/ui/**'];

const MIGRATED_IMPORT_MESSAGE =
  'Migrated code uses shadcn and the tokens in globals.css.';
const RAW_COLOR_MESSAGE =
  'Use a role token (bg-primary, text-muted-foreground, bg-warning-soft) or brand-*.';

// A Tailwind palette color (bg-red-500) or a hex value (#EB5757, bg-[#fff]).
const RAW_COLOR =
  '/\\b(bg|text|border|ring|fill|stroke|from|via|to|outline|divide|placeholder)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}\\b|#[0-9a-fA-F]{3,8}\\b/';

// A number z-index (z-50, -z-10) or an arbitrary one (z-[999]). shadcn's CLI adds z-50, which sits under MUI's app bar (1100) and modals (1300).
const RAW_Z = '/(^|\\s|:)-?z-(\\d|\\[)/';
const RAW_Z_MESSAGE =
  'Use a named layer that fits with MUI: z-modal, z-popover, z-toast or z-tooltip.';

// Strings in className="..." or className={`...`}, and in cn(...) or cva(...) calls.
// A cn(...) inside className is left to the cn selectors, so it is reported once.
const CN_CALL = 'CallExpression[callee.name=/^(cn|cva)$/]';
const classSelectors = (regex) => [
  `JSXAttribute[name.name='className'] Literal[value=${regex}]:not(${CN_CALL} *)`,
  `JSXAttribute[name.name='className'] TemplateElement[value.raw=${regex}]:not(${CN_CALL} *)`,
  `${CN_CALL} Literal[value=${regex}]`,
  `${CN_CALL} TemplateElement[value.raw=${regex}]`,
];

export default [
  {
    ignores: [
      '.next/**',
      'out/**',
      'build/**',
      'coverage/**',
      'storybook-static/**',
      'public/**',
      'reports/**',
      'next-env.d.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  react.configs.flat.recommended,
  ...storybook.configs['flat/recommended'],
  {
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.browser,
        ...globals.es2020,
        React: 'writable',
        NodeJS: true,
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      'no-undef': 'warn',
      'no-unsafe-optional-chaining': 'warn',
      'no-use-before-define': 'off',
      '@typescript-eslint/no-use-before-define': 'warn',
      'no-empty-pattern': 'warn',
      // base rule disabled as it can report incorrect errors
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],

      'react/react-in-jsx-scope': 'off',
      'react/jsx-props-no-spreading': 'off',
      'react/jsx-filename-extension': [
        1,
        { extensions: ['.js', '.jsx', '.tsx'] },
      ],
      'react/no-unknown-property': [
        2,
        {
          ignore: ['jsx', 'global'],
        },
      ],
      'react/jsx-indent': 'off',
      'react/jsx-no-literals': 'off',
      '@typescript-eslint/consistent-type-imports': [
        'warn',
        {
          prefer: 'type-imports',
        },
      ],
      // Successors of the `ban-types` rule that the old config switched off.
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-unsafe-function-type': 'off',
      '@typescript-eslint/no-wrapper-object-types': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-non-null-assertion': 'warn',
      // New in typescript-eslint v8 recommended; kept as a warning so the tooling upgrade does not turn existing code into CI failures.
      '@typescript-eslint/no-unused-expressions': 'warn',
      'react/display-name': 'off',
      'react/no-find-dom-node': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      'react/prop-types': 'off',
      'react-hooks/rules-of-hooks': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    files: MIGRATED,
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@mui/*', '**/themeProperties', '**/themeProperties.*'],
              message: MIGRATED_IMPORT_MESSAGE,
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        ...classSelectors(RAW_COLOR).map((selector) => ({
          selector,
          message: RAW_COLOR_MESSAGE,
        })),
        ...classSelectors(RAW_Z).map((selector) => ({
          selector,
          message: RAW_Z_MESSAGE,
        })),
      ],
    },
  },
];
