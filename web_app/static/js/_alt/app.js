/**
 * ODM-AutoAssess - Vue.js Hauptanwendung
 */

// Neue Vue-Instanz erstellen
new Vue({
  // Element, an das die Vue-Instanz angehängt wird
  el: '#app',
  
  // Vuetify-Konfiguration
  vuetify: new Vuetify({
    theme: {
      dark: false // Standard: Light-Mode aktiviert
    }
  }),
  
  // Anwendungsdaten
  data: {
    // UI-Steuerung
    darkMode: false, // Geändert auf false für Light-Mode
    currentPage: 'home',
    showMetadataDialog: false,
    metadata_html: initialMetadataHtml || '',
    testCases_html: initialTestCasesHtml || '',
    testCases_data: null, // Neue Property für JSON Testfall-Daten
    
    // Neue Variablen für Metadata Redefinitions
    metadataRedefinitionsTab: 0,
    conditions: [], // Für Condition-Redefinitions
    methods: [],    // Für Method-Redefinitions
    
    // Detail-Dialog Properties
    selectedDetailItem: null,
    showDetailDialog: false,
    
    // Neue Properties für die Antwort-Änderung
    answerChangeStatus: null,
    updatingAnswer: false,
    
    // Datei-Upload
    selectedFile: null,
    fileName: '',
    isUploading: false,
    uploadProgress: 0,
    uploadSuccess: false,
    uploadError: '',

    // XML und SVG bezogene Daten
    xmlLoaded: false,
    isDragging: false,
    xmlContent: null,
    
    // SVG-Funktionalität
    metadataViewMode: 'data',
    loadingSvg: false,
    svgLoaded: false,
    svgError: null,
    svgContent: null,
    
    // Dialog-Steuerelemente
    dialogFullscreen: false,
    dialogResizable: false,
    dialogHeight: '80vh',
    dialogWidth: '1200px',
    
    // Für die Execution Logs-Seite
    logContent: null,
    logsLoading: false,
    logsError: null,
    
    // ODM-Informationen
    odmInfo: initialODMInfo || {
      description: '',
      fileOID: '',
      creationDateTime: '',
      odmVersion: '',
      metaDataVersionOID: '',
      studyName: '',
      protocolName: ''
    },

    // Statistik-Zähler
    stats: initialStats || {
      forms: null,
      itemGroups: null,
      items: null,
      languages: null,
      codeLists: null,
      codeListItems: null,
      conditions: null,
      methods: null
    },

    // Neue Eigenschaften für Testfälle
    numTestCases: 1,
    generatingTestCases: false,
    testCasesError: '',

    // HTML-Inhalte für Tabellen
    table_condition_defs_html: initialTableConditionDefsHtml || '',
    table_method_defs_html: initialTableMethodDefsHtml || '',

    // Neue Variablen für JSON-Daten
    methodDefinitions: [],
    conditionDefinitions: [],

    // Metadaten Redefinition
    metadataTab: 0,
    methodsData: [],
    conditionsData: [],
    loadingMethodsData: false,
    loadingConditionsData: false,
    methodsError: null,
    conditionsError: null,
    
    // Edit Dialog
    showMetadataEditDialog: false,
    selectedMetadataItem: null,
    editedFormalExpression: "",
    editingMetadataType: "",
    savingMetadata: false,

    // Neue Eigenschaften für neu berechnete Testfälle
    recalculatedTestCases: null,
    showRecalculatedTestCases: false,

    // Test Cases Tabs
    testCasesTab: 0,

    // Neue Tabs für die Metadata-Seite
    metadataMainTab: 0, // Haupttabs: Data View, ER Model, Metadata Redefinition
    metadataRedefTab: 0, // Subtabs für Metadata Redefinition: Methods, Conditions

    // Neue Variablen für Zoom-Steuerung
    zoomLevel: 1,
    zoomStep: 0.2,
    minZoom: 0.5,
    maxZoom: 3,

    // Neue Eigenschaft für Texteingabe
    textInputValue: "",

    // Neue Eigenschaften für JSON-View
    jsonMetadata: {
      odmInfo: null,
      studyEvents: null,
      forms: null,
      itemGroupDefs: null,
      itemDefs: null,
      codeLists: null,
      methodDefs: null,
      conditionDefs: null,
      measurementUnits: null,
      complete: null
    },
    loadingJsonMetadata: false,
  },
  
  /**
   * Computed Properties
   */
  computed: {
    sidebarClass() {
      return this.darkMode ? 'app-sidebar' : 'app-sidebar';
    },
    contentClass() {
      return this.darkMode ? 'app-content' : 'app-content';
    },
    headerClass() {
      return this.darkMode ? 'app-header' : 'app-header';
    },
    themeButtonClass() {
      return this.darkMode ? 'theme-toggle-btn' : 'theme-toggle-btn';
    },
    // Neue computed property für Testfälle
    hasTestCases() {
      return this.testCases_data && this.testCases_data.length > 0;
    }
  },
  
  /**
   * Wird ausgeführt, wenn die Vue-Instanz eingehängt wurde
   */
  mounted() {
    // Simuliere Ladezustand für die Tabelle
    this.tableLoading = true;
    setTimeout(() => {
      this.tableLoading = false;
      // Hier könnten API-Anfragen für echte Daten stehen
    }, 1500);
    
    // Event-Listener für Drag-and-Drop
    this.initDragAndDrop();
    
    // Prüfen auf gespeicherte Theme-Einstellung im localStorage
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme !== null) {
      this.darkMode = savedTheme === 'true';
      this.applyTheme();
    }
    
    // Falls der View-Modus bereits auf 'ermodel' steht, SVG laden
    if (this.metadataViewMode === 'ermodel') {
      this.$nextTick(() => {
        this.loadSvg();
      });
    }
    
    // Event-Listener für Dialog-Öffnung
    this.$watch('showMetadataDialog', (newVal) => {
      if (newVal && this.dialogResizable) {
        this.$nextTick(() => {
          this.initResizable();
        });
      }
      
      // SVG neu laden, wenn der Dialog geöffnet wird und wir im ER-Model-Modus sind
      if (newVal && this.metadataViewMode === 'ermodel') {
        this.$nextTick(() => {
          this.loadSvg();
        });
      }
    });
    
    // Laden der Test Cases
    if (initialTestCasesHtml) {
      this.testCases_html = initialTestCasesHtml;
    } else {
      this.refreshTestCases();
    }
    
    // Füge globalen Event-Listener für das Schließen des Dialogs hinzu
    document.addEventListener('close-dialog', () => {
      console.log('Dialog schließen Event empfangen');
      this.showMetadataDialog = false;
    });
    
    // Watch für Seitenwechsel
    this.$watch('currentPage', (newPage) => {
      if (newPage === 'execution-logs') {
        this.refreshLogs();
      } else if (newPage === 'test-cases' && !this.hasTestCases) {
        this.refreshTestCases();
      }
      
      // Schließe geöffneten Detail-Dialog beim Seitenwechsel
      this.closeDetailDialog();
    });
    
    // Event-Listener für Escape-Taste zum Schließen des Detail-Dialogs
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.showDetailDialog) {
        this.closeDetailDialog();
      }
    });

    // Lade Methoden und Bedingungen aus JSON-Dateien
    if (this.odmInfo.fileOID) {
      // this.loadConditionAndMethodData();
    }

    // Lade die Metadatendefinitionen, wenn die Seite geladen wird
    this.refreshMetadataDefinitions('methods');
    this.refreshMetadataDefinitions('conditions');

    // Verbesserte Watch-Funktion für Tab-Wechsel
    this.$watch('metadataMainTab', (newVal) => {
      // Wenn zum ER Model Tab gewechselt wird (Tab-Index 1)
      if (newVal === 1 && !this.svgContent) {
        this.loadSvgContent();
      }
    });
  },
  
  // Methoden
  methods: {
    /**
     * Antwort ändern
     */
    changeAnswer(item, newAnswer, customText = null) {
      // Wenn bereits ein Update läuft, nichts tun
      if (this.updatingAnswer) return;

      console.log("Ändere Antwort für:", item);
      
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
      
      console.log("Sende API-Anfrage mit:", updateData);
      
      // API-Aufruf zum Aktualisieren der Antwort
      axios.post('/update_test_case_answer', updateData)
        .then(response => {
          console.log("API-Antwort:", response.data);
          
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
              message: 'Antwort erfolgreich aktualisiert! Scores und Bedingungen wurden neu berechnet.' 
            };
            
            // Nach kurzer Zeit Status zurücksetzen
            setTimeout(() => {
              this.answerChangeStatus = null;
            }, 3000);
          } else {
            console.error("API-Fehler:", response.data.message);
            this.answerChangeStatus = { 
              type: 'error', 
              message: response.data.message || 'Fehler beim Aktualisieren der Antwort' 
            };
          }
        })
        .catch(error => {
          console.error("API-Fehler:", error);
          
          this.answerChangeStatus = { 
            type: 'error', 
            message: 'Fehler bei der Verarbeitung: ' + (error.message || 'Unbekannter Fehler') 
          };
        })
        .finally(() => {
          this.updatingAnswer = false;
        });
    },
    
    /**
     * Findet den Index des Testfalls, der das gegebene Item enthält
     */
    findTestCaseIndex(itemOID) {
      console.log("Suche nach ItemOID:", itemOID);
      
      for (let i = 0; i < this.testCases_data.length; i++) {
        const testCase = this.testCases_data[i];
        console.log(`Prüfe Testfall ${i+1} (ID: ${testCase.test_case_id})`);
        
        const itemsWithOID = testCase.items.filter(item => item.ItemOID === itemOID);
        console.log(`  Gefundene Items mit dieser OID: ${itemsWithOID.length}`);
        
        if (itemsWithOID.length > 0) {
          console.log(`  Testfall ${i+1} enthält das gesuchte Item!`);
          return i;
        }
      }
      
      console.log("Kein Testfall mit diesem Item gefunden!");
      return -1;
    },
    
    /**
     * Aktualisiert die lokalen Daten nach einer erfolgreichen Antwortänderung
     */
    updateLocalAnswer(testCaseIndex, itemOID, newAnswer) {
      console.log("Aktualisiere lokale Daten für Testfall-Index:", testCaseIndex);
      console.log("ItemOID:", itemOID);
      console.log("Neue Antwort:", JSON.stringify(newAnswer));
      
      if (!this.testCases_data[testCaseIndex]) {
        console.error("FEHLER: Testfall nicht gefunden für Index:", testCaseIndex);
        return;
      }
      
      const testCase = this.testCases_data[testCaseIndex];
      const itemIndex = testCase.items.findIndex(item => item.ItemOID === itemOID);
      
      console.log("Item-Index im Testfall:", itemIndex);
      
      if (itemIndex === -1) {
        console.error("FEHLER: Item nicht gefunden im Testfall:", testCaseIndex);
        return;
      }
      
      const item = testCase.items[itemIndex];
      
      console.log("Vorher - Item:", JSON.stringify(item));
      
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
      
      console.log("Nachher - Aktualisiertes Item:", JSON.stringify(updatedItem));
      
      // Dialog-Item aktualisieren, wenn es das aktuelle ist
      if (this.selectedDetailItem && this.selectedDetailItem.ItemOID === itemOID) {
        this.selectedDetailItem = {...updatedItem};
      }
      
      console.log("Lokale Aktualisierung abgeschlossen");
    },
    
    /**
     * Detail-Dialog für ein Item anzeigen
     */
    showItemDetails(item) {
      // Statt einfach eine Kopie zu erstellen, erstellen wir ein reaktives Objekt
      // Erstelle eine tiefe Kopie des Items
      this.selectedDetailItem = JSON.parse(JSON.stringify(item));
      
      // Initialisiere das Textfeld mit dem aktuellen Wert
      this.textInputValue = this.selectedDetailItem['Answers-Text'] || "";
      
      // Öffne den Dialog
      this.showDetailDialog = true;
      
      // Optional: Hinzufügen eines Listeners, um Änderungen im Dialog zu reflektieren
      this.$watch('selectedDetailItem', (newVal, oldVal) => {
        if (newVal && oldVal && newVal.ItemOID === oldVal.ItemOID) {
          console.log("Detail-Item wurde aktualisiert:", newVal);
        }
      }, { deep: true });
    },
    
    /**
     * Detail-Dialog schließen
     */
    closeDetailDialog() {
      // Schließe zuerst den Dialog
      this.showDetailDialog = false;
      
      setTimeout(() => {
        this.selectedDetailItem = null;
        this.answerChangeStatus = null;
        this.textInputValue = ""; // Textfeld-Wert zurücksetzen
      }, 300);
    },
    
    /**
     * Vorverarbeitung der Testfalldaten für UI-Interaktion
     */
    preprocessTestCaseData(testCases) {
      if (!testCases) return [];
      
      console.log("Verarbeite Testfalldaten:", testCases);
      
      return testCases.map(testCase => {
        console.log(`Verarbeite Testfall ${testCase.test_case_id}`);
        
        // Jedem Item die Testfall-ID zuweisen
        const enhancedItems = testCase.items.map(item => {
          console.log(`Item ${item.ItemOID} bekommt test_case_id = ${testCase.test_case_id}`);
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
    },
    
    /**
     * Theme auf das HTML-Element anwenden
     */
    applyTheme() {
      // Vuetify Theme aktualisieren
      this.$vuetify.theme.dark = this.darkMode;
      
      // CSS-Variablen über data-theme-Attribut aktualisieren
      if (this.darkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      
      // Theme in localStorage speichern
      localStorage.setItem('darkMode', this.darkMode);
    },
    
    /**
     * Umschalten zwischen Dark- und Light-Mode
     */
    toggleTheme() {
      this.darkMode = !this.darkMode;
      this.applyTheme();
    },
    
    /**
     * Initialisierung für Drag-and-Drop-Funktionalität
     */
    initDragAndDrop() {
      const dropArea = document.querySelector('.file-upload-area');
      if (!dropArea) return;
      
      // Ereignishandler: Standardverhalten verhindern
      const preventDefaults = (e) => {
        e.preventDefault();
        e.stopPropagation();
      };
      
      // Event-Listener für Drag-Events
      ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
      });
      
      // Visuelle Hinweise beim Draggen hinzufügen
      ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => {
          dropArea.classList.add('highlight');
        });
      });
      
      // Visuelle Hinweise beim Verlassen/Loslassen entfernen
      ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => {
          dropArea.classList.remove('highlight');
        });
      });
      
      // Event-Handler für Drop-Ereignis
      dropArea.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length > 0) {
          this.handleFileSelection(files[0]);
        }
      });
    },
    
    /**
     * Datei über den Browse-Button auswählen
     * Jetzt wird der versteckte Input verwendet
     */
    browseFiles() {
      this.$refs.fileInput.click();
    },
    
    /**
     * Event-Handler für die Änderung des versteckten Datei-Inputs
     */
    onFileChange(event) {
      if (event.target.files.length > 0) {
        this.handleFileSelection(event.target.files[0]);
      }
    },
    
    /**
     * Behandelt die Auswahl einer Datei (von Drag & Drop oder Browse)
     */
    handleFileSelection(file) {
      // Prüfen, ob es sich um eine XML-Datei handelt
      if (file.type !== 'text/xml' && !file.name.toLowerCase().endsWith('.xml')) {
        this.uploadError = 'Bitte nur XML-Dateien hochladen';
        setTimeout(() => {
          this.uploadError = '';
        }, 3000);
        return;
      }
      
      // Datei für späteren Upload speichern
      this.selectedFile = file;
      this.fileName = file.name;
      
      // Upload-Status zurücksetzen
      this.uploadSuccess = false;
      this.uploadError = '';
      this.uploadProgress = 0;
    },
    
    /**
     * Ausgewählte Datei entfernen
     */
    removeSelectedFile() {
      this.selectedFile = null;
      this.fileName = '';
      this.uploadSuccess = false;
      this.uploadError = '';
      this.uploadProgress = 0;
    },
    
    /**
     * Gewählte Datei zum Server hochladen
     */
    async uploadFile() {
      if (!this.selectedFile) {
        this.uploadError = 'Bitte zuerst eine Datei auswählen';
        setTimeout(() => { this.uploadError = ''; }, 3000);
        return;
      }
    
      const formData = new FormData();
      formData.append('xml_file', this.selectedFile);
      // Falls du die Anzahl der Testfälle dynamisch hast:
      formData.append('num_test_cases', 0); // Beispielwert, ersetze durch deinen Wert
    
      this.isUploading = true;
      this.uploadProgress = 0;
      this.uploadSuccess = false;
      this.uploadError = '';
    
      try {
        const response = await axios.post('/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            this.uploadProgress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          }
        });

        if (response.data.status === 'success') {
          // Bestehender erfolgreicher Upload-Code
          this.uploadSuccess = true;
          this.uploadError = null;
          this.isUploading = false;
          
          // Aktualisiere die ODM-Informationen
          this.odmInfo = response.data.odm_info || {};
          this.stats = response.data.stats || {};
          this.metadata_html = response.data.metadata_html || '';
          
          // Automatische Aktualisierung der Methods und Conditions
          await this.refreshMetadataDefinitions('methods');
          await this.refreshMetadataDefinitions('conditions');
          
          // Zeige Erfolgsmeldung
          this.showSnackbar('Datei erfolgreich hochgeladen und Metadaten aktualisiert', 'success');
        }
      } catch (error) {
        console.error('Upload-Fehler:', error);
        if (error.response && error.response.data && error.response.data.message) {
          this.uploadError = error.response.data.message;
        } else {
          this.uploadError = 'Fehler beim Hochladen der Datei: ' + (error.message || 'Netzwerkfehler');
        }
        setTimeout(() => { this.uploadError = ''; }, 5000);
      }
    },
    
    /**
     * Upload-Vorgang abbrechen
     */
    cancelUpload() {
      this.removeSelectedFile();
    },
    
    /**
     * SVG laden und anzeigen
     */
    loadSvg() {
      // Container zurücksetzen und neu erstellen
      const containerParent = document.querySelector('[id="svg-container"]')?.parentElement;
      if (containerParent) {
        // Container löschen und neu erstellen
        containerParent.innerHTML = '<div id="svg-container" style="width: 100%; min-height: 500px;"></div>';
      }
      
      this.loadingSvg = true;
      this.svgError = null;
      
      // SVG vom Server laden
      fetch('/get_svg')
        .then(response => {
          if (!response.ok) {
            throw new Error('Fehler beim Laden des SVG: ' + response.statusText);
          }
          return response.text();
        })
        .then(svgContent => {
          // Container erneut suchen, um sicherzustellen, dass er existiert
          const svgContainer = document.getElementById('svg-container');
          if (!svgContainer) {
            throw new Error('SVG-Container nicht gefunden - versuche die Seite neu zu laden');
          }
          
          // SVG-Inhalt einsetzen
          svgContainer.innerHTML = svgContent;
          
          // SVG-Pan-Zoom initialisieren
          setTimeout(() => {
            const svgElement = svgContainer.querySelector('svg');
            if (svgElement) {
              this.initializeSvgPanZoom(svgElement);
              this.svgLoaded = true;
            } else {
              throw new Error('SVG-Element nicht im Container gefunden');
            }
          }, 200);
        })
        .catch(error => {
          console.error('SVG Ladefehler:', error);
          this.svgError = error.message;
        })
        .finally(() => {
          this.loadingSvg = false;
        });
    },
    
    /**
     * SVG-Pan-Zoom initialisieren
     */
    initializeSvgPanZoom(svgElement) {
      try {
        const panZoomInstance = svgPanZoom(svgElement, {
          zoomEnabled: true,
          controlIconsEnabled: true,
          fit: true,
          center: true,
          minZoom: 0.1,
          maxZoom: 10,
          zoomScaleSensitivity: 0.5
        });

        // Falls Fenstergröße sich ändert, SVG anpassen
        window.addEventListener("resize", () => {
          panZoomInstance.resize();
          panZoomInstance.fit();
          panZoomInstance.center();
        });
        
        return panZoomInstance;
      } catch (error) {
        console.error("Fehler beim Initialisieren von svgPanZoom:", error);
        this.svgError = "Fehler beim Initialisieren der Zoom-Funktionalität";
        return null;
      }
    },
    
    /**
     * SVG-Datei herunterladen
     */
    downloadSvg() {
      window.location.href = '/download_svg';
    },
    
    /**
     * SVG als PNG exportieren
     */
    downloadPng() {
      const svgElement = document.querySelector('#svg-container svg');
      if (!svgElement) {
        this.svgError = "Kein SVG zum Exportieren vorhanden";
        return;
      }
      
      const svgRect = svgElement.getBoundingClientRect();
      const canvas = document.createElement('canvas');
      canvas.width = svgRect.width;
      canvas.height = svgRect.height;
      const ctx = canvas.getContext('2d');
      
      const img = new Image();
      img.onload = function() {
        ctx.drawImage(img, 0, 0);
        
        const downloadLink = document.createElement('a');
        downloadLink.href = canvas.toDataURL('image/png');
        downloadLink.download = 'diagram.png';
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      };
      
      const svgData = new XMLSerializer().serializeToString(svgElement);
      const svgBlob = new Blob([svgData], {type: 'image/svg+xml;charset=utf-8'});
      const url = URL.createObjectURL(svgBlob);
      
      img.src = url;
    },
    
    /**
     * Dialog auf Vollbild umschalten
     */
    toggleDialogFullscreen() {
      this.dialogFullscreen = !this.dialogFullscreen;
      this.$nextTick(() => {
        // SVG neu laden, wenn wir im ER-Model-Modus sind
        if (this.metadataViewMode === 'ermodel') {
          this.loadSvg();
        }
      });
    },
    
    /**
     * Resizable-Modus umschalten
     */
    toggleDialogResize() {
      this.dialogResizable = !this.dialogResizable;
      
      if (this.dialogResizable && !this.dialogFullscreen) {
        this.$nextTick(() => {
          this.initResizable();
        });
      }
    },
    
    /**
     * Resizable-Funktion initialisieren
     */
    initResizable() {
      const dialog = document.querySelector('.resizable-dialog');
      const handle = document.querySelector('.resize-handle-se');
      
      if (!dialog || !handle) return;
      
      let isResizing = false;
      let startX, startY, startWidth, startHeight;
      
      const startResize = (e) => {
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        startWidth = parseInt(document.defaultView.getComputedStyle(dialog).width, 10);
        startHeight = parseInt(document.defaultView.getComputedStyle(dialog).height, 10);
        
        document.addEventListener('mousemove', doResize);
        document.addEventListener('mouseup', stopResize);
        e.preventDefault();
      };
      
      const doResize = (e) => {
        if (!isResizing) return;
        
        const width = startWidth + e.clientX - startX;
        const height = startHeight + e.clientY - startY;
        
        if (width > 400) {
          dialog.style.width = `${width}px`;
        }
        
        if (height > 300) {
          dialog.style.height = `${height}px`;
        }
        
        // SVG aktualisieren, wenn wir im ER-Model-Modus sind
        if (this.metadataViewMode === 'ermodel') {
          const svgContainer = document.getElementById('svg-container');
          if (svgContainer) {
            svgContainer.style.height = `${height - 200}px`;
            
            // Pan-Zoom-Instanz aktualisieren, falls vorhanden
            if (window.svgHandlers && typeof window.svgHandlers.resize === 'function') {
              window.svgHandlers.resize();
            } else {
              const svgElement = svgContainer.querySelector('svg');
              if (svgElement && window.svgPanZoom && window.svgPanZoom(svgElement)) {
                window.svgPanZoom(svgElement).resize();
                window.svgPanZoom(svgElement).fit();
                window.svgPanZoom(svgElement).center();
              }
            }
          }
        }
      };
      
      const stopResize = () => {
        isResizing = false;
        document.removeEventListener('mousemove', doResize);
        document.removeEventListener('mouseup', stopResize);
      };
      
      handle.addEventListener('mousedown', startResize);
    },
    
    /**
     * Berechnete Styles für den SVG-Container
     */
    getSvgContainerStyle() {
      if (this.dialogFullscreen) {
        return {
          width: '100%',
          height: 'calc(100vh - 180px)',
          minHeight: '500px'
        };
      } else {
        return {
          width: '100%',
          height: '500px',
          minHeight: '500px'
        };
      }
    },
    
    /**
     * Test Cases aktualisieren - Aktualisiert für JSON
     */
    refreshTestCases() {
      console.log("Lade Testfälle vom Server...");
      
      axios.get('/get_test_cases')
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
            console.error('Fehler beim Laden der Test Cases:', response.data.message);
          }
        })
        .catch(error => {
          console.error('Error loading test cases:', error);
        });
    },
    
    /**
     * Logs vom Server laden
     */
    refreshLogs() {
      this.logsLoading = true;
      this.logsError = null;
      
      axios.get('/get_logs')
        .then(response => {
          if (response.data.log_content) {
            this.logContent = response.data.log_content;
          } else {
            this.logsError = 'No log content received';
          }
        })
        .catch(error => {
          console.error('Error loading logs:', error);
          if (error.response && error.response.data && error.response.data.error) {
            this.logsError = error.response.data.error;
          } else {
            this.logsError = 'Failed to load logs: ' + (error.message || 'Unknown error');
          }
        })
        .finally(() => {
          this.logsLoading = false;
        });
    },
    
    /**
     * Logs als Textdatei herunterladen
     */
    downloadLogs() {
      if (!this.logContent) return;
      
      // Remove HTML tags to get plain text
      const plainText = this.logContent
        .replace(/<pre>/g, '')
        .replace(/<\/pre>/g, '')
        .replace(/<span[^>]*>/g, '')
        .replace(/<\/span>/g, '')
        .replace(/<br>/g, '\n');
      
      // Create blob and initiate download
      const blob = new Blob([plainText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'execution_logs.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    
    /**
     * Testfälle generieren - Aktualisiert für JSON
     */
    generateTestCases() {
      if (this.generatingTestCases) return;
      
      this.generatingTestCases = true;
      this.testCasesError = '';
      
      // Debugging-Ausgabe
      console.log("Generiere Testfälle mit Anzahl:", this.numTestCases);
      
      axios.post('/generate_test_cases', {
        num_test_cases: this.numTestCases
      })
      .then(response => {
        console.log("Antwort vom Server:", response.data);
        if (response.data.status === 'success') {
          // Vollständige Testfalldaten ausgeben
          console.log("VOLLSTÄNDIGE TESTFALL-DATEN:");
          console.log(JSON.stringify(response.data.testCases_data, null, 2));
          
          // Verarbeite JSON-Daten anstatt HTML
          this.testCases_data = this.preprocessTestCaseData(response.data.testCases_data);
          
          // Erfolgsmeldung anzeigen
          this.$vuetify.snackbar = {
            text: response.data.message,
            color: 'success',
            timeout: 3000,
            show: true
          };
        } else {
          this.testCasesError = response.data.message;
        }
      })
      .catch(error => {
        console.error('Fehler beim Generieren der Testfälle:', error);
        if (error.response && error.response.data && error.response.data.message) {
          this.testCasesError = error.response.data.message;
        } else {
          this.testCasesError = 'Fehler beim Generieren der Testfälle: ' + (error.message || 'Unbekannter Fehler');
        }
      })
      .finally(() => {
        this.generatingTestCases = false;
      });
    },
    
    // Grundlegende Hilfsfunktion zum tiefgreifenden Aktualisieren verschachtelter Objekte
    forceReactivityUpdate() {
      // Der Trick ist, eine komplett neue Referenz zu erzeugen
      this.testCases_data = JSON.parse(JSON.stringify(this.testCases_data));
    },
    
    resetApplication() {
      console.log("App wird zurückgesetzt...");
      // Alle relevanten Daten zurücksetzen
      this.testCases_data = null;
      this.selectedDetailItem = null;
      this.showDetailDialog = false;
      this.answerChangeStatus = null;
      
      // Testfälle neu laden
      this.refreshTestCases();
      
      // Erfolgsmeldung
      this.$vuetify.snackbar = {
        text: 'Anwendung wurde zurückgesetzt',
        color: 'info',
        timeout: 3000,
        show: true
      };
    },
    
    // Explizite Funktion zum Neu-Laden der Testfälle
    forceReloadTestCases() {
      this.refreshTestCases();
      this.$vuetify.snackbar = {
        text: 'Testfälle wurden neu geladen und Scores aktualisiert',
        color: 'info',
        timeout: 3000,
        show: true
      };
    },
    
    // Neue Hilfsmethode zum Finden eines Items anhand von ItemOID und test_case_id
    findItemById(itemOID, testCaseId) {
      if (!this.testCases_data) return null;
      
      // Finde den Testfall
      const testCase = this.testCases_data.find(tc => tc.test_case_id === testCaseId);
      if (!testCase || !testCase.items) return null;
      
      // Finde das Item
      return testCase.items.find(item => item.ItemOID === itemOID);
    },
    
    /**
     * Anwendung beenden und Daten löschen
     */
    terminateAndCleanup() {
      // Bestätigungsdialog anzeigen
      if (!confirm('Möchten Sie die Anwendung wirklich beenden und alle Daten löschen? Diese Aktion kann nicht rückgängig gemacht werden.')) {
        return; // Abbrechen, wenn der Benutzer nicht bestätigt
      }
      
      // API-Aufruf zum Beenden und Löschen
      axios.post('/terminate_and_cleanup')
        .then(response => {
          if (response.data.status === 'success') {
            // Erfolgreich - Anwendung beenden
            window.close(); // Try to close the window
            alert('Anwendung wurde erfolgreich beendet.');
          } else {
            // Fehler - zeige Fehlermeldung
            alert('Fehler beim Beenden der Anwendung: ' + (response.data.message || 'Unbekannter Fehler'));
          }
        })
        .catch(error => {
          console.error('Fehler beim Beenden der Anwendung:', error);
          alert('Fehler beim Beenden der Anwendung: ' + (error.response?.data?.message || error.message || 'Unbekannter Fehler'));
        });
    },
    
    // Hilfsmethode für Snackbar-Nachrichten
    showSnackbar(message, type = 'info') {
      this.snackbar = {
        show: true,
        message: message,
        color: type === 'success' ? 'success' : type === 'error' ? 'error' : 'info'
      };
    },
    
    // Metadata Redefinition Methoden
    refreshMetadataDefinitions(type) {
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
          console.error("Fehler beim Laden der Methods:", error);
          this.methodsError = "Fehler beim Laden der Daten: " + (error.response?.data?.error || error.message);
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
          console.error("Fehler beim Laden der Conditions:", error);
          this.conditionsError = "Fehler beim Laden der Daten: " + (error.response?.data?.error || error.message);
          this.loadingConditionsData = false;
        });
      }
    },
    
    editMetadataItem(item, type) {
      this.selectedMetadataItem = JSON.parse(JSON.stringify(item)); // Deep copy
      this.editedFormalExpression = item.FormalExpression;
      this.editingMetadataType = type;
      this.showMetadataEditDialog = true;
    },
    
    cancelMetadataEdit() {
      this.showMetadataEditDialog = false;
      this.selectedMetadataItem = null;
      this.editedFormalExpression = "";
      this.editingMetadataType = "";
    },
    
    saveMetadataEdit() {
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
          this.showSnackbar("Erfolgreich aktualisiert", "success");
          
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
          console.error("Fehler beim Speichern der Änderungen:", error);
          this.showSnackbar("Fehler beim Speichern: " + (error.response?.data?.error || error.message), "error");
          this.savingMetadata = false;
        });
    },
    
    // Neue Methode für die Neuberechnung der Testfälle
    recalculateTestCases() {
      axios.post('/recalculate_test_cases')
        .then(response => {
          if (response.data.status === 'success') {
            this.recalculatedTestCases = this.preprocessTestCaseData(response.data.recalculated_test_cases);
            this.showRecalculatedTestCases = true;
            this.currentPage = 'test-cases'; // Wechsle zum Test-Cases Tab
            this.showSnackbar("Testfälle wurden neu berechnet", "success");
          } else {
            this.showSnackbar("Fehler bei der Neuberechnung: " + response.data.message, "error");
          }
        })
        .catch(error => {
          console.error("Fehler bei der Neuberechnung:", error);
          this.showSnackbar("Fehler bei der Neuberechnung: " + (error.response?.data?.message || error.message), "error");
        });
    },
    
    // Neue Methode: SVG-Inhalt direkt laden
    loadSvgContent() {
      this.loadingSvg = true;
      this.svgError = null;
      this.zoomLevel = 1; // Zoom-Level zurücksetzen
      
      // SVG vom Server laden
      fetch('/get_svg')
        .then(response => {
          if (!response.ok) {
            throw new Error('Fehler beim Laden des SVG: ' + response.statusText);
          }
          return response.text();
        })
        .then(svgContent => {
          // SVG-Inhalt direkt speichern
          this.svgContent = svgContent;
          
          // SVG-Element initialisieren nach DOM-Update
          this.$nextTick(() => {
            setTimeout(() => {
              const svgContainer = document.getElementById('er-model-svg-container');
              if (svgContainer) {
                const svgElement = svgContainer.querySelector('svg');
                if (svgElement) {
                  // SVG-Element anpassen für besseren Zugriff
                  svgElement.style.width = '100%';
                  svgElement.style.height = '100%';
                  
                  // SVG Pan-Zoom initialisieren
                  this.initializeSvgPanZoom(svgElement);
                  this.svgLoaded = true;
                } else {
                  console.error('SVG-Element nicht im Container gefunden');
                  this.svgError = 'SVG-Element nicht gefunden. Versuchen Sie es erneut.';
                }
              } else {
                console.error('SVG-Container mit ID "er-model-svg-container" nicht gefunden');
                this.svgError = 'SVG-Container nicht gefunden. Versuchen Sie es erneut.';
              }
            }, 300); // Etwas Verzögerung für DOM-Rendering
          });
        })
        .catch(error => {
          console.error('SVG Ladefehler:', error);
          this.svgError = error.message;
        })
        .finally(() => {
          this.loadingSvg = false;
        });
    },
    
    // Neue Methoden für die Zoom-Funktionalität
    zoomIn() {
      // SVG-Element und aktuelle Zoom-Ebene holen
      const svgContainer = document.getElementById('er-model-svg-container');
      if (!svgContainer) return;
      
      const svgElement = svgContainer.querySelector('svg');
      if (!svgElement) return;
      
      // SVG-Pan-Zoom-Instanz verwenden, falls verfügbar
      if (window.svgPanZoomInstance) {
        window.svgPanZoomInstance.zoomIn();
        return;
      }
      
      // Manuelle Zoom-Implementierung als Fallback
      this.zoomLevel = Math.min(this.zoomLevel + this.zoomStep, this.maxZoom);
      this.applyZoom(svgElement, this.zoomLevel);
    },

    zoomOut() {
      // SVG-Element und aktuelle Zoom-Ebene holen
      const svgContainer = document.getElementById('er-model-svg-container');
      if (!svgContainer) return;
      
      const svgElement = svgContainer.querySelector('svg');
      if (!svgElement) return;
      
      // SVG-Pan-Zoom-Instanz verwenden, falls verfügbar
      if (window.svgPanZoomInstance) {
        window.svgPanZoomInstance.zoomOut();
        return;
      }
      
      // Manuelle Zoom-Implementierung als Fallback
      this.zoomLevel = Math.max(this.zoomLevel - this.zoomStep, this.minZoom);
      this.applyZoom(svgElement, this.zoomLevel);
    },

    resetZoom() {
      // SVG-Element und aktuelle Zoom-Ebene holen
      const svgContainer = document.getElementById('er-model-svg-container');
      if (!svgContainer) return;
      
      const svgElement = svgContainer.querySelector('svg');
      if (!svgElement) return;
      
      // SVG-Pan-Zoom-Instanz verwenden, falls verfügbar
      if (window.svgPanZoomInstance) {
        window.svgPanZoomInstance.resetZoom();
        window.svgPanZoomInstance.center();
        return;
      }
      
      // Manuelle Zoom-Implementierung als Fallback
      this.zoomLevel = 1;
      this.applyZoom(svgElement, this.zoomLevel);
    },

    applyZoom(svgElement, zoomLevel) {
      if (!svgElement) return;
      
      // Aktuelle Transformationsmatrix auslesen
      let transform = svgElement.getAttribute('transform') || '';
      
      // Aktuellen scale-Wert extrahieren oder neu anlegen
      if (transform.includes('scale')) {
        transform = transform.replace(/scale\([^)]*\)/, `scale(${zoomLevel})`);
      } else {
        transform += ` scale(${zoomLevel})`;
      }
      
      // Transformationsmatrix anwenden
      svgElement.setAttribute('transform', transform.trim());
    },

    /**
     * Texteingabe speichern und changeAnswer-Methode aufrufen
     */
    saveTextAnswer() {
      if (!this.selectedDetailItem) return;
      
      // Leere Eingabe verhindern
      if (!this.textInputValue.trim()) {
        this.answerChangeStatus = {
          type: 'error',
          message: 'Bitte geben Sie einen Wert ein'
        };
        return;
      }
      
      // Rufe changeAnswer mit dem eingegebenen Text auf
      this.changeAnswer(this.selectedDetailItem, null, this.textInputValue);
    },

    // Neue Methoden für JSON-View
    
    /**
     * Lädt alle JSON-Metadaten vom Server
     */
    loadJsonMetadata() {
      this.loadingJsonMetadata = true;
      
      // Lade jede Datei einzeln
      const fileTypes = [
        'odm_info', 
        'study_events', 
        'forms', 
        'item_group_defs', 
        'item_defs', 
        'code_lists', 
        'condition_defs', 
        'method_defs', 
        'measurement_units'
      ];
      
      // Erstelle ein Array von Promises für alle Anfragen
      const promises = fileTypes.map(fileType => {
        return axios.get(`/get_json_metadata?type=${fileType}`)
          .then(response => {
            // Bestimme den richtigen Speicherort basierend auf fileType
            let targetProperty;
            switch(fileType) {
              case 'odm_info':
                targetProperty = 'odmInfo';
                break;
              case 'study_events':
                targetProperty = 'studyEvents';
                break;
              case 'forms':
                targetProperty = 'forms';
                break;
              case 'item_group_defs':
                targetProperty = 'itemGroupDefs';
                break;
              case 'item_defs':
                targetProperty = 'itemDefs';
                break;
              case 'code_lists':
                targetProperty = 'codeLists';
                break;
              case 'condition_defs':
                targetProperty = 'conditionDefs';
                break;
              case 'method_defs':
                targetProperty = 'methodDefs';
                break;
              case 'measurement_units':
                targetProperty = 'measurementUnits';
                break;
            }
            
            if (targetProperty) {
              this.jsonMetadata[targetProperty] = response.data;
            }
            
            return response.data;
          })
          .catch(error => {
            console.error(`Fehler beim Laden von ${fileType}:`, error);
            return null;
          });
      });
      
      // Komplette Metadaten-Datei laden
      promises.push(
        axios.get('/get_json_metadata?type=metadata_complete')
          .then(response => {
            this.jsonMetadata.complete = response.data;
            return response.data;
          })
          .catch(error => {
            console.error('Fehler beim Laden der vollständigen Metadaten:', error);
            return null;
          })
      );
      
      // Warte auf alle Anfragen und setze dann loadingJsonMetadata auf false
      Promise.all(promises)
        .finally(() => {
          this.loadingJsonMetadata = false;
        });
    },
    
    /**
     * JSON-Datei herunterladen
     */
    downloadJsonFile(fileType) {
      // Bestimme die URL basierend auf dem fileType
      const downloadUrl = `/download_json_metadata?type=${fileType}`;
      
      // Öffne die URL in einem neuen Tab/Fenster
      window.open(downloadUrl, '_blank');
    },

    // Neue Funktion zum Navigieren zu einem spezifischen Panel
    navigateToPanel(panelType, oid) {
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
  },
  
  // Watch für Änderungen am View-Modus
  watch: {
    testCasesTab(newValue) {
      // Wenn der Execution Logs Tab ausgewählt ist (Tab-Index 2 oder 1 falls kein recalculatedTestCases)
      if (newValue === 2 || (newValue === 1 && !this.recalculatedTestCases)) {
        this.refreshLogs();
      }
    },
    metadataMainTab(newVal) {
      // Wenn der JSON View Tab ausgewählt wird (Tab-Index 2)
      if (newVal === 2 && !this.jsonMetadata.odmInfo) {
        this.loadJsonMetadata();
      }
      
      // Wenn zum ER Model Tab gewechselt wird (Tab-Index 1) und kein SVG geladen ist
      if (newVal === 1 && !this.svgContent) {
        this.loadSvgContent();
      }
    }
  }
});

