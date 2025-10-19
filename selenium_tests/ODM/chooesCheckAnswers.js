
const { By } = require('selenium-webdriver');

async function selectAnswer(driver, itemFieldSelector, testItem) {
    const { rootOID, questionText, answersText, codedValue } = testItem;
    const itemFieldOID = rootOID.split('-')[3];
    const itemFieldElement = await driver.findElement(By.css(itemFieldSelector));

    // Finden des Frageelements innerhalb des Elternelements
    const questionTextSelector = '.item-question label';
    const questionElement = await itemFieldElement.findElement(By.css(questionTextSelector));

    // Klicken auf das Frageelement
    await questionElement.click();

    if (questionElement) {
        // CSS-Selektoren für die verschiedenen Antworttypen
        const radioTypSelector = `.field input[type="radio"][item-oid="${itemFieldOID}"]`;
        const selectTypSelector = `.field select[type="select"][item-oid="${itemFieldOID}"]`;
        const inputTypSelector = `.field input[type="text"][item-oid="${itemFieldOID}"]`;

        // Elemente für die verschiedenen Antworttypen finden
        const radioElements = await itemFieldElement.findElements(By.css(radioTypSelector));
        const selectElements = await itemFieldElement.findElements(By.css(selectTypSelector));
        const inputElements = await itemFieldElement.findElements(By.css(inputTypSelector));

        // Überprüfen, welcher Antworttyp vorhanden ist und entsprechend handeln
        if (radioElements.length > 0) {
            // Radio-Buttons vorhanden
            await clickRadioButton(radioElements, codedValue);
        } else if (selectElements.length > 0) {
            // Dropdown-Menü vorhanden
            await selectDropdownOption(selectElements, codedValue);
        } else if (inputElements.length == 1) {
            // Texteingabefeld vorhanden
            await fillInput(inputElements, answersText);
        } else {
            console.error(`No answer options found for question "${questionText}"`);
        }
    } else {
        console.error(`Question "${questionText}" not found`);
    }
}

async function checkAnswer (driver, itemFieldSelector, testItem){

    console.log(`checkAnswer started ........................................................ label`);

    const { rootOID } = testItem;
    const itemFieldOID = rootOID.split('-')[3];

    const itemFieldElement = await driver.findElement(By.css(itemFieldSelector));
    if (itemFieldElement){
    await itemFieldElement.click();
    }
    
    // Find the question element within the parent element
    const questionTextSelector = '.item-question label';
    const questionElement = await itemFieldElement.findElement(By.css(questionTextSelector));

    if (itemFieldElement) {

        // Click on the question element
        await questionElement.click();

        const inputTypeSelector = `.field input[type="text"][item-oid="${itemFieldOID}"]`;
        const inputElement = await itemFieldElement.findElement(By.css(inputTypeSelector));
        
        // Get the value and text of the input element
        const elementValue = await inputElement.getAttribute('value');
        const receivedString = elementValue.replace(/&quot;/g, '');
        console.log(`Web-Element value: ${elementValue}`);

        return receivedString;

    } else{
        return ;
    }

}

async function clickRadioButton(radioElements, value) {
    //expect(radioElements).toContain(value);
    for (const radioElement of radioElements) {
        const radioValue = await radioElement.getAttribute('value');
        if (radioValue === value) {
            await radioElement.click();
            break;
        }
    }
}

async function selectDropdownOption(selectElements, value) {
    for (const selectElement of selectElements) {

        // Find all option elements within the dropdown
        const optionElements = await selectElement.findElements(By.css('option'));

        // Iterate over each option element to find the one with the desired value
        for (const optionElement of optionElements) {
            const optionValue = await optionElement.getAttribute('value');
            const optionText = await optionElement.getText();

            // If the option value matches the desired value, select it and break the loop
            if (optionValue === value) {
                await selectElement.sendKeys(optionText);
                return; // Exit the function once the option is selected
            }
        }

        // Click the dropdown to open it
        await selectElement.click();
    }
}

async function fillInput(inputElements, text) {
    for (const inputElement of inputElements) {
        await inputElement.sendKeys(text);
    }
}

module.exports = {selectAnswer,checkAnswer};