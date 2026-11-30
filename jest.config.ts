/**
 * Jest 30.5 configuration for keg-brawl.
 *
 * Pure (no I/O) modules under src/game/, src/import-export/, and shared/
 * are tested directly using ts-jest — it handles TypeScript transformation
 * and source maps. Tests do NOT build or bundle; they import .ts source
 * directly.
 *
 * The client React code is NOT unit-tested through Jest at this stage:
 * browser APIs (DOM, canvas, clipboard) are not available in Jest's
 * JSDOM environment and would require heavy mocking. Manual E2E testing
 * (PLAN.md §10) remains the primary client validation method.
 */

export default {
  // Source files to test — pure modules only (no I/O)
  roots: ['<rootDir>/src/game', '<rootDir>/src/import-export', '<rootDir>/shared'],

  // Treat .ts files as TypeScript
  moduleFileExtensions: ['ts', 'js', 'json'],

  // Transform TypeScript via ts-jest
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.json',
        useESM: true,  // Required for ESM packages ("type": "module")
      },
    ],
  },

  // Test file pattern
  testMatch: ['**/*.test.ts'],

  // Node environment (no DOM)
  testEnvironment: 'node',

  // Map shared constants so tests can import from ../shared/constants.ts
  moduleNameMapper: {
    '^@shared/constants$': '<rootDir>/shared/constants.ts',
  },

  // Coverage thresholds
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },

  // Grace period for async tests (ms)
  testTimeout: 10_000,
};