// Diese Funktion zum Testen in der Browser-Konsole ausführen
function testUpdate(testCaseIndex, itemIndex = 0) {
  const app = document.getElementById('app').__vue__;
  const testCase = app.testCases_data[testCaseIndex];
  if (!testCase) {
    console.error("Testfall nicht gefunden:", testCaseIndex);
    return;
  }
  
  console.log(`\n=== TEST UPDATE für Testfall ${testCase.test_case_id} (Index: ${testCaseIndex}) ===`);
  console.log("Testfall-Daten:", testCase);
  
  const item = testCase.items[itemIndex];
  if (!item) {
    console.error(`Item mit Index ${itemIndex} nicht gefunden im Testfall ${testCaseIndex}`);
    return;
  }
  
  if (!item.available_answers || item.available_answers.length === 0) {
    console.error("Keine verfügbaren Antworten für dieses Item");
    return;
  }
  
  // Suche nach einer nicht ausgewählten Antwort
  const currentSelectedAnswer = item.available_answers.find(a => a.selected);
  const availableUnselectedAnswers = item.available_answers.filter(a => !a.selected);
  
  if (availableUnselectedAnswers.length === 0) {
    console.error("Keine nicht ausgewählten Antworten gefunden");
    return;
  }
  
  const newAnswer = availableUnselectedAnswers[0];
  
  console.log(`Aktuelle Antwort: ${currentSelectedAnswer ? currentSelectedAnswer.decode : 'Keine'}`);
  console.log(`Ändere zu: ${newAnswer.decode} (${newAnswer.coded_value})`);
  
  // Füge explizit die test_case_id zum Item hinzu
  if (!item.test_case_id) {
    console.warn("Item hat keine test_case_id! Füge sie hinzu...");
    item.test_case_id = testCase.test_case_id;
  }
  
  // Direkter API-Aufruf als Test
  console.log("Sende direkte API-Anfrage...");
  const updateData = {
    testCaseId: testCase.test_case_id,
    itemOID: item.ItemOID,
    newAnswerCodedValue: newAnswer.coded_value,
    newAnswerText: newAnswer.decode
  };
  
  console.log("API-Anfrage-Daten:", updateData);
  
  // API-Direktruf statt über die Vue-Methode
  axios.post('/update_test_case_answer', updateData)
    .then(response => {
      console.log("API-Antwort:", response.data);
      if (response.data.status === 'success') {
        console.log("✅ Erfolgreich geändert!");
      } else {
        console.error("❌ Fehler:", response.data.message);
      }
    })
    .catch(error => {
      console.error("❌ API-Aufruf-Fehler:", error);
    });
}

