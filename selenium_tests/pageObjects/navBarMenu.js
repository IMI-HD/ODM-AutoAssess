const { By, until } = require('selenium-webdriver');

class NavBarMenu {
    constructor(driver) {
        this.driver = driver;
        // IDs der einzelnen Elemente
        this.navbarMenuId = 'navbar-menu';
        this.languageDropdownId = 'language-navbar-item';
        this.germanLanguageLinkXPath = '//a[@i18n="de"]';
        this.currentLanguageId = 'current-language';
        
        this.aboutButtonId = 'about-button';
        this.aboutModalId = 'about-modal';
        this.aboutModalVersionXPath = `//*[@id='${this.aboutModalId}']//h2[@class='subtitle']`;
    }

    async getVersionFromAboutModal() {
        // Klicken Sie auf das About-Element, um das Modal zu öffnen
        const aboutButton = await this.driver.findElement(By.id(this.aboutButtonId));
        await aboutButton.click();

        // Warten Sie, bis das About-Modal angezeigt wird
        const aboutModal = await this.driver.wait(until.elementLocated(By.id(this.aboutModalId)), 1000);

        // Finden Sie das Element mit der Versionsnummer im About-Modal
        const versionElement = await aboutModal.findElement(By.xpath(this.aboutModalVersionXPath));
        const versionText = await versionElement.getText();
    
        // Extrahiere die Versionsnummer aus dem Text
        // const version = versionText.split(' ')[1];
        
        // Schließen Sie das About-Modal
        const closeButton = await aboutModal.findElement(By.css('.delete'));
        await closeButton.click();

        return versionText;
    }

    async changeLanguageToGerman() {
        try {
            // Find the element displaying the current language
            const currentLanguageElement = await driver.findElement(By.id('current-language'));
        
            // Check the text of the current language
            const currentLanguage = await currentLanguageElement.getAttribute('i18n');
        
            // If the current language is not "de" (German), change it to German
            if (currentLanguage !== 'de') {
                // Click the dropdown to show the available languages
                const languageDropdown = await driver.findElement(By.id('language-navbar-item'));
                await languageDropdown.click();
                await languageDropdown.click(); // Clicking twice to ensure the dropdown opens
        
                // Wait until the dropdown with available languages is displayed
                await driver.wait(until.elementLocated(By.css('#language-dropdown')), 100);
        
                // Find the element for the German language option and click on it
                const germanLanguageOption = await driver.findElement(By.css('#language-dropdown .navbar-item[i18n="de"]'));
                await germanLanguageOption.click();
            }
        
            // Check the current language again to ensure it has been changed to German
            await driver.wait(until.elementTextIs(currentLanguageElement, 'Deutsch'), 1000);
         } catch (error) {
            throw error;
        }        
    }
}

module.exports = NavBarMenu;
