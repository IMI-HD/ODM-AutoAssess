/**
 * ODM-AutoAssess - Metadaten-Verwaltung
 * Funktionen für die Anzeige, Bearbeitung und Aktualisierung von Metadaten
 */

/**
 * Metadaten-Definitionen vom Server aktualisieren
 */
export function refreshMetadataDefinitions(type) {
  if (type === 'methods') {
    this.loadingMethodsData = true;
    this.methodsError = null;
    
    axios.get('/get_metadata_definitions', {
      params: { type: 'methods' }
    })
    .then(response => {
      this.methodsData = response.data.definitions;
      this.loadingMethodsData = false;
    })
    .catch(error => {
      console.error("Error when loading the Methods:", error);
      this.methodsError = "Error when loading the data: " + (error.response?.data?.error || error.message);
      this.loadingMethodsData = false;
    });
  } else if (type === 'conditions') {
    this.loadingConditionsData = true;
    this.conditionsError = null;
    
    axios.get('/get_metadata_definitions', {
      params: { type: 'conditions' }
    })
    .then(response => {
      this.conditionsData = response.data.definitions;
      this.loadingConditionsData = false;
    })
    .catch(error => {
      console.error("Error when loading the Conditions:", error);
      this.conditionsError = "Error when loading the data: " + (error.response?.data?.error || error.message);
      this.loadingConditionsData = false;
    });
  }
}

/**
 * Öffnet den Dialog zum Bearbeiten von Metadaten-Items
 */
export function editMetadataItem(item, type) {
  this.selectedMetadataItem = JSON.parse(JSON.stringify(item)); // Deep copy
  this.editedFormalExpression = item.FormalExpression;
  this.editingMetadataType = type;
  this.showMetadataEditDialog = true;
}

/**
 * Bricht die Bearbeitung der Metadaten ab
 */
export function cancelMetadataEdit() {
  this.showMetadataEditDialog = false;
  this.selectedMetadataItem = null;
  this.editedFormalExpression = "";
  this.editingMetadataType = "";
}

/**
 * Speichert die bearbeiteten Metadaten
 */
export function saveMetadataEdit() {
  if (!this.$refs.metadataEditForm.validate()) return;
  
  this.savingMetadata = true;
  
  // Erstelle ein Update-Objekt
  const updateData = {
    type: this.editingMetadataType,
    oid: this.selectedMetadataItem.OID,
    formalExpression: this.editedFormalExpression
  };
  
  axios.post('/update_metadata_definition', updateData)
    .then(response => {
      this.showSnackbar("Successfully updated", "success");
      
      // Aktualisiere die lokalen Daten
      if (this.editingMetadataType === 'methods') {
        const index = this.methodsData.findIndex(m => m.OID === this.selectedMetadataItem.OID);
        if (index !== -1) {
          this.methodsData[index].FormalExpression = this.editedFormalExpression;
        }
      } else if (this.editingMetadataType === 'conditions') {
        const index = this.conditionsData.findIndex(c => c.OID === this.selectedMetadataItem.OID);
        if (index !== -1) {
          this.conditionsData[index].FormalExpression = this.editedFormalExpression;
        }
      }
      
      // Testfälle neu berechnen
      this.recalculateTestCases();
      
      this.savingMetadata = false;
      this.showMetadataEditDialog = false;
      this.selectedMetadataItem = null;
      this.editedFormalExpression = "";
      this.editingMetadataType = "";
    })
    .catch(error => {
      console.error("Error saving changes:", error);
      this.showSnackbar("Error saving: " + (error.response?.data?.error || error.message), "error");
      this.savingMetadata = false;
    });
}

/**
 * Berechnet alle Testfälle neu nach Änderungen an Metadaten
 */
export function recalculateTestCases() {
  axios.post('/recalculate_test_cases')
    .then(response => {
      if (response.data.status === 'success') {
        this.recalculatedTestCases = this.preprocessTestCaseData(response.data.recalculated_test_cases);
        this.showRecalculatedTestCases = true;
        this.currentPage = 'test-cases'; // Wechsle zum Test-Cases Tab
        this.showSnackbar("Test cases were recalculated", "success");
      } else {
        this.showSnackbar("Error recalculating test cases: " + response.data.message, "error");
      }
    })
    .catch(error => {
      console.error("Error recalculating test cases:", error);
      this.showSnackbar("Error recalculating test cases: " + (error.response?.data?.message || error.message), "error");
    });
}

/**
 * Navigiert zu einem bestimmten Panel und hebt ein Element hervor
 */
