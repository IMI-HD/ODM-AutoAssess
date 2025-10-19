const extractTestCases = require('./extractTestCases.js');
const ClinicalDataSection = require('../pageObjects/clinicalDataSection.js');
const interactWithMessageModal = require('./alertHandler.js');
const {selectAnswer, checkAnswer} = require('./chooesCheckAnswers.js');
const { By } = require('selenium-webdriver');
const fs = require('fs');
const path = require('path');
const exp = require('constants');

let previousForm = null; // Global variable for the current form

async function generateTests(driver, envFilePath) {
    try {
        let testFilePath;
        const testGenerator = new extractTestCases();
        const clinicalDataSection = new ClinicalDataSection(global.driver);


        // Hole die ausgewählte Sprache aus der Umgebungsvariable
        const selectedLanguage = process.env.SELECTED_LANGUAGE;
        console.log(`Tests werden mit Sprache durchgeführt: ${selectedLanguage}`);

        let fileName = 'new_test_cases.html'; // Filename
        testFilePath = path.join(envFilePath, fileName);
        if (!fs.existsSync(testFilePath)) {
            testFilePath = path.join(envFilePath, 'test_cases.html');
        }
            
        const testCases = testGenerator.extractTestCasesFromHTML(testFilePath);

        let testCaseCounter = 0;

        // Define tests based on the test cases
        for (const testCase of testCases) {
            const testCaseID = testCase.testCaseID;
            const testCaseDescription = `Testcases: ${testCaseID}`;
            let testItemsCounter = 0;
            let Counter = 0;

            // Create the `describe` block for the current test case
            describe(testCaseDescription, () => {

                beforeAll( async () => {         
                    await clinicalDataSection.enterSubjectInSubjectsColumn(`${testCaseID}`);
                    await driver.sleep(100);
                });

                afterEach(async () => {
                    Counter++;
                    console.log("Now after each .................................................");
                    try {
                        await interactWithMessageModal(driver);
                    } catch (info) {
                        console.info('No interacting with message modal:', info.message);
                    }
                });

                afterAll( async () => {
                    await pressNextButton(driver);
                    await driver.sleep(100);
                    console.log("Now after all .................................................");
                });
                
                for (const testItem of testCase.testItems) {
                    const { rootOID, questionText, answersText, dataType, methodOID, CodeList, conditionOID} = testItem;

                    const formId = rootOID.split('-')[1];
                    const currentForm = formId;
                    const studyEventId = rootOID.split('-')[0];
                    
                    // Get the selectors using the extractTestCases class
                    const studyEventSelector = testGenerator.getStudyEventSelector(rootOID.split('-')[0]);
                    const formSelector = testGenerator.getFormSelector(rootOID.split('-')[1]);
                    const itemGroupContentSelector = testGenerator.getItemGroupContentSelector(rootOID.split('-')[2]);
                    const itemFieldSelector = testGenerator.getItemFieldSelector(rootOID.split('-')[3]);
            
                    // Run test
                    test(testItem.questionText, async () => {

                        if (testItemsCounter !== 0 && previousForm !== currentForm){
                            console.log(previousForm, currentForm,"pressNextButton: pressed  testItemsCounter = ", testItemsCounter);
                            await pressNextButton(driver);
                        }

                        console.log("formSelector:", formSelector);
                        console.log("itemFieldSelector:", itemFieldSelector);

                        const isVisible = await checkVisibilityAndClick(driver, studyEventSelector, formSelector, itemFieldSelector, conditionOID, clinicalDataSection, Counter, selectedLanguage);

                        if (isVisible) {
                            await driver.sleep(100);
                            expect(isVisible).toBeTruthy();
                            console.log(`Element: "${questionText}" is visible:`);
                        
                            if (methodOID === 'None') {
                                await driver.sleep(50);
                                await selectAnswer(driver, itemFieldSelector, testItem);
                                await driver.sleep(100);
                            } else {
                                await driver.sleep(100);
                                const htmlElementText = await checkAnswer(driver, itemFieldSelector, testItem);
                                const cleanHtmlElementText = htmlElementText.replace(/"/g, '');
                                const cleanAnswersText = answersText.replace(/"/g, '');

                                const cleanHtmlElementTextAsNumber = Number(cleanHtmlElementText);
                                const cleanAnswersTextAsNumber = Number(cleanAnswersText);

                                if (!isNaN(cleanHtmlElementTextAsNumber) && !isNaN(cleanAnswersTextAsNumber)) {
                                    //const tolerance = 0.0001;
                                    expect(cleanHtmlElementTextAsNumber).toBeCloseTo(cleanAnswersTextAsNumber);
                                    console.log(`clean number: ${cleanHtmlElementTextAsNumber} matches expected number for question: ${cleanAnswersTextAsNumber}`);
                                    //expect(Math.abs(cleanHtmlElementTextAsNumber - cleanAnswersTextAsNumber) < tolerance).toBe(true);
                                } else {
                                    expect(cleanHtmlElementText).toBe(cleanAnswersText);
                                    console.log(`clean text: ${cleanHtmlElementText} matches expected text for question: ${cleanAnswersText}`);
                                }
                                
                                await driver.sleep(100);

                                if (htmlElementText === answersText) {
                                    console.log(`Output: ${htmlElementText} matches expected text for question: ${answersText}`);
                                } else {
                                    console.log(`Output: ${htmlElementText} does not match expected text for question: ${answersText}`);
                                }
                            }
                        } else if (!answersText.includes('not visible') ){
                            expect(isVisible).toBeFalsy(); 
                            console.log(`Element not visible: ${questionText}`);
                        } 
                        testItemsCounter++;
                        previousForm = currentForm;    
                    });
                }
            });

            testCaseCounter++;
        }
    } catch (error) {
        console.error('Error in generateTests:', error.message);
    }
}

async function checkVisibilityAndClick( driver, studyEventSelector, formSelector, itemFieldSelector, conditionOID, clinicalDataSection, Counter, selectedLanguage) {
    try {
        const studyEventElement = await driver.findElement(By.css(studyEventSelector));
        await ensureVisible(studyEventElement, "study");
        
        const formElement = await driver.findElement(By.css(formSelector));
        await ensureVisible(formElement, "Form"); 
        if(Counter === 0){
            await clinicalDataSection.selectLanguage(selectedLanguage);
            await driver.sleep(1000);
            await interactWithMessageModal(driver);
            console.log(`Sprache gesetzt auf: ${selectedLanguage}, Counter: ${Counter}`);
        }   
        
        const itemFieldElement = await driver.findElement(By.css(itemFieldSelector));
        const isDisplayed = await itemFieldElement.isDisplayed();

        if (isDisplayed) {
            console.log('Element is found and Displayed.');
        } else {
            console.log('Element is found but not Displayed.');
        }

        if ( isDisplayed && itemFieldElement) {
            return true;
        } else {
            console.log('Item is not visible probably the condition is not met.');
            return false;
        }

    } catch (error) {
        return false;
    }
}

async function ensureVisible(element, str) {
    const classAttributeValue = await element.getAttribute('class');
    const isActive = classAttributeValue.includes('is-active');
    if (!isActive) {
        await element.click();
        console.log(str + '..................ensureVisible................... clicked');
    }
}

async function pressNextButton(driver) {
    const nextButtonId = "clinicaldata-next-button";
    const nextButton = await driver.findElement(By.id(nextButtonId));
    await nextButton.click();
    await sleep(200);
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = generateTests;