// In der Browser-Konsole ausführen
function debugTestCases() {
  const app = document.getElementById('app').__vue__;
  
  // Alle Testfälle durchgehen
  app.testCases_data.forEach((testCase, index) => {
    console.log(`\n==== DEBUG TESTCASE ${testCase.test_case_id} (Index: ${index}) ====`);
    
    // Prüfen, ob die erforderlichen Daten vorhanden sind
    console.log(`Items vorhanden: ${Array.isArray(testCase.items)}`);
    console.log(`Anzahl Items: ${testCase.items ? testCase.items.length : 0}`);
    
    // Erstes Item im Detail
    if (testCase.items && testCase.items.length > 0) {
      const firstItem = testCase.items[0];
      console.log("Erstes Item:", {
        ItemOID: firstItem.ItemOID,
        test_case_id: firstItem.test_case_id || 'FEHLT!', // Sollte explizit hinzugefügt worden sein
        QuestionText: firstItem.QuestionText?.substr(0, 30) + '...',
        available_answers: firstItem.available_answers ? 
                          `${firstItem.available_answers.length} Antworten verfügbar` : 
                          'Keine Antworten verfügbar'
      });
      
      // Manuellen Test für dieses Item vorbereiten
      console.log(`\nTest-Anweisung für Konsole:`);
      console.log(`testUpdate(${index}, 0); // Ändert Antwort von Item ${firstItem.ItemOID}`);
    }
  });
}