export function navigateToPanel(panelType, oid) {
  // Zuerst zum Metadata-Tab wechseln und JSON View aktivieren
  this.currentPage = 'metadata';
  this.metadataMainTab = 2; // Index des JSON View Tabs
  
  // Kurze Verzögerung, um sicherzustellen, dass der DOM aktualisiert wurde
  this.$nextTick(() => {
    setTimeout(() => {
      // Das richtige Expansion-Panel finden und öffnen
      const expansionPanels = document.querySelectorAll('.v-expansion-panel');
      let targetPanel = null;
      
      // Panel basierend auf dem Typ finden
      switch(panelType) {
        case 'studyEvents':
          targetPanel = expansionPanels[1]; // Study Events Panel
          break;
        case 'forms':
          targetPanel = expansionPanels[2]; // Forms Panel
          break;
        case 'itemGroups':
          targetPanel = expansionPanels[3]; // Item Groups Panel
          break;
        case 'items':
          targetPanel = expansionPanels[4]; // Items Panel
          break;
        case 'codeLists':
          targetPanel = expansionPanels[5]; // Code Lists Panel
          break;
        case 'methods':
          targetPanel = expansionPanels[6]; // Methods Panel
          break;
        case 'conditions':
          targetPanel = expansionPanels[7]; // Conditions Panel
          break;
      }
      
      // Wenn Panel gefunden, zum Panel scrollen und öffnen
      if (targetPanel) {
        // Panel öffnen (falls geschlossen)
        const header = targetPanel.querySelector('.v-expansion-panel-header');
        if (header && !targetPanel.classList.contains('v-expansion-panel--active')) {
          header.click();
        }
        
        // Zum Panel scrollen
        targetPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Wenn OID vorhanden ist, entsprechenden Eintrag finden und hervorheben
        if (oid) {
          setTimeout(() => {
            // In der Tabelle nach der OID suchen
            const rows = targetPanel.querySelectorAll('.v-data-table tbody tr');
            for (let row of rows) {
              const cells = row.querySelectorAll('td');
              if (cells.length > 0 && cells[0].textContent.trim() === oid) {
                // Zeile hervorheben
                row.classList.add('highlighted-row');
                row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                // Highlight nach einigen Sekunden entfernen
                setTimeout(() => {
                  row.classList.remove('highlighted-row');
                }, 3000);
                break;
              }
            }
          }, 500);
        }
      }
    }, 300);
  });
}

/**
 * Fügt einen Item-Bezeichner in den Expression-Editor ein
 */
export function insertItemIntoExpression(itemId) {
  if (!this.editedFormalExpression) {
    this.editedFormalExpression = itemId;
  } else {
    // Ermittle die aktuelle Cursorposition
    const textArea = this.$refs.metadataEditForm.$el.querySelector('textarea');
    const start = textArea.selectionStart;
    const end = textArea.selectionEnd;
    
    // Füge den Item-Bezeichner an der Cursorposition ein
    this.editedFormalExpression = 
      this.editedFormalExpression.substring(0, start) + 
      itemId + 
      this.editedFormalExpression.substring(end);
    
    // Setze den Cursor nach dem eingefügten Text
    this.$nextTick(() => {
      textArea.focus();
      textArea.setSelectionRange(start + itemId.length, start + itemId.length);
    });
  }
}

/**
 * Fügt einen Operator in den Expression-Editor ein
 */
export function insertOperator(operator) {
  if (!this.editedFormalExpression) {
    this.editedFormalExpression = operator;
    
    // Für Klammern den Cursor zwischen die Klammern setzen
    if (operator === '(') {
      this.editedFormalExpression = '()';
      this.$nextTick(() => {
        const textArea = this.$refs.metadataEditForm.$el.querySelector('textarea');
        textArea.focus();
        textArea.setSelectionRange(1, 1);
      });
    }
  } else {
    // Ermittle die aktuelle Cursorposition
    const textArea = this.$refs.metadataEditForm.$el.querySelector('textarea');
    const start = textArea.selectionStart;
    const end = textArea.selectionEnd;
    
    // Füge den Operator an der Cursorposition ein
    let insertText = operator;
    let cursorOffset = operator.length;
    
    // Für Klammern
    if (operator === '(') {
      insertText = '()';
      cursorOffset = 1;
    }
    
    this.editedFormalExpression = 
      this.editedFormalExpression.substring(0, start) + 
      insertText + 
      this.editedFormalExpression.substring(end);
    
    // Setze den Cursor nach dem eingefügten Text oder zwischen Klammern
    this.$nextTick(() => {
      textArea.focus();
      textArea.setSelectionRange(start + cursorOffset, start + cursorOffset);
    });
  }
}

