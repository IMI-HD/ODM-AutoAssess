/**
 * ODM-AutoAssess - Zentraler Datenspeicher
 * Enthält alle Zustände und Daten der Anwendung
 */

// Zentraler State-Export
export default {
  // UI-Steuerung
  darkMode: false, // Light-Mode standardmäßig aktiviert
  sidebarVisible: true, // Sidebar visible by default
  sidebarMini: true, // Start in mini mode when shown
  currentPage: initialCurrentPage || 'home',
  showMetadataDialog: false,
  metadata_html: initialMetadataHtml || '',
  testCases_html: initialTestCasesHtml || '',
  testCases_data: null, // JSON Testfall-Daten
  showUploadDialog: false,
  // Variablen für Metadata Redefinitions
  metadataRedefinitionsTab: 0,
  conditions: [], // Für Condition-Redefinitions
  methods: [],    // Für Method-Redefinitions
  // Detail-Dialog Properties
  selectedDetailItem: null,
  showDetailDialog: false,
  
  // Properties für die Antwort-Änderung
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

  // Eigenschaften für Testfälle
  numTestCases: 1,
  useAi: typeof initialUseAi !== 'undefined' ? initialUseAi : false, // Load from session or default to false
  generatingTestCases: false,
  testCasesError: '',
  recalculatingTestCases: false,

  // HTML-Inhalte für Tabellen
  table_condition_defs_html: initialTableConditionDefsHtml || '',
  table_method_defs_html: initialTableMethodDefsHtml || '',

  // JSON-Daten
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

  // Neu berechnete Testfälle
  recalculatedTestCases: null,
  showRecalculatedTestCases: false,

  // Test Cases Tabs
  testCasesTab: 0,
  generationMethod: typeof initialGenerationMethod !== 'undefined' ? initialGenerationMethod : 'rule-based', // 'llm' or 'rule-based'

  // Tabs für die Metadata-Seite
  metadataMainTab: 0, // Standardmäßig Tree View Tab (war vorher 0, ist korrekt)
  metadataRedefTab: 0, // Subtabs für Metadata Redefinition: Methods, Conditions

  // Zoom-Steuerung
  zoomLevel: 1,
  zoomStep: 0.2,
  minZoom: 0.5,
  maxZoom: 3,

  // Eigenschaft für Texteingabe
  textInputValue: "",

  // Eigenschaften für JSON-View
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

  // Add these new properties to the state object
  itemsData: null,
  loadingItemsData: false,
  expressionItemIds: [],
  expressionItemDetails: [],

  // Eigenschaften für die Sprachauswahl
  availableLanguages: [],
  selectedLanguage: 'de',
  loadingLanguages: false,
  languagesError: null,
  changingLanguage: false,

  // Eigenschaften für die Testausführung
  testRunning: false,
  testButtonDisabled: false,
  allureButtonDisabled: true,
  statusCheckInterval: null,
  checkCounter: 0,
  generatingReport: false,
  
  // Snackbar-Eigenschaften
  snackbar: {
    show: false,
    message: '',
    color: 'info',
    timeout: 3000
  },

  // Authentication state
  isAuthenticated: typeof initialIsAuthenticated !== 'undefined' ? initialIsAuthenticated : false,
  currentUser: typeof initialCurrentUser !== 'undefined' && initialCurrentUser ? initialCurrentUser : null,
  userProjects: typeof initialUserProjects !== 'undefined' ? initialUserProjects : [],
  
  // Project management
  currentProject: null, // Currently loaded project information
  currentProjectId: initialCurrentProjectId || null,
  projectSearchQuery: '',
  projectSearchExpanded: false,
  maxVisibleProjects: 5,
  isLoadingProject: false,
  componentKey: 0, // Key to force component re-rendering
};


