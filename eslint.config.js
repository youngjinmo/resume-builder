import jsonc from 'eslint-plugin-jsonc';

export default [
  {
    files: ['resume.json'],
    languageOptions: {
      parser: jsonc,
      parserOptions: { jsonSyntax: 'JSONC' },
    },
    plugins: { jsonc },
    rules: {
      'jsonc/indent': ['error', 2],
      'jsonc/array-bracket-newline': ['error', { multiline: true, minItems: 1 }],
      'jsonc/array-element-newline': ['error', 'always'],
      'jsonc/object-curly-newline': ['error', { multiline: true, minProperties: 1 }],
      'jsonc/object-property-newline': ['error'],
      'jsonc/key-spacing': ['error', { beforeColon: false, afterColon: true }],
      'jsonc/comma-dangle': ['error', 'never'],
      'jsonc/quotes': ['error', 'double'],
    },
  },
];
