const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const path = require('path');

const isWindows = process.platform === "win32";
const projectRoot = path.resolve(__dirname, '..');
const customChromePath = isWindows 
    ? path.join(projectRoot, "config", "chrome", "chrome.exe") 
    : "/usr/bin/google-chrome";  // Linux Docker path

const chromeDriverPath = isWindows 
    ? path.join(projectRoot, "config", "chromeDriver", "chromedriver.exe") 
    : "/usr/local/bin/chromedriver"; // Default for Linux

// Set system property for ChromeDriver executable path
process.env['webdriver.chrome.driver'] = chromeDriverPath;

module.exports.createChromeWebDriver = function() {
    // Set Chrome options to use the custom Chrome executable
    const options = new chrome.Options()
    .setChromeBinaryPath(customChromePath)
    .windowSize({ width: 1920, height: 1080 }) // Set the window size
    .addArguments("--headless"); 

if (!isWindows) {
    options.addArguments("--no-sandbox")
        .addArguments("--disable-dev-shm-usage")
        .addArguments("--disable-gpu")
        .addArguments("--disable-software-rasterizer")
        .addArguments("--disable-setuid-sandbox")
        .addArguments("--disable-extensions")
        .addArguments("--disable-background-networking")
        .addArguments("--disable-default-apps")
        .addArguments("--disable-sync")
        .addArguments("--disable-features=UseDBus")
        .addArguments("--remote-debugging-port=0");
}

    let driverBuilder = new Builder().forBrowser('chrome').setChromeOptions(options);

    if (isWindows) {
        driverBuilder = driverBuilder.setChromeService(new chrome.ServiceBuilder(chromeDriverPath)); // 👈 Apply only on Windows
    }

    const driver = driverBuilder.build();
    return driver;
};

afterAll(async () => {
   //await global.driver.quit();
});


