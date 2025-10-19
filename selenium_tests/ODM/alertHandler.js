// alertHandler.js
const { By, until } = require('selenium-webdriver');

async function interactWithMessageModal(driver) {
    try {
        // Warte, bis das Modal sichtbar ist
        const modal = await driver.findElement(By.css('#message-modal'));
        if (modal){
            const isDisplayed = await modal.isDisplayed();
            if (isDisplayed && modal){
                // Finde den Titel und die Nachricht im Modal
                const title = await modal.findElement(By.css('.subtitle')).getText(); 
                const message = await modal.findElement(By.css('.mb-5')).getText();
    
                console.log('Modal Title:', title);
                console.log('Modal Message:', message);
    
                if (title.includes('Hinweis') || title.includes('Note')) {
                    // Klicke auf den "Okay" Button
                    const okayButton = await modal.findElement(By.xpath('.//button[contains(text(), "Okay")]'));
                    await okayButton.click();
                    console.log('Button "Okay" wurde geklickt.');
                } else if (title.includes('Formular schließen') || title.includes('Close form')) {
                    // Für die zweite Nachricht: Klicke auf den "Schließen mit Speichern" Button
                    const saveButton = await modal.findElement(By.css('.buttons.is-centered button:nth-child(1)'));
                    await saveButton.click();
                    console.log('Button "Schließen mit Speichern" wurde geklickt.');
                }else if (message.includes('Changing the language') || message.includes('Sprache ändern')) {
                    const continueButton = await modal.findElement(By.css('#content-box > div.buttons.is-centered > button:nth-child(2)'));  
                    await continueButton.click();
                    
                } else {
                    //console.log('Unbekannte Nachricht. Keine Interaktion durchgeführt.');
                    const okayButton = await modal.findElement(By.xpath('.//button[contains(text(), "Okay")]'));
                    await okayButton.click();
                    
                }
            }
        }
    } catch (info) {
        // Handle any errors, e.g., window or element not found
        console.info('No interacting with message modal:', info.message);
    }
}

// Export the handleAlerts function
module.exports = interactWithMessageModal;
