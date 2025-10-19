/**
 * ODM-AutoAssess - Testfall-Funktionalität
 * Verwaltung, Generierung und Aktualisierung von Testfällen
 */

/**
 * Antwort ändern
 */
export async function changeAnswer(item, newAnswer, customText = null) {
  const newValue = customText !== null ? customText : newAnswer.decode;
  
  const confirmed = await this.showConfirmDialog({
    title: 'Change Answer',
    message: `Are you sure you want to change the answer to "${newValue}"? This will recalculate all dependent values.`,
    icon: 'mdi-pencil',
    iconColor: 'warning',
    confirmText: 'Change Answer'
  });
  
  if (!confirmed) return;

  // Wenn bereits ein Update läuft, nichts tun
  if (this.updatingAnswer) return;

  console.log("Change answer for:", item);
  
  this.updatingAnswer = true;
  this.answerChangeStatus = null;
  
  // WICHTIG: Verwende die test_case_id vom Item
  const testCaseId = item.test_case_id; 
  
  // Erstelle die Daten für den API-Aufruf
  // Für Texteingaben verwenden wir customText Parameter
  const updateData = {
    testCaseId: testCaseId,
    itemOID: item.ItemOID,
    newAnswerCodedValue: customText !== null ? customText : newAnswer.coded_value,
    newAnswerText: customText !== null ? customText : newAnswer.decode
  };
  
  console.log("Send API request with:", updateData);
  
  // API-Aufruf zum Aktualisieren der Antwort
  axios.post('/update_test_case_answer', updateData)
    .then(response => {
      console.log("API response:", response.data);
      
      if (response.data.status === 'success') {
        // WICHTIG: Direkte Aktualisierung des selectedDetailItem für sofortige Anzeige im Dialog
        if (this.selectedDetailItem && this.selectedDetailItem.ItemOID === item.ItemOID) {
          // Aktualisiere die Antworten im aktuell geöffneten Dialog
          this.selectedDetailItem.Answers = updateData.newAnswerText;
          this.selectedDetailItem['Answers-Text'] = updateData.newAnswerText;
          this.selectedDetailItem.CodedValue = updateData.newAnswerCodedValue;
          
          // Aktualisiere den selected-Status für alle verfügbaren Antworten (falls vorhanden)
          if (this.selectedDetailItem.available_answers && !customText) {
            this.selectedDetailItem.available_answers.forEach(answer => {
              answer.selected = (answer.coded_value === newAnswer.coded_value);
            });
          }
        }

        // Statt lokaler Aktualisierung immer komplett neu laden
        this.refreshTestCases();
        
        this.answerChangeStatus = { 
          type: 'success', 
          message: 'Answer successfully updated! Scores and conditions were recalculated.' 
        };
        
        // Nach kurzer Zeit Status zurücksetzen
        setTimeout(() => {
          this.answerChangeStatus = null;
        }, 3000);
      } else {
        console.error("API error:", response.data.message);
        this.answerChangeStatus = { 
          type: 'error', 
          message: response.data.message || 'Error updating answer' 
        };
      }
    })
    .catch(error => {
      console.error("API error:", error);
      
      this.answerChangeStatus = { 
        type: 'error', 
        message: 'Error processing: ' + (error.message || 'Unknown error') 
      };
    })
    .finally(() => {
      this.updatingAnswer = false;
    });
}

/**
 * Findet den Index des Testfalls, der das gegebene Item enthält
 */
export function findTestCaseIndex(itemOID) {
  console.log("Search for ItemOID:", itemOID);
  
  for (let i = 0; i < this.testCases_data.length; i++) {
    const testCase = this.testCases_data[i];
    console.log(`Check test case ${i+1} (ID: ${testCase.test_case_id})`);
    
    const itemsWithOID = testCase.items.filter(item => item.ItemOID === itemOID);
    console.log(`  Found items with this OID: ${itemsWithOID.length}`);
    
    if (itemsWithOID.length > 0) {
      console.log(`  Test case ${i+1} contains the searched item!`);
      return i;
    }
  }
  
  console.log("No test case found with this item!");
  return -1;
}

/**
 * Aktualisiert die lokalen Daten nach einer erfolgreichen Antwortänderung
 */
