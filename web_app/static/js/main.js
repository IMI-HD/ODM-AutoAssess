/**
 * ODM-AutoAssess - Vue.js Hauptanwendung
 */

// Module importieren
import state from './store/state.js';
import * as uiUtils from './modules/ui-utils.js';
import * as fileUpload from './modules/file-upload.js';
import * as svgHandler from './modules/svg-handler.js';
import * as testCases from './modules/test-cases.js';
import * as logsHandler from './modules/logs-handler.js';
import * as jsonHandler from './modules/json-handler.js';
import * as testExecution from './modules/test-execution.js';

// Komponenten importieren
import StartPage from './components/pages/StartPage.js';
import HomePage from './components/pages/HomePage.js';
import TestCasesPage from './components/pages/TestCasesPage.js';
import MetadataPage from './components/pages/MetadataPage.js';
import DocumentationPage from './components/pages/DocumentationPage.js';
import AboutPage from './components/pages/AboutPage.js';

// Auth Komponenten
import AuthPage from './components/auth/AuthPage.js';
import AddProjectPage from './components/pages/AddProjectPage.js';

// Shared Komponenten für globale Dialoge
import MetadataDialog from './components/shared/MetadataDialog.js';
import ItemDetailsDialog from './components/shared/ItemDetailsDialog.js';
import MetadataEditDialog from './components/shared/MetadataEditDialog.js';
import ConfirmDialog from './components/shared/ConfirmDialog.js';
import FormulaBuilder from './components/shared/FormulaBuilder.js';

