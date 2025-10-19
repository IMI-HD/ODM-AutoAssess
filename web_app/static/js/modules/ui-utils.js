/**
 * ODM-AutoAssess - UI-Hilfsfunktionen
 * Enthält Theme-Verwaltung, Dialog-Steuerung und allgemeine UI-Funktionen
 */

/**
 * Theme auf das HTML-Element anwenden
 */
export function applyTheme() {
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
}

/**
 * Umschalten zwischen Dark- und Light-Mode
 */
export function toggleTheme() {
  this.darkMode = !this.darkMode;
  this.applyTheme();
}

/**
 * Dialog auf Vollbild umschalten
 */
export function toggleDialogFullscreen() {
  this.dialogFullscreen = !this.dialogFullscreen;
  this.$nextTick(() => {
    // SVG neu laden, wenn wir im ER-Model-Modus sind
    if (this.metadataViewMode === 'ermodel') {
      this.loadSvg();
    }
  });
}

/**
 * Resizable-Modus umschalten
 */
export function toggleDialogResize() {
  this.dialogResizable = !this.dialogResizable;
  
  if (this.dialogResizable && !this.dialogFullscreen) {
    this.$nextTick(() => {
      this.initResizable();
    });
  }
}

/**
 * Resizable-Funktion initialisieren
 */
export function initResizable() {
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
}

/**
 * Hilfsmethode für Snackbar-Nachrichten
 */
export function showSnackbar(message, type = 'info') {
  this.snackbar = {
    show: true,
    message: message,
    color: type === 'success' ? 'success' : type === 'error' ? 'error' : 'info',
    timeout: 3000 // Automatisch nach 3 Sekunden schließen
  };
}

/**
 * Start a new project - clears current project data and allows user to begin fresh
 */
export async function startNewProject() {
  // Show beautiful confirmation dialog
  const confirmed = await this.showConfirmDialog({
    title: 'Start a New Project',
    message: 'Are you sure you want to start a new project? This will clear all current data including uploaded files, metadata, and test cases. You will be able to upload a new ODM file and start fresh.',
    icon: 'mdi-file-plus-outline',
    iconColor: 'primary',
    confirmText: 'Start a New Project',
    confirmColor: 'primary'
  });
  
  if (!confirmed) return; // Cancel if user doesn't confirm
  
  try {
    // API call to reset session (same as existing reset functionality)
    const response = await axios.post('/reset_session');
    
    if (response.data.status === 'success') {
      // Clear all application state
      this.odmInfo = {};
      this.stats = {};
      this.metadata_html = '';
      this.testCases_data = [];
      this.recalculatedTestCases = [];
      this.logContent = '';
      this.testCasesTab = 0;
      this.selectedFile = null;
      this.fileName = '';
      this.uploadSuccess = false;
      this.uploadError = '';
      this.uploadProgress = 0;
      this.isUploading = false;
      
      // Reset test case generation state
      this.generatingTestCases = false;
      this.testRunning = false;
      this.generatingReport = false;
      // Keep current numTestCases value from input field
      
      // Reset metadata state
      this.jsonMetadata = {};
      this.htmlContent1 = '';
      this.htmlContent2 = '';
      this.tableConditionDefsHtml = '';
      this.tableMethodDefsHtml = '';
      
      // Clear local and session storage
      localStorage.clear();
      sessionStorage.clear();
      
      // Switch to home page
      this.currentPage = 'home';
      
      // Show success message
      this.showSnackbar('New project started! You can now upload a new ODM file.', 'success');
    } else {
      // Error - show error message
      this.showSnackbar('Error starting new project: ' + (response.data.message || 'Unknown error'), 'error');
    }
  } catch (error) {
    console.error('Error starting new project:', error);
    this.showSnackbar('Error starting new project: ' + (error.response?.data?.message || error.message || 'Unknown error'), 'error');
  }
}

/**
 * Anwendung zurücksetzen
 */
export function resetApplication() {
  console.log("Application is being reset...");
  // Alle relevanten Daten zurücksetzen
  this.testCases_data = null;
  this.selectedDetailItem = null;
  this.showDetailDialog = false;
  this.answerChangeStatus = null;
  
  // Testfälle neu laden
  this.refreshTestCases();
  
  // Erfolgsmeldung
  this.$vuetify.snackbar = {
    text: 'Application has been reset',
    color: 'info',
    timeout: 3000,
    show: true
  };
}

/**
 * Toggle sidebar between full and mini mode
 */
export function toggleSidebar() {
  this.sidebarMini = !this.sidebarMini;
}

/**
 * Hide sidebar completely
 */
export function hideSidebar() {
  this.sidebarVisible = false;
}

/**
 * Show sidebar
 */
export function showSidebar() {
  this.sidebarVisible = true;
}