export function updateLocalAnswer(testCaseIndex, itemOID, newAnswer) {
  console.log("Update local data for test case index:", testCaseIndex);
  console.log("ItemOID:", itemOID);
  console.log("New answer:", JSON.stringify(newAnswer));
  
  if (!this.testCases_data[testCaseIndex]) {
    console.error("Error: test case not found for index:", testCaseIndex);
    return;
  }
  
  const testCase = this.testCases_data[testCaseIndex];
  const itemIndex = testCase.items.findIndex(item => item.ItemOID === itemOID);
  
  console.log("Item-Index in test case:", itemIndex);
  
  if (itemIndex === -1) {
    console.error("Error: Item not found in test case:", testCaseIndex);
    return;
  }
  
  const item = testCase.items[itemIndex];
  
  console.log("Before - Item:", JSON.stringify(item));
  
  // Objekt-Referenzen komplett ersetzen um Reaktivitätsprobleme zu umgehen
  const updatedItem = {...item};
  
  // Alle Antworten deselektieren und neu setzen
  if (updatedItem.available_answers) {
    updatedItem.available_answers = updatedItem.available_answers.map(answer => ({
      ...answer,
      selected: answer.coded_value === newAnswer.coded_value
    }));
  }
  
  // Item-Daten aktualisieren
  updatedItem['Answers-Text'] = newAnswer.decode;
  updatedItem.CodedValue = newAnswer.coded_value;
  
  // Gesamtes Array-Element ersetzen für maximale Reaktivität
  this.$set(testCase.items, itemIndex, updatedItem);
  
  console.log("After - Updated Item:", JSON.stringify(updatedItem));
  
  // Dialog-Item aktualisieren, wenn es das aktuelle ist
  if (this.selectedDetailItem && this.selectedDetailItem.ItemOID === itemOID) {
    this.selectedDetailItem = {...updatedItem};
  }
  
  console.log("Local update completed");
}

/**
 * Vorverarbeitung der Testfalldaten für UI-Interaktion
 */
export function preprocessTestCaseData(testCases) {
  if (!testCases) return [];
  
  console.log("Process test case data:", testCases);
  
  return testCases.map(testCase => {
    console.log(`Process test case ${testCase.test_case_id}`);
    
    // Jedem Item die Testfall-ID zuweisen
    const enhancedItems = testCase.items.map(item => {
      console.log(`Item ${item.ItemOID} gets test_case_id = ${testCase.test_case_id}`);
      return {
        ...item,
        test_case_id: testCase.test_case_id // Explizite Verknüpfung hinzufügen
      };
    });
    
    return {
      ...testCase,
      items: enhancedItems
    };
  });
}

/**
 * Test Cases aktualisieren - Aktualisiert für JSON
 */
export function refreshTestCases() {
  console.log("Load test cases from server...");
  
  // Get current project ID (only for authenticated users with loaded projects)
  const projectId = (this.isAuthenticated && this.currentProject) ? this.currentProject.id : null;
  const url = projectId ? `/get_test_cases?project_id=${projectId}` : '/get_test_cases';
  
  axios.get(url)
    .then(response => {
      if (response.data.status === 'success') {
        // Verarbeite JSON-Daten anstatt HTML
        const newTestCases = this.preprocessTestCaseData(response.data.testCases_data);
        
        // Vollständige Neuzuweisung für maximale Reaktivität
        this.testCases_data = newTestCases;
        
        // Falls ein Dialog geöffnet ist, aktualisiere dessen Inhalt
        if (this.showDetailDialog && this.selectedDetailItem) {
          // Suche das entsprechende Item in den aktualisierten Daten
          const updatedItem = this.findItemById(
            this.selectedDetailItem.ItemOID, 
            this.selectedDetailItem.test_case_id
          );
          
          if (updatedItem) {
            // Aktualisiere den Dialog mit den neuen Daten
            this.selectedDetailItem = JSON.parse(JSON.stringify(updatedItem));
          }
        }
      } else {
        console.error('Error loading test cases:', response.data.message);
      }
    })
    .catch(error => {
      console.error('Error loading test cases:', error);
    });
}

