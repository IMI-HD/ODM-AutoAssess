const { createChromeWebDriver } = require('./config/webdriver.js');

const customChromePath = './config/chrome/chrome.exe'
global.driver = createChromeWebDriver(customChromePath);

beforeAll(async () => {
  //global.driver = createChromeWebDriver();
});

afterAll(async () => {
  //await global.driver.quit();
});
