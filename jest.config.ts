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
 *
 * ESM mode: this package is "type": "module", so ts-jest emits ESM and Jest
 * must run with --experimental-vm-modules (see npm scripts in package.json).
 */
export default {
  // Source files to test — pure modules only (no I/O)
  roots: ['<rootDir>/src/game', '<rootDir>/src/import-export', '<rootDir>/shared'],

  // Treat .ts files as TypeScript
  moduleFileExtensions: ['ts', 'js', 'json'],

  // Transform TypeScript via ts-jest (ESM mode — see header comment)
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.json',
        useESM: true, // Required for ESM packages ("type": "module")
      },
    ],
  },

  // Test file pattern
  testMatch: ['**/*.test.ts'],

  // Node environment (no DOM)
  testEnvironment: 'node',

  // Treat .ts files as ESM — required for Jest to load them in ESM mode
  extensionsToTreatAsEsm: ['.ts'],

  // Map shared constants so tests can import from ../shared/constants.ts
  moduleNameMapper: {
    '^@shared/constants$': '<rootDir>/shared/constants.ts',
  },

  // Coverage thresholds — requirement is >90% (branches/functions/lines/statements).
  // Jest enforces >= the configured value; set to 90 as the floor and treat exactly-90%
  // as NOT acceptable — aim for >=91% before marking a step done.
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },

  // Grace period for async tests (ms)
  testTimeout: 10_000,
};
