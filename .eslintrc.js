module.exports = {
  extends: [
    'eslint:recommended',
    'prettier'
  ],
  plugins: ['react', 'react-native'],
  env: {
    'react-native/react-native': true,
    es6: true,
    node: true,
  },
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 2020,
    sourceType: 'module',
  },
  rules: {
    'no-unused-vars': 'warn',
  },
  ignorePatterns: ['node_modules/', 'build/', 'dist/', '.expo/'],
}