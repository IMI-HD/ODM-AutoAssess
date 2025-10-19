#!/bin/bash
set -e

# Chrome & ChromeDriver Version
CHROME_VERSION="133.0.6943.98"

# Download Chrome
echo "🚀 Downloading Chrome..."
wget -q -O chrome-linux64.zip "https://storage.googleapis.com/chrome-for-testing-public/$CHROME_VERSION/linux64/chrome-linux64.zip"
unzip -q chrome-linux64.zip -d /opt/chrome
rm chrome-linux64.zip
ln -s /opt/chrome/chrome-linux64/chrome /usr/bin/google-chrome

# Download ChromeDriver
echo "🚀 Downloading ChromeDriver..."
wget -q -O chromedriver-linux64.zip "https://storage.googleapis.com/chrome-for-testing-public/$CHROME_VERSION/linux64/chromedriver-linux64.zip"
unzip -q chromedriver-linux64.zip -d /opt/chromedriver
rm chromedriver-linux64.zip
ln -s /opt/chromedriver/chromedriver-linux64/chromedriver /usr/bin/chromedriver

# Verify Installation
echo "✅ Installed Versions:"
google-chrome --version
chromedriver --version
