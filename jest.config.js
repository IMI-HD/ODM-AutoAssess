const path = require('path');

module.exports = {
  // Test environment for running tests
  testEnvironment: 'allure-jest/node',

  // Timeout for test execution
  testTimeout: 1000000,

  // Setup files to be executed before starting Jest
  setupFilesAfterEnv: ['./jest.setup.js'],

  // Configuration for environment variables
  testEnvironmentOptions: {
    url: "https://mdm.mi.uni-heidelberg.de/openedc/",
    resultsDir: getOutputDir(),
  },

  // Use of Allure reporter and default reporter
  reporters: [
    'default',
    ['jest-allure2-adapter', { resultsDir: getOutputDir() }]
  ],
};

function getOutputDir() {
  // Logic to generate the dynamic path
  const userIdentifier = process.env.FILE_PATH || 'default-user';
  const outputDir = path.join(userIdentifier, 'allure_results');
  console.log('Output directory:', outputDir);
  return outputDir;
}
