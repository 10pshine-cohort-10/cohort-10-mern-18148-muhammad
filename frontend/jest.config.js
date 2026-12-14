/** @type {import('jest').Config} */
module.exports = {
  // jsdom, but keeping Node's Request/fetch/TextEncoder/AbortController, which react-router needs.
  testEnvironment: '<rootDir>/jest.environment.cjs',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  moduleNameMapper: { '\\.css$': 'identity-obj-proxy' },
  resetMocks: true,
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/main.tsx',
    '!src/setupTests.ts',
    '!src/types/**',
    '!src/testUtils/**',
    '!src/**/*.test.{ts,tsx}',
  ],
  coverageReporters: ['text', 'lcov'],
  coverageThreshold: { global: { lines: 70, statements: 70 } },
};
