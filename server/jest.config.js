export default {
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/tests/setup.js'],
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  // Native ESM: no babel transform, run with --experimental-vm-modules.
  transform: {},
  clearMocks: true,
  verbose: true,
};
