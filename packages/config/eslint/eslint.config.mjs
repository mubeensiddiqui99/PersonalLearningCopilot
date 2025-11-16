import nextPlugin from '@next/eslint-plugin-next';

export default [
  {
    ignores: ['**/dist/**', '**/.next/**']
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    plugins: {
      '@next/next': nextPlugin
    },
    rules: {
      semi: ['error', 'always']
    }
  }
];
