const expoConfig = require('eslint-config-expo/flat');
const tseslint = require('typescript-eslint');

const strictTsRules = tseslint.configs.strict.reduce((acc, cfg) => {
  return cfg.rules ? { ...acc, ...cfg.rules } : acc;
}, {});

module.exports = [
  { ignores: ['node_modules/**', '.expo/**', 'dist/**', 'eslint.config.js'] },
  ...expoConfig,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      ...strictTsRules,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: [
      'src/features/**/queue/**/*.{ts,tsx}',
      'src/features/**/domain/**/*.{ts,tsx}',
      'src/shared/backoff.ts',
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
                'react-native',
                'react-native/*',
                'maplibre-gl',
                'maplibre-gl/*',
                'zustand',
                'zustand/*',
                'expo-*',
                '@react-native-async-storage/*',
                '@react-native-community/netinfo',
                '**/adapters/**',
                '../adapters/*',
                '**/hooks/**',
                '../hooks/*',
                '**/components/**',
                '../components/*',
                '**/shared/config',
                '../../shared/config',
              ],
              message:
                'Pure domain/queue/shared modules must remain framework-free and decoupled from Expo/RN adapters and UI.',
            },
          ],
        },
      ],
    },
  },
];
