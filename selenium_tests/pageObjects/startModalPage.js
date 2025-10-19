const { By, until } = require('selenium-webdriver');
class StartModalPage {
    constructor(driver) {
        this.driver = driver;
        // IDs
        this.startModalId = "start-modal";
        this.openButtonId = "open-odm-button";

        // Xpath
        this.startModalXPath = `//*[@id='${this.startModalId}']`;
        this.buttonsContainerXPath = `${this.startModalXPath}//div[@class='columns is-centered is-multiline']`;
        this.newProjectButtonXPath = `${this.buttonsContainerXPath}//button[contains(text(), 'New Project')]`;
        this.openButtonXPath = `${this.buttonsContainerXPath}//button[contains(text(), 'Open')]`;
        this.importMDMButtonXPath = `${this.buttonsContainerXPath}//button[contains(text(), 'Import MDM-Portal')]`;
        this.exampleButtonXPath = `${this.buttonsContainerXPath}//button[contains(text(), 'Example')]`;

    }

    /**
     * @see test
     */    
    async openPage() {
        const url = "https://mdm.mi.uni-heidelberg.de/openedc/";
        await this.driver.get(url);
        
        // Warten, bis das Startmodal-Element vorhanden ist
        await this.driver.wait(until.elementLocated(By.xpath(this.startModalXPath)));    
    }

    async isOpen() {
        await this.driver.wait(until.elementLocated(By.xpath(this.startModalXPath)));
        const startModal = await this.driver.findElement(By.xpath(this.startModalXPath));
        return await startModal.isDisplayed();
    }

    async clickNewProjectButton() {
        //await this.driver.wait(until.elementLocated(By.xpath(this.newProjectButtonXPath)));
        const newProjectButton = await this.driver.findElement(By.xpath(this.newProjectButtonXPath));
        await newProjectButton.click();
    }

    async clickOpenButton() {
        //await this.driver.wait(until.elementLocated(By.xpath(this.openButtonXPath)));
        const openButton = await this.driver.findElement(By.id(this.openButtonId));
        await openButton.click();
    }

    async setODMFilePath(filePath) {
        const fileInputElement = await this.driver.findElement(By.name('odm-xml'));
        // Datei auswählen, indem der Dateipfad an das Datei-Upload-Popup gesendet wird
        await fileInputElement.sendKeys(filePath);
        await new Promise(resolve => setTimeout(resolve, 100));
    
        // Warten, bis das Datei-Upload-Popup geschlossen ist und der ausgewählte Dateipfad sichtbar wird
        //await this.driver.wait(until.elementTextMatches(fileInputElement, new RegExp(filePath)), 5000);
    }    

    async clickImportMDMButton() {
        //await this.driver.wait(until.elementLocated(By.xpath(this.importMDMButtonXPath)));
        const importMDMButton = await this.driver.findElement(By.xpath(this.importMDMButtonXPath));
        await importMDMButton.click();
    }

    async clickExampleButton() {
        //await this.driver.wait(until.elementLocated(By.xpath(this.exampleButtonXPath)));
        const exampleButton = await this.driver.findElement(By.xpath(this.exampleButtonXPath));
        await exampleButton.click();
    }
}

module.exports = StartModalPage;
