/**
 * ODM-AutoAssess - Datei-Upload-Funktionalität
 * Verwaltung aller Funktionen für Datei-Upload und Drag-and-Drop
 */

/**
 * Initialisierung für Drag-and-Drop-Funktionalität
 */
export function initDragAndDrop() {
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
}

/**
 * Datei über den Browse-Button auswählen
 */
export function browseFiles() {
  this.$refs.fileInput.click();
}

/**
 * Event-Handler für die Änderung des versteckten Datei-Inputs
 */
export function onFileChange(event) {
  if (event.target.files.length > 0) {
    this.handleFileSelection(event.target.files[0]);
  }
}

/**
 * Behandelt die Auswahl einer Datei (von Drag & Drop oder Browse)
 */
export function handleFileSelection(file) {
  // Prüfen, ob es sich um eine XML-Datei handelt
  if (file.type !== 'text/xml' && !file.name.toLowerCase().endsWith('.xml')) {
    this.uploadError = 'Please upload only XML files';
    return;
  }
  
  // Datei für späteren Upload speichern
  this.selectedFile = file;
  this.fileName = file.name;
  
  // Upload-Status zurücksetzen
  this.uploadSuccess = false;
  this.uploadError = '';
  this.uploadProgress = 0;
}

/**
 * Ausgewählte Datei entfernen
 */
export function removeSelectedFile() {
  this.selectedFile = null;
  this.fileName = '';
  this.uploadSuccess = false;
  this.uploadError = '';
  this.uploadProgress = 0;
}

/**
 * Gewählte Datei zum Server hochladen
 */
export async function uploadFile() {
  if (!this.selectedFile) {
    this.uploadError = 'Please select a file first';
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
      
      // Update ODM information
      this.odmInfo = response.data.odm_info || {};
      this.stats = response.data.stats || {};
      this.metadata_html = response.data.metadata_html || '';
      
      // Clear previous test cases and logs
      this.testCases_data = [];
      this.recalculatedTestCases = [];
      this.logContent = '';
      this.testCasesTab = 0;
      
      // Reset test case generation state
      this.generatingTestCases = false;
      this.testRunning = false;
      this.generatingReport = false;
      
      // Switch to home page to show the updated information
      this.currentPage = 'home';
      
      // Update metadata definitions
      await this.refreshMetadataDefinitions('methods');
      await this.refreshMetadataDefinitions('conditions');
      
      // Show success message
      this.showSnackbar('File successfully uploaded and metadata updated', 'success');
    }
  } catch (error) {
    console.error('Upload error:', error);
    
    // WICHTIG: Upload-Status zurücksetzen
    this.isUploading = false;
    this.uploadProgress = 0;
    
    if (error.response && error.response.data && error.response.data.message) {
      this.uploadError = error.response.data.message;
    } else {
      this.uploadError = 'Error uploading file: ' + (error.message || 'Network error');
    }
  }
}

/**
 * Upload-Vorgang abbrechen
 */
export function cancelUpload() {
  this.removeSelectedFile();
}
