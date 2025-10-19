export default {
  name: 'TestCasesPage',
  template: `
    <div class="modern-home-page">
      <!-- Enhanced Header Section -->
      <div class="modern-header-section mb-6">
        <div class="d-flex align-center justify-space-between">
          <div class="header-content">
            <div class="d-flex align-center mb-2">
              <div class="header-icon-container mr-3">
                <v-icon class="header-icon" size="32">mdi-format-list-checks</v-icon>
              </div>
              <div>
                <h1 class="header-title">
                  Test Cases Management<span v-if="isAuthenticated && currentProjectName" class="project-name-inline"> ({{ currentProjectName }})</span>
                </h1>
                <p class="header-subtitle">Generate, execute, and manage automated test cases</p>
              </div>
            </div>
          </div>
          
          <!-- Quick Actions for Test Cases -->
          <div class="quick-actions" v-if="odmInfo.fileOID && (hasTestCases || recalculatedTestCases)">
            <v-btn 
              color="success" 
              outlined 
              class="mr-2 modern-btn"
              :loading="testRunning"
              :disabled="testButtonDisabled"
              @click="$emit('run-selenium-tests')"
            >
              <v-icon left small>mdi-play</v-icon>
              Run Tests (in IMI-EDC)
            </v-btn>
            <v-btn 
              color="info" 
              class="modern-btn"
              :disabled="allureButtonDisabled"
              @click="$emit('run-allure-server')"
            >
              <v-icon left small>mdi-chart-line</v-icon>
              View Report
            </v-btn>
          </div>
        </div>
      </div>
      
      <!-- Test Cases Content Section -->
      <div class="testcases-content-section">
        <v-card class="modern-stats-card" elevation="0">
          <v-card-text class="pa-6">
            <!-- Test Cases Controls -->
            <test-cases-controls
          v-if="odmInfo.fileOID"
          :num-test-cases="numTestCases"
          :use-ai="useAi"
          :generating-test-cases="generatingTestCases"
          :test-running="testRunning"
          :generating-report="generatingReport"
          :test-button-disabled="testButtonDisabled"
          :allure-button-disabled="allureButtonDisabled"
          :test-cases-error="testCasesError"
          :has-test-cases="hasTestCases"
          :recalculating-test-cases="recalculatingTestCases"
          @generate-test-cases="$emit('generate-test-cases', $event)"
          @recalculate-test-cases="$emit('recalculate-test-cases')"
          @run-selenium-tests="$emit('run-selenium-tests')"
          @run-allure-server="$emit('run-allure-server')"
          @update:num-test-cases="$emit('update:num-test-cases', $event)"
          @update:use-ai="$emit('update:use-ai', $event)"
        ></test-cases-controls>
        
        <!-- Test Cases Tabs -->
        <test-cases-tabs
          v-if="(hasTestCases || recalculatedTestCases) && odmInfo.fileOID"
          :test-cases-tab="testCasesTab"
          :test-cases-data="testCasesData"
          :recalculated-test-cases="recalculatedTestCases"
          :has-test-cases="hasTestCases"
          :log-content="logContent"
          :logs-loading="logsLoading"
          :logs-error="logsError"
          :generation-method="generationMethod"
          @update:test-cases-tab="$emit('update:test-cases-tab', $event)"
          @show-item-details="$emit('show-item-details', $event)"
          @refresh-logs="$emit('refresh-logs')"
          @download-logs="$emit('download-logs')"
          @clear-logs="$emit('clear-logs')"
        ></test-cases-tabs>
        
        <!-- Empty State: No ODM File Uploaded -->
        <empty-state
          v-if="!odmInfo.fileOID"
          icon="mdi-upload"
          title="No ODM File Uploaded"
          description="Please upload an ODM file first to start working with test cases."
          button-text="GO TO UPLOAD"
          @button-click="$emit('go-to-upload')"
        ></empty-state>
        
        <!-- Empty State: ODM File Uploaded but No Test Cases Generated -->
        <empty-state
          v-if="odmInfo.fileOID && !hasTestCases && !recalculatedTestCases && !generatingTestCases"
          icon="mdi-file-document-plus"
          title="No Test Cases Generated"
          description="Your ODM file has been uploaded successfully. Click 'Generate Test Cases' above to create test cases based on your metadata."
          button-text="GENERATE TEST CASES"
          @button-click="$emit('generate-test-cases', { numTestCases, useAi })"
        ></empty-state>
          </v-card-text>
        </v-card>
      </div>
    </div>
  `,
  components: {
    'test-cases-controls': () => import('../shared/TestCasesControls.js'),
    'test-cases-tabs': () => import('../shared/TestCasesTabs.js'),
    'empty-state': () => import('../shared/EmptyState.js')
  },
  props: {
    odmInfo: Object,
    numTestCases: Number,
    generatingTestCases: Boolean,
    testRunning: Boolean,
    generatingReport: Boolean,
    testButtonDisabled: Boolean,
    allureButtonDisabled: Boolean,
    testCasesError: String,
    hasTestCases: Boolean,
    recalculatedTestCases: Array,
    testCasesTab: Number,
    testCasesData: Array,
    logContent: String,
    logsLoading: Boolean,
    logsError: String,
    generationMethod: String, // 'llm', 'rule-based', or null
    currentProject: Object,
    userProjects: Array,
    isAuthenticated: Boolean
  },
  computed: {
    currentProjectName() {
      // First priority: currentProject (from loaded project data)
      if (this.currentProject && this.currentProject.project_name) {
        return this.currentProject.project_name;
      }
      
      // Second priority: Find the active project from userProjects
      // Look for a project that matches current loaded data
      if (this.userProjects && this.userProjects.length > 0) {
        // If we have ODM info, try to find matching project by ODM filename
        if (this.odmInfo && this.odmInfo.fileOID) {
          const matchingProject = this.userProjects.find(project => 
            project.odm_filename === this.odmInfo.fileOID || 
            (project.odm_filename && this.odmInfo.fileOID.includes(project.odm_filename))
          );
          if (matchingProject) {
            return matchingProject.project_name;
          }
        }
        
        // Fallback: Return the first project if no match found
        return this.userProjects[0].project_name;
      }
      
      // Third priority: Use ODM filename as fallback
      if (this.odmInfo && this.odmInfo.fileOID) {
        return this.odmInfo.fileOID;
      }
      
      return null;
    }
  },
  watch: {
    currentProject: {
      handler(newProject, oldProject) {
        // Reset component state when project changes
        if (newProject !== oldProject) {
          console.log('TestCasesPage: Project changed, resetting state');
          // The component will re-render due to the key in the parent template
        }
      },
      deep: true
    }
  }
}
