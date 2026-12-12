import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.strict, jsxA11y.flatConfigs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: [
      'src/features/**/model/**/*.{ts,tsx}',
      'src/features/live/connection.ts',
      'src/features/live/eventPipeline.ts',
      'src/features/live/resync.ts',
      'src/shared/lib/**/*.ts',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react/*',
                'react-dom',
                'react-dom/*',
                'react-native',
                'react-native/*',
                'maplibre-gl',
                'maplibre-gl/*',
                'zustand',
                'zustand/*',
                '**/store',
                '**/store.*',
                '@/features/*/store',
                '../store',
                './store',
                '**/api/**',
                '@/features/*/api/**',
                '../api/*',
                '**/shared/config',
                '@/shared/config',
                '**/shared/ui/**',
                '@/shared/ui/**',
              ],
              message:
                'Pure domain/model/lib modules must remain framework-free and decoupled from stores, APIs, config, and UI.',
            },
          ],
        },
      ],
    },
  },
);