// Neue Vue-Instanz erstellen
new Vue({
  // Element, an das die Vue-Instanz angehängt wird
  el: '#app',
  
  // Vuetify-Konfiguration
  vuetify: new Vuetify({
    theme: {
      dark: false, // Standard: Light-Mode aktiviert
      themes: {
        light: {
          primary: '#4f46e5',
          secondary: '#7c3aed',
          accent: '#ec4899',
          error: '#dc2626',
          warning: '#fbbf24',
          info: '#06d6a0',
          success: '#059669'
        },
        dark: {
          primary: '#6366f1',
          secondary: '#8b5cf6',
          accent: '#f472b6',
          error: '#dc2626',
          warning: '#fbbf24',
          info: '#06d6a0',
          success: '#059669'
        }
      }
    }
  }),
  
  // Komponenten registrieren
  components: {
    StartPage,
    HomePage,
    TestCasesPage,
    MetadataPage,
    DocumentationPage,
    AboutPage,
    AuthPage,
    AddProjectPage,
    MetadataDialog,
    ItemDetailsDialog,
    MetadataEditDialog,
    ConfirmDialog,
    FormulaBuilder
  },
  
  // Anwendungsdaten aus dem zentralen State
  data: {
    ...state,
    
    // Dialog-States - EINFACH UND KLAR
    showDetailDialog: false,
    selectedDetailItem: null,
    textInputValue: '',
    answerChangeStatus: null,
    
    // Confirm Dialog States
    confirmDialog: {
      show: false,
      title: '',
      message: '',
      confirmText: 'Confirm',
      confirmColor: 'primary',
      icon: 'mdi-alert-circle',
      iconColor: 'warning',
      action: null
    },

    // Timestamp update interval
    timestampUpdateInterval: null
  },
  
  // Computed Properties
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
    // Computed property für Testfälle
    hasTestCases() {
      return this.testCases_data && this.testCases_data.length > 0;
    },
    
    // Computed property to check if ODM data exists
    hasData() {
      return (this.odmInfo && Object.keys(this.odmInfo).length > 0) || (this.currentProject && Object.keys(this.currentProject).length > 0);
    },
    
    // Computed property to show/hide sidebar
    showSidebar() {
      // Always show sidebar for authenticated users (except on auth pages)
      if (this.isAuthenticated && !this.currentPage.startsWith('auth-')) {
        return true;
      }
      // Hide sidebar on start page, show on all other pages
      return this.currentPageComponent !== 'StartPage';
    },
    
    // Computed properties für dynamische Komponenten
    currentPageComponent() {
      // Handle auth pages first
      if (this.currentPage.startsWith('auth-')) {
        return 'AuthPage';
      }
      
      // If no data exists and user is on home page AND user is not authenticated, show StartPage
      if (!this.hasData && this.currentPage === 'home' && !this.isAuthenticated) {
        return 'StartPage';
      }
      
      const pageMap = {
        'start': 'StartPage',
        'home': 'HomePage',
        'test-cases': 'TestCasesPage',
        'metadata': 'MetadataPage',
        'documentation': 'DocumentationPage',
        'about': 'AboutPage',
        'add-project': 'AddProjectPage'
      };
      return pageMap[this.currentPage] || 'HomePage';
    },
    
    currentPageProps() {
      // Basis-Props, die alle Komponenten bekommen
      const baseProps = {
        darkMode: this.darkMode,
        odmInfo: this.odmInfo,
        stats: this.stats,
        isAuthenticated: this.isAuthenticated,
        currentUser: this.currentUser,
        userProjects: this.userProjects
      };
      
      // Specific props depending on page
      switch(this.currentPage) {
        case 'start':
          return {
            ...baseProps,
            isUploading: this.isUploading,
            uploadProgress: this.uploadProgress,
            uploadError: this.uploadError,
            uploadSuccess: this.uploadSuccess
          };
        case 'home':
          return {
            ...baseProps,
            currentProject: this.currentProject,
            isUploading: this.isUploading,
            uploadProgress: this.uploadProgress,
            uploadError: this.uploadError,
            uploadSuccess: this.uploadSuccess,
            isLoadingProject: this.isLoadingProject
          };
        case 'test-cases':
          return {
            ...baseProps,
            currentProject: this.currentProject,
            numTestCases: this.numTestCases,
            useAi: this.useAi,
            generatingTestCases: this.generatingTestCases,
            testRunning: this.testRunning,
            generatingReport: this.generatingReport,
            testButtonDisabled: this.testButtonDisabled,
            allureButtonDisabled: this.allureButtonDisabled,
            testCasesError: this.testCasesError,
            hasTestCases: this.hasTestCases,
            recalculatedTestCases: this.recalculatedTestCases,
            testCasesTab: this.testCasesTab,
            testCasesData: this.testCases_data,
            logContent: this.logContent,
            logsLoading: this.logsLoading,
            logsError: this.logsError,
            generationMethod: this.generationMethod,
            recalculatingTestCases: this.recalculatingTestCases
          };
        case 'metadata':
          return {
            ...baseProps,
            currentProject: this.currentProject,
            metadataMainTab: this.metadataMainTab,
            metadataRedefTab: this.metadataRedefTab,
            svgContent: this.svgContent,
            loadingSvg: this.loadingSvg,
            svgError: this.svgError,
            svgLoaded: this.svgLoaded,
            jsonMetadata: this.jsonMetadata,
            loadingJsonMetadata: this.loadingJsonMetadata,
            selectedLanguage: this.selectedLanguage,
            changingLanguage: this.changingLanguage,
            methodsData: this.methodsData,
            loadingMethodsData: this.loadingMethodsData,
            methodsError: this.methodsError,
            conditionsData: this.conditionsData,
            loadingConditionsData: this.loadingConditionsData,
            conditionsError: this.conditionsError
          };
        case 'documentation':
          return {
            ...baseProps,
            currentProject: this.currentProject,
            odmInfo: this.odmInfo,
            selectedLanguage: this.selectedLanguage
          };
        case 'add-project':
          return {
            ...baseProps
          };
        default:
          // Handle auth pages
          if (this.currentPage.startsWith('auth-')) {
            const authPage = this.currentPage.replace('auth-', '');
            return {
              ...baseProps,
              initialPage: authPage,
              user: this.currentUser,
              projects: this.userProjects
            };
          }
          return baseProps;
      }
    },
    
    // Filtered projects for search functionality
    filteredProjects() {
      if (!this.userProjects) return [];
      
      if (!this.projectSearchQuery || this.projectSearchQuery.trim() === '') {
        return this.userProjects;
      }
      
      const searchTerm = this.projectSearchQuery.toLowerCase().trim();
      return this.userProjects.filter(project => {
        const projectName = (project.project_name || '').toLowerCase();
        const odmFilename = (project.odm_filename || '').toLowerCase();
        return projectName.includes(searchTerm) || odmFilename.includes(searchTerm);
      });
    },
    
    // Projects to display based on available space
    displayedProjects() {
      return this.filteredProjects.slice(0, this.maxVisibleProjects);
    },

    // Check if test cases exist
    hasTestCases() {
      return this.testCases_data && this.testCases_data.length > 0;
    }
  },
  
  // Methoden aus den Modulen mischen + eigene Implementierungen
  methods: {
    ...uiUtils,
    ...fileUpload,
    ...svgHandler,
    ...testCases,
    ...logsHandler,
    ...jsonHandler,
    ...testExecution,
    
    // Application refresh functionality after successful upload
    refreshApplication() {
      console.log('🔄 Refreshing application after successful upload...');
      
      // Use Vue's nextTick to ensure DOM updates
      this.$nextTick(() => {
        // Clear cached UI data that should be refreshed
        this.svgContent = '';
        this.svgLoaded = false;
        this.loadingSvg = false;
        this.svgError = '';
        
        // Reset JSON metadata cache
        this.jsonMetadata = {};
        this.loadingJsonMetadata = false;
        
        // Reset UI tabs to default state
        this.metadataMainTab = 0;
        this.metadataRedefTab = 0;
        
        // Clear previous test cases and reset test case states
        this.testCases_data = [];
        this.recalculatedTestCases = null;
        this.logContent = '';
        this.testCasesTab = 0;
        this.testCasesError = '';
        
        // Reset test case generation states
        this.numTestCases = 1;
        this.useAi = true;
        this.generatingTestCases = false;
        this.testRunning = false;
        this.generatingReport = false;
        this.testButtonDisabled = false;
        this.allureButtonDisabled = true;
        this.generationMethod = 'rule-based';
        
        // Close any open dialogs
        this.showMetadataDialog = false;
        this.showDetailDialog = false;
        this.showMetadataEditDialog = false;
        this.selectedDetailItem = null;
        this.selectedMetadataItem = null;
        
        // Force re-render of reactive components
        this.$forceUpdate();
        
        // Navigate to home page if not already there
        if (this.currentPage !== 'home') {
          this.currentPage = 'home';
        }
        
        // Show success message
        this.showSnackbar('File uploaded successfully! Application refreshed.', 'success');
        
        console.log('✅ Application refresh completed');
      });
    },
    
    // Full page refresh option (for complete reset)
    refreshPage() {
      console.log('🔄 Performing full page refresh...');
      // This will completely reload the page and reset all state
      window.location.reload();
    },

    // Smooth application refresh for project loading (alternative to page reload)
    refreshApplicationForProjectLoad() {
      console.log('🔄 Refreshing application for project load (smooth refresh)...');

      // Use Vue's nextTick to ensure DOM updates
      this.$nextTick(() => {
        // Clear project cache (SVG, JSON, methods, conditions, logs)
        this.clearProjectCache();

        // Reset UI tabs to default state
        this.metadataMainTab = 0;
        this.metadataRedefTab = 0;
        this.testCasesTab = 0;

        // Clear previous test cases and reset test case states
        this.testCases_data = [];
        this.recalculatedTestCases = null;
        this.testCasesError = '';

        // Reset test case generation states
        this.numTestCases = 1;
        this.generatingTestCases = false;
        this.testRunning = false;
        this.generatingReport = false;
        this.testButtonDisabled = false;
        this.allureButtonDisabled = true;
        this.generationMethod = 'rule-based';

        // Clear upload states (since we're loading existing data)
        this.selectedFile = null;
        this.fileName = '';
        this.isUploading = false;
        this.uploadProgress = 0;
        this.uploadSuccess = false;
        this.uploadError = '';

        // Close any open dialogs
        this.showMetadataDialog = false;
        this.showDetailDialog = false;
        this.showMetadataEditDialog = false;
        this.selectedDetailItem = null;
        this.selectedMetadataItem = null;

        // Reset confirm dialog state
        this.confirmDialog.show = false;
        this.confirmDialog.title = '';
        this.confirmDialog.message = '';
        this.confirmDialog.confirmText = 'Confirm';
        this.confirmDialog.confirmColor = 'primary';
        this.confirmDialog.icon = 'mdi-alert-circle';
        this.confirmDialog.iconColor = 'warning';
        this.confirmDialog.action = null;

        // Force re-render of reactive components
        this.$forceUpdate();

        console.log('✅ Application refreshed smoothly for project load');
      });
    },
    
    // EINZIGE DIALOG-IMPLEMENTIERUNG
    showItemDetails(item) {
      console.log('🔵 SHOW ITEM DETAILS:', item.ItemOID);
      
      // ZERSTÖRE den alten Dialog komplett
      this.showDetailDialog = false;
      this.selectedDetailItem = null;
      
      // Warte kurz und erstelle einen NEUEN Dialog
      setTimeout(() => {
        this.selectedDetailItem = JSON.parse(JSON.stringify(item));
        this.textInputValue = this.selectedDetailItem['Answers-Text'] || "";
        this.answerChangeStatus = null;
        this.showDetailDialog = true;
        console.log('🟢 New dialogue created');
      }, 100);
    },
    
    closeDetailDialog() {
      console.log('🔴 CLOSE DETAIL DIALOG');
      
      // ZERSTÖRE den Dialog komplett
      this.showDetailDialog = false;
      
      setTimeout(() => {
        this.selectedDetailItem = null;
        this.answerChangeStatus = null;
        this.textInputValue = "";
        console.log('🟢 Dialog completely destroyed');
      }, 100);
    },
    
    // ===== METADATA HANDLER METHODEN (direkt implementiert) =====
    
    /**
     * Metadaten-Definitionen vom Server aktualisieren
     */
    refreshMetadataDefinitions(type) {
      console.log('Refreshing metadata definitions for:', type);
      
      if (type === 'methods') {
        this.loadingMethodsData = true;
        this.methodsError = null;
        
        axios.get('/get_metadata_definitions', {
          params: { 
            type: 'methods',
            project_id: this.currentProject ? this.currentProject.id : null
          }
        })
        .then(response => {
          console.log('Methods data loaded:', response.data);
          this.methodsData = response.data.definitions || [];
          this.loadingMethodsData = false;
        })
        .catch(error => {
          console.error("Error loading methods:", error);
          this.methodsError = "Error loading data: " + (error.response?.data?.error || error.message);
          this.loadingMethodsData = false;
          this.methodsData = [];
        });
      } else if (type === 'conditions') {
        this.loadingConditionsData = true;
        this.conditionsError = null;
        
        axios.get('/get_metadata_definitions', {
          params: { 
            type: 'conditions',
            project_id: this.currentProject ? this.currentProject.id : null
          }
        })
        .then(response => {
          console.log('Conditions data loaded:', response.data);
          this.conditionsData = response.data.definitions || [];
          this.loadingConditionsData = false;
        })
        .catch(error => {
          console.error("Error loading conditions:", error);
          this.conditionsError = "Error loading data: " + (error.response?.data?.error || error.message);
          this.loadingConditionsData = false;
          this.conditionsData = [];
        });
      }
    },

    /**
     * Öffnet den Dialog zum Bearbeiten von Metadaten-Items
     */
    editMetadataItem(item, type) {
      console.log('Opening edit dialog for:', item, 'Type:', type);
      
      if (!item || !item.OID) {
        console.error('Invalid item for editing:', item);
        this.showSnackbar('Error: Invalid item for editing');
        return;
      }
      
      this.selectedMetadataItem = JSON.parse(JSON.stringify(item)); // Deep copy
      this.editedFormalExpression = item.FormalExpression || '';
      this.editingMetadataType = type;
      
      // Lade JSON-Metadaten, falls noch nicht geladen
      if (!this.jsonMetadata.itemDefs) {
        console.log('Loading JSON metadata for edit dialog...');
        this.loadJsonMetadata().then(() => {
          this.showMetadataEditDialog = true;
          console.log('Edit dialog opened with loaded items:', this.jsonMetadata.itemDefs?.length || 0);
        });
      } else {
        this.showMetadataEditDialog = true;
        console.log('Edit dialog opened with existing items:', this.jsonMetadata.itemDefs?.length || 0);
      }
      
      console.log('Edit dialog state:', {
        selectedItem: this.selectedMetadataItem,
        expression: this.editedFormalExpression,
        type: this.editingMetadataType,
        dialogOpen: this.showMetadataEditDialog,
        availableItems: this.jsonMetadata.itemDefs || []
      });
    },

    /**
     * Bricht die Bearbeitung der Metadaten ab
     */
    cancelMetadataEdit() {
      console.log('Cancelling metadata edit');
      this.showMetadataEditDialog = false;
      this.selectedMetadataItem = null;
      this.editedFormalExpression = "";
      this.editingMetadataType = "";
    },

    /**
     * Speichert die bearbeiteten Metadaten
     */
    async saveMetadataEdit() {
      const confirmed = await this.showConfirmDialog({
        title: 'Save Changes',
        message: 'Are you sure you want to save these changes? This will update the metadata definition.',
        icon: 'mdi-content-save',
        iconColor: 'success',
        confirmText: 'Save Changes',
        confirmColor: 'success'
      });
      
      if (!confirmed) return;
      
      console.log('Saving metadata edit');
      
      if (!this.editedFormalExpression || !this.editedFormalExpression.trim()) {
        this.showSnackbar('Formal Expression must not be empty');
        return;
      }
      
      if (!this.selectedMetadataItem || !this.selectedMetadataItem.OID) {
        this.showSnackbar('Error: No item to save selected');
        return;
      }
      
      this.savingMetadata = true;
      
      // Erstelle ein Update-Objekt
      const updateData = {
        type: this.editingMetadataType,
        oid: this.selectedMetadataItem.OID,
        formalExpression: this.editedFormalExpression.trim()
      };
      
      console.log('Sending update request:', updateData);
      
      axios.post('/update_metadata_definition', updateData)
        .then(response => {
          console.log('Update response:', response.data);
          
          if (response.data.success) {
            this.showSnackbar("Successfully updated", "success");
            
            // Aktualisiere die lokalen Daten
            if (this.editingMetadataType === 'methods') {
              const index = this.methodsData.findIndex(m => m.OID === this.selectedMetadataItem.OID);
              if (index !== -1) {
                this.methodsData[index].FormalExpression = this.editedFormalExpression.trim();
              }
            } else if (this.editingMetadataType === 'conditions') {
              const index = this.conditionsData.findIndex(c => c.OID === this.selectedMetadataItem.OID);
              if (index !== -1) {
                this.conditionsData[index].FormalExpression = this.editedFormalExpression.trim();
              }
            }
            
            // Testfälle neu berechnen, falls vorhanden
            if (this.hasTestCases) {
              this.recalculateTestCases();
            } else {
              this.showSnackbar("Metadata updated. Note: No test cases exist yet. Generate test cases first to see recalculated values.", "info");
            }
            
            this.savingMetadata = false;
            this.showMetadataEditDialog = false;
            this.selectedMetadataItem = null;
            this.editedFormalExpression = "";
            this.editingMetadataType = "";
          } else {
            this.showSnackbar("Error saving: " + (response.data.error || 'Unknown error'));
            this.savingMetadata = false;
          }
        })
        .catch(error => {
          console.error("Error saving changes:", error);
          this.showSnackbar("Error saving: " + (error.response?.data?.error || error.message));
          this.savingMetadata = false;
        });
    },

    /**
     * Berechnet alle Testfälle neu nach Änderungen an Metadaten
     */
    async recalculateTestCases() {
      const confirmed = await this.showConfirmDialog({
        title: 'Recalculate Test Cases',
        message: 'Are you sure you want to recalculate all test cases? This will update all calculated values based on the current method and condition definitions.',
        icon: 'mdi-calculator',
        iconColor: 'info',
        confirmText: 'Recalculate'
      });
      
      if (!confirmed) return;
      
      console.log('Recalculating test cases...');
      this.recalculatingTestCases = true;
      
      axios.post('/recalculate_test_cases')
        .then(response => {
          if (response.data.status === 'success') {
            this.recalculatedTestCases = response.data.recalculated_test_cases;
            this.showRecalculatedTestCases = true;
            this.currentPage = 'test-cases'; // Wechsle zum Test-Cases Tab
            this.showSnackbar('Test cases successfully recalculated', 'success');
          } else if (response.data.status === 'no_test_cases') {
            // Show dialog to generate test cases first
            this.showConfirmDialog({
              title: 'No Test Cases Found',
              message: response.data.message + ' Would you like to generate test cases now?',
              icon: 'mdi-file-document-plus',
              iconColor: 'warning',
              confirmText: 'Generate Test Cases',
              confirmColor: 'primary',
              action: () => {
                this.currentPage = 'test-cases';
                // Optionally trigger generate dialog
                this.showSnackbar('Please go to the Test Cases page and generate test cases first.', 'info');
              }
            });
          } else {
            console.error('Error recalculating test cases:', response.data.message);
            this.showSnackbar('Error recalculating test cases: ' + response.data.message, 'error');
          }
        })
        .catch(error => {
          console.error('Error recalculating test cases:', error);
          this.showSnackbar('Error recalculating test cases: ' + (error.message || 'Unknown error'), 'error');
        })
        .finally(() => {
          this.recalculatingTestCases = false;
        });
    },
    
    // ===== FILE UPLOAD HANDLERS =====
    
    handleFileSelected(file) {
      this.selectedFile = file;
      this.fileName = file.name;
      // Clear previous errors
      this.uploadError = '';
      this.uploadSuccess = false;
    },
    
    handleFileRemoved() {
      this.selectedFile = null;
      this.fileName = '';
      this.uploadError = '';
      this.uploadSuccess = false;
    },
    
    handleUploadError(error) {
      this.uploadError = error;
      this.uploadSuccess = false;
    },
    
    handleOdmDataUpdate(data) {
      console.log('Updating ODM data after upload:', data);
      
      // Update ODM information
      this.odmInfo = data.odm_info || {};
      this.stats = data.stats || {};
      this.metadata_html = data.metadata_html || '';
      
      // Clear previous test cases and logs
      this.testCases_data = [];
      this.recalculatedTestCases = [];
      this.logContent = '';
      this.testCasesTab = 0;
      
      // Reset test case generation state
      this.generatingTestCases = false;
      this.testRunning = false;
      this.generatingReport = false;
      
      // Update metadata definitions
      this.refreshMetadataDefinitions('methods');
      this.refreshMetadataDefinitions('conditions');
      
      // Clear upload state
      this.selectedFile = null;
      this.fileName = '';
      this.uploadError = '';
      this.uploadSuccess = true;
      this.isUploading = false;
      
      // If we were on the start page, navigate to home page and show sidebar
      if (this.currentPage === 'home' && !this.hasData) {
        this.$nextTick(() => {
          // Show sidebar when data is loaded
          this.sidebarVisible = true;
          // Force component update to show HomePage instead of StartPage
          this.$forceUpdate();
        });
      }
      
      // Refresh the application to ensure all components are updated
      this.refreshApplication();
      
      console.log('ODM data updated successfully');
    },
    
    // ===== DIALOG HANDLERS =====
    
    showMetadataStructureDialog() {
      console.log('Open Metadata Structure Dialog');
      
      // Setze die Dialog-Eigenschaften korrekt
      this.showMetadataDialog = true;
      this.metadataViewMode = 'ermodel'; // Standardmäßig ER-Model anzeigen
      
      // Lade SVG-Inhalt immer neu, um sicherzustellen, dass er aktuell ist
      this.$nextTick(() => {
        this.loadSvgContent();
      });
    },
    
    // ===== UTILITY METHODS =====
    
    showSnackbar(message, type = 'info') {
      // Verwende die Vuetify Snackbar mit automatischem Timeout
      this.snackbar = {
        show: true,
        message: message,
        color: type === 'success' ? 'success' : type === 'error' ? 'error' : 'info',
        timeout: 3000 // Automatisch nach 3 Sekunden schließen
      };
    },

    // ===== AUTH METHODS =====
    
    // Navigation methods for auth pages
    goToLogin() {
      this.currentPage = 'auth-login';
    },
    
    goToRegister() {
      this.currentPage = 'auth-register';
    },
    
    goToProfile() {
      this.currentPage = 'auth-profile';
    },
    
    goToForgotPassword() {
      this.currentPage = 'auth-forgot-password';
    },
    
    // Handle auth page navigation from AuthPage component
    handleAuthPageNavigation(page) {
      this.currentPage = `auth-${page}`;
    },

    // Handle refresh projects request from AuthPage component
    handleRefreshProjects() {
      console.log('🔄 Refreshing projects list from profile page...');
      this.fetchUserProjects();
    },
    
    // Clear previous user session data
    clearPreviousSessionData() {
      console.log('🧹 Clearing previous user session data...');
      
      // Clear ODM data
      this.odmInfo = {
        description: '',
        fileOID: '',
        creationDateTime: '',
        odmVersion: '',
        metaDataVersionOID: '',
        studyName: '',
        protocolName: ''
      };
      
      // Clear statistics
      this.stats = {
        forms: null,
        itemGroups: null,
        items: null,
        languages: null,
        codeLists: null,
        codeListItems: null,
        conditions: null,
        methods: null
      };
      
      // Clear HTML content
      this.metadata_html = '';
      this.testCases_html = '';
      this.table_condition_defs_html = '';
      this.table_method_defs_html = '';
      
      // Clear test cases data
      this.testCases_data = null;
      
      // Clear file upload states
      this.selectedFile = null;
      this.fileName = '';
      this.isUploading = false;
      this.uploadProgress = 0;
      this.uploadSuccess = false;
      this.uploadError = '';
      
      // Clear search query
      this.projectSearchQuery = '';
      
      // Clear current project
      this.currentProject = null;
      
      console.log('✅ Previous session data cleared');
    },
    
    // Handle successful login
    async handleLoginSuccess(userData) {
      console.log('🔐 Handling login success for user:', userData.username);
      
      // Clear previous user's data first
      this.clearPreviousSessionData();
      
      // Set new user authentication
      this.isAuthenticated = true;
      this.currentUser = userData;
      
      // Fetch user's projects from the backend
      await this.fetchUserProjects();
      
      console.log('After login - User projects:', this.userProjects.length);
      
      // Load the latest project if user has projects
      if (this.userProjects.length > 0) {
        console.log('User has projects, loading latest project and navigating to home page');
        
        // Sort projects by created_at to get the most recently added one
        const sortedProjects = [...this.userProjects].sort((a, b) => {
          return new Date(b.created_at) - new Date(a.created_at);
        });
        
        const latestProject = sortedProjects[0];
        console.log('Loading latest project:', latestProject.project_name);
        
        // Load the latest project data
        await this.loadProject(latestProject.id);
        
        this.currentPage = 'home';
      } else {
        console.log('User has no projects, navigating to add-project page');
        this.currentPage = 'add-project';
      }
      
      // Force Vue reactivity update
      this.$forceUpdate();
      
      this.showSnackbar(`Welcome back, ${userData.username}!`, 'success');
    },
    
    // Handle going back to dashboard from auth pages
    handleGoToDashboard() {
      this.currentPage = 'home';
    },
    
    // Handle updating ODM data from project loading
    handleUpdateOdmData(data) {
      console.log('Updating ODM data:', data);
      if (data.odm_info !== undefined && data.odm_info !== null) {
        this.odmInfo = data.odm_info;
      }
      if (data.stats !== undefined && data.stats !== null) {
        this.stats = data.stats;
      }
      if (data.currentProject) {
        this.currentProject = data.currentProject;
      }
      this.metadata_html = data.metadata_html || this.metadata_html;
      this.testCases_html = data.testCases_html || this.testCases_html;
      this.table_condition_defs_html = data.table_condition_defs_html || this.table_condition_defs_html;
      this.table_method_defs_html = data.table_method_defs_html || this.table_method_defs_html;
      
      // Update UI state
      this.hasODMData = !!(this.odmInfo && Object.keys(this.odmInfo).length > 0);
      this.hasTestCases = !!(this.testCases_html || this.testCases_data && this.testCases_data.length > 0);
      
      console.log('ODM data updated, hasData:', this.hasODMData);
    },
    
    // Logout method
    async logout() {
      const confirmed = await this.showConfirmDialog({
        title: 'Confirm Logout',
        message: 'Are you sure you want to logout?',
        confirmText: 'Logout',
        confirmColor: 'error',
        icon: 'mdi-logout',
        iconColor: 'error'
      });
      
      if (!confirmed) {
        return;
      }
      
      try {
        // Call backend logout route to clear server session
        const response = await fetch('/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          // Clear all session data
          this.clearPreviousSessionData();
          this.isAuthenticated = false;
          this.currentUser = null;
          this.userProjects = [];
          this.currentPage = 'start';
          this.showSnackbar(data.message || 'Logged out successfully', 'info');
        } else {
          const error = await response.json();
          this.showSnackbar(error.message || 'Error logging out', 'error');
        }
      } catch (error) {
        console.error('Logout error:', error);
        // Still clear frontend state even if backend call fails
        this.clearPreviousSessionData();
        this.isAuthenticated = false;
        this.currentUser = null;
        this.userProjects = [];
        this.currentPage = 'start';
        this.showSnackbar('Logged out (with errors)', 'warning');
      }
    },

    // Toggle sidebar mini mode
    toggleSidebar() {
      this.sidebarMini = !this.sidebarMini;
    },

    // ===== PROJECT MANAGEMENT METHODS =====
    
    // Start a new project - navigate to add project page
    startNewProject() {
      this.currentPage = 'add-project';
    },

    // Load an existing project
    async loadProject(projectId, isNewProject = false) {
      try {
        this.isLoadingProject = true;
        this.showSnackbar('Loading project...', 'info');
        
        // Load project data into current session
        const loadResponse = await fetch(`/api/projects/${projectId}/load`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        if (loadResponse.ok) {
          const result = await loadResponse.json();
          const projectData = result.project;
          
          console.log('📊 Loading project data:', projectData.project_name);
          console.log('📊 Project data keys:', Object.keys(projectData));
          console.log('📊 odm_info in projectData:', projectData.odm_info);
          
          // Clear any cached data that might interfere with the new project
          this.clearProjectCache();
          
          // Update application state with loaded project data
          if (projectData.odm_info !== undefined && projectData.odm_info !== null) {
            this.odmInfo = projectData.odm_info;
            console.log('Setting odmInfo:', this.odmInfo);
            
            // Ensure fileOID is set for hasData check - try multiple sources
            if (!this.odmInfo.fileOID) {
              if (projectData.ODMFileName) {
                this.odmInfo.fileOID = projectData.ODMFileName;
                console.log('Set fileOID from ODMFileName:', this.odmInfo.fileOID);
              } else if (projectData.odm_filename) {
                this.odmInfo.fileOID = projectData.odm_filename;
                console.log('Set fileOID from odm_filename:', this.odmInfo.fileOID);
              } else if (projectData.project_name) {
                this.odmInfo.fileOID = projectData.project_name;
                console.log('Set fileOID from project_name:', this.odmInfo.fileOID);
              }
            }
          } else {
            // If odm_info is not available, create a basic odmInfo object
            this.odmInfo = {};
            console.log('odm_info not available, creating empty odmInfo');
            
            // Try to set fileOID from available sources
            if (projectData.ODMFileName) {
              this.odmInfo.fileOID = projectData.ODMFileName;
              console.log('Set fileOID from ODMFileName:', this.odmInfo.fileOID);
            } else if (projectData.odm_filename) {
              this.odmInfo.fileOID = projectData.odm_filename;
              console.log('Set fileOID from odm_filename:', this.odmInfo.fileOID);
            } else if (projectData.project_name) {
              this.odmInfo.fileOID = projectData.project_name;
              console.log('Set fileOID from project_name:', this.odmInfo.fileOID);
            }
          }
          if (projectData.stats !== undefined && projectData.stats !== null) {
            this.stats = projectData.stats;
            console.log('Setting stats:', this.stats);
          }
          
          // Store current project information
          this.currentProject = {
            id: projectData.id,
            project_name: projectData.project_name,
            odm_filename: projectData.odm_filename,
            created_at: projectData.created_at,
            updated_at: projectData.updated_at
          };
          
          // Update HTML content
          this.metadata_html = projectData.metadata_html || '';
          this.testCases_html = projectData.test_cases_html || '';
          this.table_item_defs_html = projectData.table_item_defs_html || '';
          this.table_condition_defs_html = projectData.table_condition_defs_html || '';
          this.table_method_defs_html = projectData.table_method_defs_html || '';
          
          // Update UI state
          this.hasODMData = !!(this.odmInfo && Object.keys(this.odmInfo).length > 0);
          this.hasTestCases = !!(projectData.test_cases_html || projectData.testCases_data && projectData.testCases_data.length > 0);
          
          // Load additional metadata content (SVG, JSON) after project data is set
          // Don't await this - let it run in background so project loading doesn't hang
          this.loadProjectMetadata().catch(error => {
            console.warn('Error loading project metadata:', error);
            // Continue anyway - the main project data is loaded
          });
          
          // Clear upload states since we're loading existing data
          this.selectedFile = null;
          this.fileName = '';
          this.isUploading = false;
          this.uploadProgress = 0;
          this.uploadSuccess = false;
          this.uploadError = '';
          
          console.log('✅ Project data loaded successfully');
          this.showSnackbar(`Project "${projectData.project_name}" loaded successfully!`, 'success');

          // Force component re-render by updating the key
          this.componentKey += 1;

          // Refresh application state for project load (smooth refresh instead of page reload)
          this.refreshApplicationForProjectLoad();

          // Reload the window after successful project load
          window.location.reload();

          // For newly created projects, refresh the project list
          if (isNewProject) {
            await this.fetchUserProjects();
          }
        } else {
          const error = await loadResponse.json();
          
          // Check if this is a corrupt project error
          if (error.error_type === 'corrupt_project') {
            this.showCorruptProjectDialog(error.project_id, error.message);
          } else {
            this.showSnackbar(error.message || 'Failed to load project', 'error');
          }
        }
      } catch (error) {
        console.error('Error loading project:', error);
        this.showSnackbar('Error loading project', 'error');
      } finally {
        this.isLoadingProject = false;
      }
    },

    // Save current session data to the current project
    async saveCurrentProjectSession() {
      if (!this.currentProject || !this.currentProject.id) {
        console.warn('No current project to save session data');
        return;
      }

      try {
        const response = await fetch(`/api/projects/${this.currentProject.id}/save`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          }
        });

        if (response.ok) {
          console.log('✅ Project session data saved successfully');
        } else {
          console.error('❌ Failed to save project session data');
        }
      } catch (error) {
        console.error('Error saving project session data:', error);
      }
    },

    // Clear cached data that might interfere when loading a new project
    clearProjectCache() {
      // Clear SVG and JSON metadata cache
      this.svgContent = '';
      this.svgLoaded = false;
      this.loadingSvg = false;
      this.svgError = '';
      
      // Clear JSON metadata cache
      this.jsonMetadata = {};
      this.loadingJsonMetadata = false;
      
      // Clear methods and conditions data
      this.methodsData = null;
      this.loadingMethodsData = false;
      this.methodsError = '';
      this.conditionsData = null;
      this.loadingConditionsData = false;
      this.conditionsError = '';
      
      // Reset tab states
      this.metadataMainTab = 0;
      this.metadataRedefTab = 0;
      
      // Clear logs
      this.logContent = '';
      this.logsLoading = false;
      this.logsError = '';
      
      console.log('🧹 Project cache cleared');
    },

    // Load additional metadata content (SVG, JSON) for loaded project
    async loadProjectMetadata() {
      try {
        console.log('🔄 Loading project metadata content...');

        // Skip SVG and JSON loading for now to avoid hanging
        // Load methods and conditions data if available
        if (this.hasODMData) {
          this.refreshMetadataDefinitions('methods');
          this.refreshMetadataDefinitions('conditions');
        }

        console.log('✅ Project metadata content loaded (SVG/JSON skipped)');
      } catch (error) {
        console.error('Error loading project metadata:', error);
        // Don't show error to user as this might be expected for some projects
      }
    },

    // Confirm project deletion
    async confirmDeleteProject(project) {
      const confirmed = await this.showConfirmDialog({
        title: 'Delete Project',
        message: `Are you sure you want to delete "${project.project_name}"? This action cannot be undone.`,
        confirmText: 'Delete',
        confirmColor: 'error',
        icon: 'mdi-delete',
        iconColor: 'error'
      });
      
      if (confirmed) {
        this.deleteProject(project.id);
      }
    },

    // Show confirmation dialog for corrupt project
    async showCorruptProjectDialog(projectId, errorMessage) {
      const confirmed = await this.showConfirmDialog({
        title: 'Corrupt Project Detected',
        message: `${errorMessage}\n\nWould you like to delete this corrupt project? This action cannot be undone.`,
        confirmText: 'Delete Project',
        confirmColor: 'error',
        icon: 'mdi-alert-circle',
        iconColor: 'error'
      });
      
      if (confirmed) {
        this.deleteProject(projectId);
      }
    },

    // Delete a project
    async deleteProject(projectId) {
      try {
        this.showSnackbar('Deleting project...', 'info');
        
        const response = await fetch(`/api/projects/${projectId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          // Remove project from local list and refresh
          this.userProjects = this.userProjects.filter(p => p.id !== projectId);
          await this.fetchUserProjects(); // Ensure server state is synced
          this.showSnackbar('Project deleted successfully', 'success');

          // If current project was deleted, clear it
          if (this.currentProject && this.currentProject.id === projectId) {
            this.clearProjectData();
          }
          
          // If no projects remain, go to add-project page, otherwise stay on current page
          if (data.no_projects_remaining) {
            this.clearProjectData();
            this.currentPage = 'add-project';
          }
          
          // Reload the window after successful project deletion
          window.location.reload();
        } else {
          this.showSnackbar(data.message || 'Failed to delete project', 'error');
        }
      } catch (error) {
        console.error('Error deleting project:', error);
        this.showSnackbar('Error deleting project', 'error');
      }
    },

    // Confirm clear all user data
    async confirmClearAllData() {
      const confirmed = await this.showConfirmDialog({
        title: 'Delete All Projects & Account Data',
        message: 'This will permanently delete ALL your projects and account data in two steps:\n\n1. Delete all projects from database\n2. Log out to clear remaining user data\n\nThis action cannot be undone. Are you sure?',
        confirmText: 'Delete All & Logout',
        confirmColor: 'error',
        icon: 'mdi-delete-sweep',
        iconColor: 'error'
      });
      
      if (confirmed) {
        this.clearAllUserData();
      }
    },

    // Clear all user data - two-step process
    async clearAllUserData() {
      try {
        // Step 1: Delete all projects first
        this.showSnackbar('Deleting all projects...', 'info');
        
        // Delete all projects one by one
        const projectsToDelete = [...this.userProjects]; // Create a copy
        let deletedCount = 0;
        let failedCount = 0;
        
        for (const project of projectsToDelete) {
          try {
            const response = await fetch(`/api/projects/${project.id}`, {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
              }
            });
            
            if (response.ok) {
              deletedCount++;
              // Remove from local list
              this.userProjects = this.userProjects.filter(p => p.id !== project.id);
            } else {
              failedCount++;
              console.error(`Failed to delete project ${project.project_name}`);
            }
          } catch (error) {
            failedCount++;
            console.error(`Error deleting project ${project.project_name}:`, error);
          }
        }
        
        if (failedCount > 0) {
          this.showSnackbar(`Deleted ${deletedCount} projects, ${failedCount} failed`, 'warning');
        } else {
          this.showSnackbar(`All ${deletedCount} projects deleted successfully`, 'success');
        }      
        
        
      } catch (error) {
        console.error('Error clearing all data:', error);
        this.showSnackbar('Error clearing all data', 'error');
      }
    },

    // Handle project creation from AddProjectPage
    async handleProjectCreated(projectData) {
      try {
        this.showSnackbar('Finalizing project...', 'info');
        
        // The project was created and file uploaded, load it
        if (projectData.project && projectData.project.id) {
          // Save the current session data to the project first
          await this.saveCurrentProjectSession();
          
          // Load the created project
          await this.loadProject(projectData.project.id, true);
          
          // Refresh projects list and navigate to home
          await this.fetchUserProjects();
          this.showSnackbar('Project created successfully!', 'success');
          this.currentPage = 'home';
        } else {
          // Fallback: refresh projects and navigate to home
          await this.fetchUserProjects();
          this.showSnackbar('Project created successfully!', 'success');
          this.currentPage = 'home';
        }
        
      } catch (error) {
        console.error('Error finalizing project:', error);
        this.showSnackbar('Error finalizing project', 'error');
      }
    },

    // Fetch user projects from the backend
    async fetchUserProjects() {
      if (!this.isAuthenticated) {
        this.userProjects = [];
        return;
      }
      
      try {
        console.log('Fetching user projects...');
        const response = await fetch('/api/projects', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        console.log('Projects API response status:', response.status);
        
        if (response.ok) {
          const result = await response.json();
          console.log('Projects API result:', result);
          this.userProjects = result.projects || [];
          console.log('Set userProjects to:', this.userProjects);
        } else if (response.status === 401) {
          // User not authenticated, clear projects
          console.log('User not authenticated, clearing projects');
          this.userProjects = [];
          this.isAuthenticated = false;
          this.currentUser = null;
        } else {
          console.error('Failed to fetch projects:', response.statusText);
          this.userProjects = [];
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
        this.userProjects = [];
      }
    },

    // Calculate maximum visible projects based on available space
    calculateMaxVisibleProjects() {
      this.$nextTick(() => {
        // Get sidebar height and other element heights
        const sidebar = document.querySelector('.modern-sidebar');
        const projectsSection = document.querySelector('.projects-section');
        const projectsHeader = document.querySelector('.projects-header');
        const projectSearch = document.querySelector('.project-search');
        const sidebarFooter = document.querySelector('.sidebar-footer');
        const navigation = document.querySelector('.sidebar-navigation');
        
        if (!sidebar) return;
        
        // Calculate available height for project list
        const sidebarHeight = sidebar.clientHeight;
        const headerHeight = (projectsHeader?.clientHeight || 0);
        // Only count search height if not in mini mode and search exists
        const searchHeight = (!this.sidebarMini && projectSearch?.clientHeight) || 0;
        const footerHeight = (sidebarFooter?.clientHeight || 0);
        const navigationHeight = (navigation?.clientHeight || 0);
        const padding = 30; // Further reduced padding for maximum space
        
        const availableHeight = sidebarHeight - headerHeight - searchHeight - footerHeight - navigationHeight - padding;
        
        // Each project item is approximately 44px (slightly more compact)
        const itemHeight = 44;
        const maxItems = Math.floor(availableHeight / itemHeight);
        
        // Much more generous limits: Minimum 8, maximum 35 projects
        this.maxVisibleProjects = Math.max(8, Math.min(maxItems, 35));
        
        console.log(`📏 Calculated max visible projects: ${this.maxVisibleProjects} (available height: ${availableHeight}px, mini mode: ${this.sidebarMini})`);
      });
    },

    // Handle search expansion and focus
    handleSearchExpansion() {
      this.$nextTick(() => {
        if (this.projectSearchExpanded && this.$refs.projectSearchField) {
          this.$refs.projectSearchField.focus();
        }
      });
    },

    // Initialize user session on app startup
    async initializeUserSession() {
      console.log('🔄 Initializing user session...');
      try {
        // Check if user is authenticated by trying to fetch projects
        console.log('📡 Checking authentication via /api/projects...');
        const response = await fetch('/api/projects', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        console.log('📡 Projects API response status:', response.status);
        
        if (response.ok) {
          // User is authenticated, fetch their data
          console.log('✅ User is authenticated, fetching projects...');
          const result = await response.json();
          this.isAuthenticated = true;
          this.userProjects = result.projects || [];
          console.log('✅ Set userProjects:', this.userProjects.length, 'projects');
          
          // Also fetch current user information
          try {
            console.log('📡 Fetching current user info...');
            const userResponse = await fetch('/api/user', {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
              }
            });
            
            if (userResponse.ok) {
              const userResult = await userResponse.json();
              this.currentUser = userResult.user;
              console.log('✅ Set currentUser:', this.currentUser.username);
            } else {
              console.warn('⚠️ Could not fetch current user info, status:', userResponse.status);
            }
          } catch (userError) {
            console.warn('⚠️ Error fetching current user info:', userError);
          }
        } else if (response.status === 401) {
          // User not authenticated
          console.log('❌ User not authenticated (401)');
          this.isAuthenticated = false;
          this.currentUser = null;
          this.userProjects = [];
        } else {
          console.warn('⚠️ Unexpected response status:', response.status);
        }
      } catch (error) {
        console.error('❌ Error initializing user session:', error);
        // On error, assume not authenticated
        this.isAuthenticated = false;
        this.currentUser = null;
        this.userProjects = [];
      }
      console.log('🏁 User session initialization complete. Authenticated:', this.isAuthenticated);
    },

    // Format project creation date - showing exact timestamp
    formatProjectDate(dateString) {
      if (!dateString) return 'Unknown date';
      
      try {
        // Assume dateString is in UTC format, append 'Z' if not present
        const utcDateString = dateString.includes('Z') ? dateString : dateString + 'Z';
        const date = new Date(utcDateString);
        if (isNaN(date.getTime())) {
          console.warn('Invalid date string:', dateString);
          return 'Invalid date';
        }
        
        // Show exact date and time in local timezone
        return date.toLocaleString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        });
      } catch (error) {
        console.warn('Error formatting project date:', dateString, error);
        return 'Invalid date';
      }
    },

    // Format detailed date with time for tooltips
    formatDetailedDate(dateString) {
      if (!dateString) return 'Unknown date';
      
      try {
        // Assume dateString is in UTC format, append 'Z' if not present
        const utcDateString = dateString.includes('Z') ? dateString : dateString + 'Z';
        const date = new Date(utcDateString);
        if (isNaN(date.getTime())) {
          return 'Invalid date';
        }
        
        return date.toLocaleString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        });
      } catch (error) {
        console.warn('Error formatting detailed date:', dateString, error);
        return 'Invalid date';
      }
    },

    // Start periodic timestamp updates for real-time relative time display
    startTimestampUpdates() {
      if (this.timestampUpdateInterval) {
        clearInterval(this.timestampUpdateInterval);
      }
      
      // Update timestamps every minute
      this.timestampUpdateInterval = setInterval(() => {
        // Force Vue to re-render time-dependent elements
        this.$forceUpdate();
      }, 60000); // 60 seconds
    },

    // Stop timestamp updates
    stopTimestampUpdates() {
      if (this.timestampUpdateInterval) {
        clearInterval(this.timestampUpdateInterval);
        this.timestampUpdateInterval = null;
      }
    },
    
    // ===== BESTEHENDE CHANGE LANGUAGE METHODE =====
    
    async changeLanguage() {
      const confirmed = await this.showConfirmDialog({
        title: 'Change Language',
        message: 'Are you sure you want to change the language? This will reload all metadata and test cases.',
        icon: 'mdi-translate',
        iconColor: 'primary',
        confirmText: 'Change Language'
      });
      
      if (!confirmed) return;
      
      console.log(`Change language to: ${this.selectedLanguage}`);
      this.changingLanguage = true;
      
      axios.post('/change_language', {
        language: this.selectedLanguage
      })
      .then(response => {
        if (response.data.status === 'success') {
          // Aktualisiere die Ansicht mit neuen Daten
          this.metadata_html = response.data.metadata_html;
          
          // Tabellen aktualisieren
          if (response.data.table_item_defs_html) {
            this.table_item_defs_html = response.data.table_item_defs_html;
          }
          if (response.data.table_method_defs_html) {
            this.table_method_defs_html = response.data.table_method_defs_html;
          }
          if (response.data.table_condition_defs_html) {
            this.table_condition_defs_html = response.data.table_condition_defs_html;
          }
          
          // Testfälle aktualisieren, wenn vorhanden
          if (response.data.testCases_data) {
            this.testCases_data = response.data.testCases_data;
          }
          
          // Lade JSON-Metadaten neu
          this.loadJsonMetadata();
          
          // WICHTIG: SVG Tree View neu laden
          // Setze SVG-Content zurück, um ein Neuladen zu erzwingen
          this.svgContent = null;
          this.svgLoaded = false;
          
          // Lade SVG neu, wenn wir im ER Model Tab sind
          if (this.metadataMainTab === 0 || (this.showMetadataDialog && this.metadataViewMode === 'ermodel')) {
            console.log('Reloading SVG after language change...');
            this.$nextTick(() => {
              this.loadSvgContent();
            });
          }
          
          // Aktuelle Ansicht neu laden
          if (this.metadataMainTab === 0) {
            // Wenn wir im Daten-Tab sind, aktualisiere die HTML-Ansicht
            this.$nextTick(() => {
              // DOM-Elemente aktualisieren
              const metadataContainers = document.querySelectorAll('[data-metadata-container]');
              metadataContainers.forEach(container => {
                if (container.innerHTML !== this.metadata_html) {
                  container.innerHTML = this.metadata_html;
                }
              });
            });
          } else if (this.metadataMainTab === 1) {
            // JSON-Tab neu laden
            this.loadJsonMetadata();
          }
          
          // Falls wir uns in einem Tab mit Tabellen befinden
          this.refreshMetadataDefinitions('methods');
          this.refreshMetadataDefinitions('conditions');
          
          // Erfolgsmeldung anzeigen
          this.showSnackbar(`Language successfully changed to ${this.selectedLanguage}`, 'success');
          axios.post('/recalculate_test_cases')
          .then(res => {
            if (res.data.status === 'success') {
              this.recalculatedTestCases = res.data.recalculated_test_cases;
              this.showRecalculatedTestCases = true;
            } else {
              console.error('Error recalculating test cases after language change:', res.data.message);
            }
          })
          .catch(err => {
            console.error('API error recalculating test cases after language change:', err);
          });
        } else {
          this.showSnackbar('Error changing language', 'error');
        }
      })
      .catch(error => {
        console.error('Error changing language:', error);
        this.showSnackbar('Error changing language: ' + (error.response?.data?.message || error.message), 'error');
      })
      .finally(() => {
        this.changingLanguage = false;
      });
    },

    // ===== DIALOG TOGGLE METHODS =====
    toggleDialogResize() {
      this.dialogResizable = !this.dialogResizable;
      console.log('Dialog resizable:', this.dialogResizable);
    },

    toggleDialogFullscreen() {
      this.dialogFullscreen = !this.dialogFullscreen;
      console.log('Dialog fullscreen:', this.dialogFullscreen);
    },

    // ===== DATA MANAGEMENT METHODS =====
    clearProjectData() {
      console.log('🧹 Clearing all project data...');
      
      // Clear ODM information
      this.odmInfo = {
        description: '',
        fileOID: '',
        creationDateTime: '',
        odmVersion: '',
        metaDataVersionOID: '',
        studyName: '',
        protocolName: ''
      };

      // Clear statistics
      this.stats = {
        forms: null,
        itemGroups: null,
        items: null,
        languages: null,
        codeLists: null,
        codeListItems: null,
        conditions: null,
        methods: null
      };

      // Clear test cases data
      this.testCases_data = null;
      this.numTestCases = 1;
      this.generatingTestCases = false;
      this.testCasesError = '';
      this.recalculatingTestCases = false;

      // Clear HTML contents
      this.metadata_html = '';
      this.testCases_html = '';
      this.table_condition_defs_html = '';
      this.table_method_defs_html = '';

      // Clear JSON data
      this.methodDefinitions = [];
      this.conditionDefinitions = [];
      this.methodsData = [];
      this.conditionsData = [];
      this.itemsData = null;
      this.expressionItemIds = [];
      this.expressionItemDetails = [];

      // Clear SVG data
      this.svgLoaded = false;
      this.svgError = null;
      this.svgContent = null;
      this.loadingSvg = false;

      // Clear logs
      this.logContent = null;
      this.logsLoading = false;
      this.logsError = null;

      // Clear JSON metadata
      this.jsonMetadata = {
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
      };
      this.loadingJsonMetadata = false;

      // Clear metadata redefinitions
      this.conditions = [];
      this.methods = [];

      // Clear current project
      this.currentProject = null;
      this.currentProjectId = null;

      // Clear test execution state
      this.testRunning = false;
      this.testButtonDisabled = false;
      this.allureButtonDisabled = true;
      this.generatingReport = false;

      // Clear language data
      this.availableLanguages = [];
      this.loadingLanguages = false;
      this.languagesError = null;

      // Clear metadata edit state
      this.showMetadataEditDialog = false;
      this.selectedMetadataItem = null;
      this.editedFormalExpression = "";
      this.editingMetadataType = "";
      this.savingMetadata = false;

      // Clear recalculated test cases
      this.recalculatedTestCases = null;
      this.showRecalculatedTestCases = false;

      // Reset tabs
      this.metadataMainTab = 0;
      this.metadataRedefTab = 0;
      this.testCasesTab = 0;
      this.metadataTab = 0;
      this.metadataRedefinitionsTab = 0;

      // Reset zoom
      this.zoomLevel = 1;

      // Clear text input
      this.textInputValue = "";

      // Force component re-rendering
      this.componentKey++;

      console.log('✅ All project data cleared');
    },

    // ===== NAVIGATION METHODS =====
    async navigateToPage(pageName) {
      console.log('Navigating to page:', pageName);
      this.currentPage = pageName;
      
      // Auto-load first project when navigating to home page
      if (pageName === 'home' && this.isAuthenticated) {
        await this.autoLoadFirstProjectIfNeeded();
      }
    },

    // Auto-load first project if no data is loaded but projects exist
    async autoLoadFirstProjectIfNeeded() {
      try {
        // For authenticated users with projects, load project data if not already loaded
        if (this.isAuthenticated && this.userProjects && this.userProjects.length > 0) {
          if (!this.hasData) {
            // Determine which project to load
            let projectToLoad;
            if (this.currentProject) {
              // If currentProject is set but no data, load that project's data
              projectToLoad = this.currentProject;
              console.log('🔍 Loading data for current project:', projectToLoad.project_name);
            } else {
              // No current project set, load the most recent
              projectToLoad = this.userProjects[0]; // Already sorted by created_at DESC
              console.log('🔍 Auto-loading most recent project for authenticated user:');
              console.log('  - Most recent project:', projectToLoad.project_name);
            }
            
            this.isLoadingProject = true;
            this.showSnackbar(`Loading ${projectToLoad.project_name}...`, 'info');
            
            await this.loadProject(projectToLoad.id);
            
            console.log('✅ Auto-load completed');
          } else {
            console.log('✅ Data already loaded, skipping auto-load');
          }
        } else if (this.isAuthenticated && (!this.userProjects || this.userProjects.length === 0)) {
          console.log('🔄 No projects available - clearing data and redirecting to add project');
          this.clearProjectData();
          this.currentPage = 'add-project';
        } else {
          console.log('🔄 User not authenticated or no projects - skipping auto-load');
        }
      } catch (error) {
        console.error('❌ Error auto-loading project:', error);
        this.showSnackbar('Error loading project', 'error');
      } finally {
        this.isLoadingProject = false;
      }
    },

    // ===== NAVIGATION METHODS =====
    navigateToPanel(panelType, oid) {
      console.log('Navigating to panel:', panelType, oid);
      
      // Navigate to metadata page and switch to Data View tab
      this.currentPage = 'metadata';
      this.metadataMainTab = 1; // Data View tab (index 1)
      
      // Wait for DOM updates
      this.$nextTick(() => {
        setTimeout(() => {
          // Force click Data View tab to ensure it's active
          const tabs = document.querySelectorAll('.v-tabs .v-tab');
          if (tabs.length >= 2) {
            tabs[1].click(); // Click Data View tab
            
            // Wait for tab content to load
            setTimeout(() => {
              const expansionPanels = document.querySelectorAll('.v-expansion-panel');
              if (expansionPanels.length > 0) {
                this.openSpecificPanel(expansionPanels, panelType, oid);
              }
            }, 500);
          }
        }, 300);
      });
    },

    // Helper method to open specific panel
    openSpecificPanel(expansionPanels, panelType, oid) {
      let targetPanel = null;
      
      // Panel basierend auf dem Typ finden (korrigierte Indizes)
      switch(panelType) {
        case 'odmInfo':
          targetPanel = expansionPanels[0]; // ODM Info Panel
          break;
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
        case 'measurementUnits':
          targetPanel = expansionPanels[8]; // Measurement Units Panel
          break;
        case 'rawJson':
          targetPanel = expansionPanels[9]; // Raw JSON Panel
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
      } else {
        console.warn('Target panel not found for panel type:', panelType);
      }
    },

    // ===== JSON DOWNLOAD METHOD =====
    downloadJsonFile(fileType) {
      console.log('Downloading JSON file:', fileType);
      
      // Erstelle einen temporären Link zum Download
      const link = document.createElement('a');
      const params = new URLSearchParams({
        type: fileType
      });
      
      // Add project_id if we have a current project
      if (this.currentProject && this.currentProject.id) {
        params.append('project_id', this.currentProject.id);
      }
      
      link.href = `/download_json_metadata?${params.toString()}`;
      link.download = `${fileType}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },

    // ===== SVG DOWNLOAD METHOD =====
    async downloadSvg() {
      console.log('Download SVG event received');
      try {
        // Create form data for SVG download
        const formData = new FormData();
        formData.append('file_type', 'svg');
        formData.append('option_type', 'metadataTreeView');
        
        // Add project_id if we have a current project
        if (this.currentProject && this.currentProject.id) {
          formData.append('project_id', this.currentProject.id);
        }
        
        console.log('Downloading SVG:', {
          file_type: 'svg',
          option_type: 'metadataTreeView',
          project_id: this.currentProject ? this.currentProject.id : null
        });
        
        // Make download request to /download_file
        const response = await fetch('/download_file', {
          method: 'POST',
          body: formData
        });
        
        if (response.ok) {
          // Get filename from response headers or create one
          const contentDisposition = response.headers.get('Content-Disposition');
          let filename = 'ODM_ER_Diagram.svg';
          
          if (contentDisposition) {
            const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
            if (filenameMatch) {
              filename = filenameMatch[1];
            }
          }
          
          // Handle file download
          const blob = await response.blob();
          
          // Check if blob has content
          if (blob.size === 0) {
            throw new Error('Downloaded SVG file is empty. Please check if the content exists.');
          }
          
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          
          // Show success message
          this.showSuccessMessage('SVG download started successfully!');
        } else {
          const errorText = await response.text();
          throw new Error(`SVG download failed: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.error('SVG download error:', error);
        this.showErrorMessage('SVG download error: ' + error.message);
      }
    },

    // ===== RESET SESSION HANDLER =====
    async handleResetSession() {
      const confirmed = await this.showConfirmDialog({
        title: 'Reset Session',
        message: 'Are you sure you want to reset the session? This will clear all uploaded data and generated test cases.',
        icon: 'mdi-alert',
        iconColor: 'error',
        confirmText: 'Reset',
        confirmColor: 'error'
      });
      
      if (!confirmed) return;
      
      // Reset all data to initial state
      this.odmInfo = {};
      this.stats = {
        forms: 0,
        itemGroups: 0,
        items: 0,
        codeLists: 0,
        codeListItems: 0,
        conditions: 0,
        methods: 0,
        languages: 0
      };
      this.metadata_html = '';
      this.testCases_html = '';
      this.table_item_defs_html = '';
      this.table_method_defs_html = '';
      this.table_condition_defs_html = '';
      this.isUploading = false;
      this.uploadProgress = 0;
      this.uploadError = '';
      this.uploadSuccess = false;
      this.selectedFile = null;
      this.fileName = '';
      
      // Clear test cases
      this.testCases_data = [];
      this.methodsData = [];
      this.conditionsData = [];
      
      // Clear SVG content
      this.svgContent = '';
      this.svgLoaded = false;
      
      // Clear JSON metadata
      this.jsonMetadata = {};
      
      // Reset to home page
      this.currentPage = 'home';
      
      this.showSnackbar('Session successfully reset', 'info');
    },

    // Neue Methode für Bestätigungsdialoge
    showConfirmDialog(options) {
      return new Promise((resolve) => {
        this.confirmDialog = {
          show: true,
          title: options.title || 'Confirm Action',
          message: options.message || 'Are you sure you want to proceed?',
          confirmText: options.confirmText || 'Confirm',
          confirmColor: options.confirmColor || 'primary',
          icon: options.icon || 'mdi-alert-circle',
          iconColor: options.iconColor || 'warning',
          action: resolve
        };
      });
    },
    
    handleConfirmDialogConfirm() {
      if (this.confirmDialog.action) {
        this.confirmDialog.action(true);
      }
      this.confirmDialog.show = false;
    },
    
    handleConfirmDialogCancel() {
      if (this.confirmDialog.action) {
        this.confirmDialog.action(false);
      }
      this.confirmDialog.show = false;
    }
  },
  
  // Wird ausgeführt, wenn die Vue-Instanz eingehängt wurde
  async mounted() {
    // Initialize user authentication and projects
    await this.initializeUserSession();
    
    // Set current project from initial data if available
    if (this.currentProjectId && this.userProjects.length > 0) {
      const project = this.userProjects.find(p => p.id == this.currentProjectId);
      if (project) {
        this.currentProject = project;
        console.log('Set current project from initial data:', project.project_name);
      }
    }
    
    // Check for existing test results and enable/disable allure button accordingly
    testExecution.checkExistingTestResults.call(this);
    
    // Clean up old empty project folders from before the naming scheme change
    setTimeout(() => {
      fetch('/api/cleanup_old_folders', { method: 'POST' })
        .then(response => {
          if (response.ok) {
            console.log('Cleaned up old project folders');
          }
        })
        .catch(error => {
          console.warn('Could not cleanup old folders:', error);
        });
    }, 2000); // Delay to avoid interfering with app initialization
    
    // Auto-load first project if on home page and no data loaded
    if (this.currentPage === 'home' && this.isAuthenticated) {
      // Small delay to ensure DOM is ready and state is updated
      setTimeout(async () => {
        await this.autoLoadFirstProjectIfNeeded();
      }, 100);
    }
    
    // Calculate dynamic project list size
    this.calculateMaxVisibleProjects();
    
    // Start timestamp updates for real-time relative time display
    this.startTimestampUpdates();
    
    // Check if we should show the start page (no data and on home page)
    if (!this.hasData && this.currentPage === 'home') {
      // Stay on home page but show StartPage component
      console.log('No ODM data found, showing StartPage');
    }
    
    // Simuliere Ladezustand für die Tabelle
    this.tableLoading = true;
    setTimeout(() => {
      this.tableLoading = false;
    }, 1500);
    
    // Event-Listener für Drag-and-Drop
    this.initDragAndDrop();
    
    // Add window resize listener for dynamic project list
    window.addEventListener('resize', this.calculateMaxVisibleProjects);
    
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
      
      // SVG immer neu laden, wenn der Dialog geöffnet wird und wir im ER-Model-Modus sind
      if (newVal && this.metadataViewMode === 'ermodel') {
        this.$nextTick(() => {
          this.loadSvgContent();
        });
      }
    });
    
    // Laden der Test Cases
    if (initialTestCasesHtml) {
      this.testCases_html = initialTestCasesHtml;
    } else {
      this.refreshTestCases();
    }

    // 👇 Recalculated Test Cases beim Initial-Load nachladen
    axios.post('/recalculate_test_cases')
    .then(res => {
      if (res.data.status === 'success') {
        this.recalculatedTestCases = res.data.recalculated_test_cases;
      }
    })
    .catch(err => {
      console.error('Error loading recalculated test cases on mount:', err);
    });
    
    // Füge globalen Event-Listener für das Schließen des Dialogs hinzu
    document.addEventListener('close-dialog', () => {
      console.log('Dialog close event received');
      this.showMetadataDialog = false;
    });
    
    // Watch für Seitenwechsel
    this.$watch('currentPage', (newPage) => {
      if (newPage === 'execution-logs') {
        this.refreshLogs();
      } else if (newPage === 'test-cases' && !this.hasTestCases) {
        this.refreshTestCases();
      } else if (newPage === 'metadata') {
        // Wenn zur Metadata-Seite gewechselt wird und wir im Tree View Tab sind
        if (this.metadataMainTab === 0 && !this.svgContent) {
          this.$nextTick(() => {
            this.loadSvgContent();
          });
        }
      }
      
      // Schließe geöffneten Detail-Dialog beim Seitenwechsel
      this.closeDetailDialog();
    });
    
    // Event-Listener für Escape-Taste zum Schließen des Detail-Dialogs
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.showDetailDialog) {
        console.log('🔴 ESC pressed - closing dialog');
        this.closeDetailDialog();
      }
    });

    // Lade die Metadatendefinitionen, wenn die Seite geladen wird
    this.$nextTick(() => {
      // Nur laden, wenn ODM-Daten vorhanden sind
      if (this.odmInfo && this.odmInfo.fileOID) {
        console.log('Loading metadata definitions on mount');
        this.refreshMetadataDefinitions('methods');
        this.refreshMetadataDefinitions('conditions');
      }
    });
    
    // Watch für ODM-Daten Änderungen
    this.$watch('odmInfo.fileOID', (newFileOID) => {
      if (newFileOID) {
        console.log('ODM file loaded, refreshing metadata definitions');
        this.refreshMetadataDefinitions('methods');
        this.refreshMetadataDefinitions('conditions');
      }
    });

    // Verbesserte Watch-Funktion für Tab-Wechsel
    this.$watch('metadataMainTab', (newVal) => {
      // Wenn zum ER Model Tab gewechselt wird (jetzt Tab-Index 0)
      if (newVal === 0 && !this.svgContent) {
        this.loadSvgContent();
      }
      
      // Wenn zum Metadata Redefinition Tab gewechselt wird
      if (newVal === 2) {
        // Lade Metadata Definitions wenn noch nicht geladen
        if (this.methodsData.length === 0) {
          this.refreshMetadataDefinitions('methods');
        }
        if (this.conditionsData.length === 0) {
          this.refreshMetadataDefinitions('conditions');
        }
      }
    });

    // EINZIGER Escape-Key Handler
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.showDetailDialog) {
        console.log('🔴 ESC pressed - closing dialog');
        this.closeDetailDialog();
      }
    });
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
      // Wenn der JSON View Tab ausgewählt wird (jetzt Tab-Index 1)
      if (newVal === 1) {
        this.loadJsonMetadata();
      }
      
      // Wenn zum ER Model Tab gewechselt wird (jetzt Tab-Index 0) und kein SVG geladen ist
      if (newVal === 0 && !this.svgContent) {
        this.loadSvgContent();
      }
    },
    
    // Watch for search expansion to focus input
    projectSearchExpanded(newValue) {
      if (newValue) {
        this.handleSearchExpansion();
      }
    },
    
    // Watch for user projects changes to recalculate max visible projects
    userProjects() {
      this.$nextTick(() => {
        this.calculateMaxVisibleProjects();
      });
    },
    
      // Watch for sidebar mini mode changes to recalculate projects and close search
      sidebarMini(newValue) {
        // Close search when going to mini mode
        if (newValue) {
          this.projectSearchExpanded = false;
          this.projectSearchQuery = '';
        }
        
        // Recalculate available projects
        this.$nextTick(() => {
          this.calculateMaxVisibleProjects();
        });
      },

      // Watch for AI toggle changes - prompt to regenerate test cases when AI is enabled
      useAi(newValue, oldValue) {
        // Save the setting to session data
        fetch('/api/save-user-setting', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            setting: 'use_ai',
            value: newValue
          })
        }).catch(error => {
          console.warn('Failed to save AI setting:', error);
        });

        // Only prompt when AI is being activated (changed from false to true)
        if (newValue === true && oldValue === false && this.hasTestCases) {
          // Show confirmation dialog
          this.showConfirmDialog({
            title: 'Regenerate Test Cases with AI?',
            message: 'You have existing test cases. Enabling AI will regenerate all test cases using AI-powered generation. **Warning: All current changes and modifications to test cases will be lost.** Do you want to proceed?',
            confirmText: 'Regenerate with AI',
            confirmColor: 'primary',
            icon: 'mdi-robot',
            iconColor: 'primary'
          }).then(confirmed => {
            if (confirmed) {
              // User confirmed - regenerate test cases with AI
              console.log('User confirmed AI regeneration - regenerating test cases...');
              this.generateTestCases({ numTestCases: this.numTestCases, useAi: true });
            } else {
              // User cancelled - revert the AI toggle back to false
              console.log('User cancelled AI regeneration - reverting toggle');
              this.useAi = false;
            }
          });
        }
      }
    },  // Cleanup when Vue instance is destroyed
  beforeDestroy() {
    this.stopTimestampUpdates();
    
    // Clean up window event listeners
    window.removeEventListener('resize', this.calculateMaxVisibleProjects);
  }
});

// Debug-Hilfsfunktionen
window.debugMetadata = function() {
  const app = document.getElementById('app').__vue__;
  
  console.log('=== METADATA DEBUG ===');
  console.log('Methods Data:', app.methodsData);
  console.log('Conditions Data:', app.conditionsData);
  console.log('Loading Methods:', app.loadingMethodsData);
  console.log('Loading Conditions:', app.loadingConditionsData);
  console.log('Methods Error:', app.methodsError);
  console.log('Conditions Error:', app.conditionsError);
  console.log('ODM Info:', app.odmInfo);
  
  // Test refresh
  console.log('Testing refresh...');
  app.refreshMetadataDefinitions('methods');
};

// Your existing helper functions remain unchanged
window.testUpdate = function(testCaseIndex, itemIndex = 0) {
  const app = document.getElementById('app').__vue__;
  const testCase = app.testCases_data[testCaseIndex];
  if (!testCase) {
    console.error("Test case not found:", testCaseIndex);
    return;
  }
  
  console.log(`\n=== TEST UPDATE for test case ${testCase.test_case_id} (Index: ${testCaseIndex}) ===`);
  console.log("Test case data:", testCase);
  
  const item = testCase.items[itemIndex];
  if (!item) {
    console.error(`Item with index ${itemIndex} not found in test case ${testCaseIndex}`);
    return;
  }
  
  if (!item.available_answers || item.available_answers.length === 0) {
    console.error("No available answers for this item");
    return;
  }
  
  // Suche nach einer nicht ausgewählten Antwort
  const currentSelectedAnswer = item.available_answers.find(a => a.selected);
  const availableUnselectedAnswers = item.available_answers.filter(a => !a.selected);
  
  if (availableUnselectedAnswers.length === 0) {
    console.error("No unselected answers found");
    return;
  }
  
  const newAnswer = availableUnselectedAnswers[0];
  
  console.log(`Current answer: ${currentSelectedAnswer ? currentSelectedAnswer.decode : 'None'}`);
  console.log(`Change to: ${newAnswer.decode} (${newAnswer.coded_value})`);
  
  // Füge explizit die test_case_id zum Item hinzu
  if (!item.test_case_id) {
    console.warn("Item has no test_case_id! Add it...");
    item.test_case_id = testCase.test_case_id;
  }
  
  // Direkter API-Aufruf als Test
  console.log("Send direct API request...");
  const updateData = {
    testCaseId: testCase.test_case_id,
    itemOID: item.ItemOID,
    newAnswerCodedValue: newAnswer.coded_value,
    newAnswerText: newAnswer.decode
  };
  
  console.log("API request data:", updateData);
  
  // API-Direktruf statt über die Vue-Methode
  axios.post('/update_test_case_answer', updateData)
    .then(response => {
      console.log("API response:", response.data);
      if (response.data.status === 'success') {
        console.log("✅ Successfully changed!");
      } else {
        console.error("❌ Error:", response.data.message);
      }
    })
    .catch(error => {
      console.error("❌ API call error:", error);
    });
};

window.debugTestCases = function() {
  const app = document.getElementById('app').__vue__;
  
  // Alle Testfälle durchgehen
  app.testCases_data.forEach((testCase, index) => {
    console.log(`\n==== DEBUG TESTCASE ${testCase.test_case_id} (Index: ${index}) ====`);
    
    // Prüfen, ob die erforderlichen Daten vorhanden sind
    console.log(`Items available: ${Array.isArray(testCase.items)}`);
    console.log(`Number of items: ${testCase.items ? testCase.items.length : 0}`);
    
    // Erstes Item im Detail
    if (testCase.items && testCase.items.length > 0) {
      const firstItem = testCase.items[0];
      console.log("First item:", {
        ItemOID: firstItem.ItemOID,
        test_case_id: firstItem.test_case_id || 'MISSING!', // Sollte explizit hinzugefügt worden sein
        QuestionText: firstItem.QuestionText?.substr(0, 30) + '...',
        available_answers: firstItem.available_answers ? 
                          `${firstItem.available_answers.length} answers available` : 
                          'No answers available'
      });
      
      // Manuellen Test für dieses Item vorbereiten
      console.log(`\nTest instruction for console:`);
      console.log(`testUpdate(${index}, 0); // Change answer of item ${firstItem.ItemOID}`);
    }
  });
};
