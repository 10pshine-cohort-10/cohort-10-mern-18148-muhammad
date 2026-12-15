module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'chore', 'test', 'docs', 'refactor', 'style', 'ci', 'perf'],
    ],
    'subject-case': [0],
    'header-max-length': [2, 'always', 100],
  },
};