/**
 * Neue Hilfsmethode zum Finden eines Items anhand von ItemOID und test_case_id
 */
export function findItemById(itemOID, testCaseId) {
  if (!this.testCases_data) return null;
  
  // Finde den Testfall
  const testCase = this.testCases_data.find(tc => tc.test_case_id === testCaseId);
  if (!testCase || !testCase.items) return null;
  
  // Finde das Item
  return testCase.items.find(item => item.ItemOID === itemOID);
}

/**
 * Testfälle generieren - Aktualisiert für JSON
 */
export async function generateTestCases(params = {}) {
  // Handle both old format (just numTestCases) and new format (object with numTestCases and useAi)
  let numTestCases, useAi;
  if (typeof params === 'object' && params.numTestCases !== undefined) {
    numTestCases = params.numTestCases;
    useAi = params.useAi;
  } else {
    // Fallback for old format
    numTestCases = params || this.numTestCases;
    useAi = this.useAi;
  }
  
  const confirmed = await this.showConfirmDialog({
    title: 'Generate Test Cases',
    message: `Are you sure you want to generate ${numTestCases} test case(s)? This will replace any existing test cases.`,
    icon: 'mdi-file-document-multiple',
    iconColor: 'primary',
    confirmText: 'Generate'
  });
  
  if (!confirmed) return;
  
  if (this.generatingTestCases) return;
  
  this.generatingTestCases = true;
  this.testCasesError = '';
  
  // Debugging-Ausgabe
  console.log("Generate test cases with number:", numTestCases, "use AI:", useAi);
  
  // Get current project ID
  const projectId = this.currentProject ? this.currentProject.id : null;
  
  const requestData = {
    num_test_cases: numTestCases,
    use_ai: useAi
  };
  
  // Only add project_id if we have a current project (authenticated user)
  if (projectId) {
    requestData.project_id = projectId;
  }
  
  axios.post('/generate_test_cases', requestData)
  .then(response => {
    console.log("Response from server:", response.data);
    if (response.data.status === 'success') {
      // Vollständige Testfalldaten ausgeben
      console.log("COMPLETE TEST CASE DATA:");
      console.log(JSON.stringify(response.data.testCases_data, null, 2));
      
      // Verarbeite JSON-Daten anstatt HTML
      this.testCases_data = this.preprocessTestCaseData(response.data.testCases_data);
      
      // Update generation method in state
      this.generationMethod = response.data.generation_method || 'rule-based';
      
      // Erfolgsmeldung anzeigen
      this.showSnackbar(`Successfully generated ${this.numTestCases} test case(s)`, 'success');
    } else {
      this.testCasesError = response.data.message;
      this.showSnackbar('Error generating test cases: ' + response.data.message, 'error');
    }
  })
  .catch(error => {
    console.error('Error generating test cases:', error);
    if (error.response && error.response.data && error.response.data.message) {
      this.testCasesError = error.response.data.message;
    } else {
      this.testCasesError = 'Error generating test cases: ' + (error.message || 'Unknown error');
    }
    this.showSnackbar(this.testCasesError, 'error');
  })
  .finally(() => {
    this.generatingTestCases = false;
  });
}

/**
 * Grundlegende Hilfsfunktion zum tiefgreifenden Aktualisieren verschachtelter Objekte
 */
export function forceReactivityUpdate() {
  // Der Trick ist, eine komplett neue Referenz zu erzeugen
  this.testCases_data = JSON.parse(JSON.stringify(this.testCases_data));
}

/**
 * Explizite Funktion zum Neu-Laden der Testfälle
 */
export function forceReloadTestCases() {
  this.refreshTestCases();
  this.showSnackbar('Test cases were reloaded and scores updated', 'info');
}

/**
 * Texteingabe speichern und changeAnswer-Methode aufrufen
 */
export function saveTextAnswer() {
  if (!this.selectedDetailItem) return;
  
  // Leere Eingabe verhindern
  if (!this.textInputValue.trim()) {
    this.answerChangeStatus = {
      type: 'error',
      message: 'Please enter a value'
    };
    return;
  }
  
  // Rufe changeAnswer mit dem eingegebenen Text auf
  this.changeAnswer(this.selectedDetailItem, null, this.textInputValue);
}
