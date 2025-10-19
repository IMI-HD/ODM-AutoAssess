const { By, until } = require('selenium-webdriver');

class ClinicalDataSection {
    constructor(driver) {
        this.driver = driver;
        // IDs der einzelnen Spalten
        this.subjectsColumnId = "subjects-column";
        this.studyEventsColumnId = "clinicaldata-study-events-column";
        this.formsColumnId = "clinicaldata-forms-column";
        this.clinicalDataColumnId = "clinicaldata-column";

        // IDs der spezifischen Elemente in den Spalten
        this.SubjectInputElement = "subject-key-mode-manual-element";
        this.addSubjectInputId = "add-subject-input";
        this.nextButtonId = "clinicaldata-next-button";
        this.previousButtonId = "clinicaldata-previous-button";
        this.closeButtonId = "clinicaldata-close-button";
        this.languageSelectId = "form-language-select-container";
    }

    async isSubjectsColumnVisible() {
        //await this.driver.wait(until.elementIsVisible(By.id(this.subjectsColumnId)), 5000);
        const subjectsColumn = await this.driver.findElement(By.id(this.subjectsColumnId));
        return await subjectsColumn.isDisplayed();
    }

    async isStudyEventsColumnVisible() {
        const studyEventsColumn = await this.driver.findElement(By.id(this.studyEventsColumnId));
        return await studyEventsColumn.isDisplayed();
    }

    async isFormsColumnVisible() {
        const formsColumn = await this.driver.findElement(By.id(this.formsColumnId));
        return await formsColumn.isDisplayed();
    }

    async isClinicalDataColumnVisible() {
        const clinicalDataColumn = await this.driver.findElement(By.id(this.clinicalDataColumnId));
        return await clinicalDataColumn.isDisplayed();
    }

    async enterSubjectInSubjectsColumn(subject) {
       // await this.driver.wait(until.elementIsVisible(By.id(this.addSubjectInputId)), 5000);
       const subjectInputElement = await this.driver.findElement(By.id(this.SubjectInputElement));
        const addSubjectInput = await subjectInputElement.findElement(By.id(this.addSubjectInputId));
        await addSubjectInput.sendKeys(subject);

        await new Promise(resolve => setTimeout(resolve, 1000));

        const addButton = await this.driver.findElement(By.xpath("//button[contains(@onclick, 'addSubjectManual') and contains(@i18n, 'add')]"));
        await addButton.click();
    }

    async clickNextButtonInClinicalDataColumn() {
        const nextButton = await this.driver.findElement(By.id(this.nextButtonId));
        await nextButton.click();
    }

    async clickPreviousButtonInClinicalDataColumn() {
        const previousButton = await this.driver.findElement(By.id(this.previousButtonId));
        await previousButton.click();
    }

    async clickCloseButtonInClinicalDataColumn() {
        const closeButton = await this.driver.findElement(By.id(this.closeButtonId));
        await closeButton.click();
    }

    async selectGermanLanguage() {
        // Diese Methode bleibt für Rückwärtskompatibilität
        await this.selectLanguage('de');
    }

    async selectLanguage(languageCode) {
        const languageSelectElement = await this.driver.findElement(By.id(this.languageSelectId));
        const selectElement = await languageSelectElement.findElement(By.id("language-select-inner"));

        const optionElements = await selectElement.findElements(By.css('option'));

        // Map von Sprachcodes zu möglichen Texten
        const languageMap = {
            'en': ['English', 'Englisch'],
            'de': ['Deutsch', 'German'],
            'fr': ['Français', 'French', 'Französisch'],
            'it': ['Italiano', 'Italian', 'Italienisch'],
            'cs': ['Čeština', 'Czech', 'Tschechisch'],
            'es': ['Español', 'Spanish', 'Spanisch'],
            'pt': ['Português', 'Portuguese', 'Portugiesisch'],
            'nl': ['Nederlands', 'Dutch', 'Niederländisch'],
            'ja': ['日本語', 'Japanese', 'Japanisch'],
            'pl': ['Polski', 'Polish', 'Polnisch'],
            'fi': ['Suomi', 'Finnish', 'Finnisch'],
            'tr': ['Türkçe', 'Turkish', 'Türkisch'],
            'sv': ['Svenska', 'Swedish', 'Schwedisch'],
            'sq': ['Shqip', 'Albanian', 'Albanisch'],
            'bg': ['Български', 'Bulgarian', 'Bulgarisch'],
            'da': ['Dansk', 'Danish', 'Dänisch'],
            'el': ['Ελληνικά', 'Greek', 'Griechisch'],
            'hu': ['Magyar', 'Hungarian', 'Ungarisch'],
            'is': ['Íslenska', 'Icelandic', 'Isländisch'],
            'lt': ['Lietuvių', 'Lithuanian', 'Litauisch'],
            'ro': ['Română', 'Romanian', 'Rumänisch'],
            'ru': ['Русский', 'Russian', 'Russisch'],
            'sl': ['Slovenščina', 'Slovenian', 'Slowenisch'],
            'th': ['ไทย', 'Thai', 'Thailändisch'],
            'tl': ['Tagalog', 'Tagalog', 'Philippinisch'],
            'no': ['Norsk', 'Norwegian', 'Norwegisch'],
            'am': ['አማርኛ', 'Amharic', 'Amharisch'],
            'zh': ['中文', 'Chinese', 'Chinesisch'],
            'sw': ['Kiswahili', 'Swahili', 'Suaheli'],
            'bn': ['বাংলা', 'Bengali', 'Bengalisch']
        };

        const expectedTexts = languageMap[languageCode] || [];

        // Iterate over each option element to find the one with the desired value
        for (const optionElement of optionElements) {
            const optionValue = await optionElement.getAttribute('value');
            const optionText = await optionElement.getText();

            // Prüfe ob der Text oder der Value dem gewünschten Sprachcode entspricht
            if (optionValue === languageCode || expectedTexts.includes(optionText)) {
                await selectElement.click();
                await selectElement.sendKeys(optionValue);
                console.log(`Sprache gewählt: ${languageCode} (${optionText})`);
                break;
            }
        }

        // Click the dropdown to close it
        await selectElement.click();
    }

}

module.exports = ClinicalDataSection;
