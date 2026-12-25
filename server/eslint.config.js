import js from '@eslint/js';
import globals from 'globals';

const SQL_MESSAGE = 'SQL phải dùng $1…, không ghép chuỗi bằng ${} (sự cố F, 1158f25)';

export default [
  js.configs.recommended,
  {
    files: ['src/**/*.js', 'scripts/**/*.js'],
    languageOptions: {
      sourceType: 'module',
      globals: globals.node,
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.name='query'] > TemplateLiteral[expressions.length>0]",
          message: SQL_MESSAGE,
        },
        {
          selector: "CallExpression[callee.property.name='query'] > TemplateLiteral[expressions.length>0]",
          message: SQL_MESSAGE,
        },
      ],
    },
  },
];
