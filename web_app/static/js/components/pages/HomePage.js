/*
 * ODM-AutoAssess - Automated ODM Validation Platform
 * Copyright (c) 2025 Heidelberg University Medical Informatics - ODM-AutoAssess Team
 * 
 * MIT License - see LICENSE file for details
 */

export default {
  name: 'HomePage',
  props: {
    darkMode: Boolean,
    odmInfo: Object,
    stats: Object,
    isAuthenticated: Boolean,
    currentUser: Object,
    userProjects: Array,
    currentProject: Object,
    isUploading: Boolean,
    uploadProgress: Number,
    uploadError: String,
    uploadSuccess: Boolean,
    isLoadingProject: Boolean
  },
  components: {
    // SimplifiedUpload component removed - now using navigation to add-project page
  },
  template: `
    <div class="modern-home-page">
      <!-- Enhanced Header Section -->
      <div class="modern-header-section mb-6">
        <div class="d-flex align-center justify-space-between">
          <div class="header-content">
            <div class="d-flex align-center mb-2">
              <div class="header-icon-container mr-3">
                <v-icon class="header-icon" size="32">mdi-view-dashboard</v-icon>
              </div>
              <div>
                <h1 class="header-title">
                  Dashboard<span v-if="currentProjectName" class="project-name-inline"> ({{ currentProjectName }})</span>
                </h1>
                <p class="header-subtitle">ODM Clinical Data Management</p>
              </div>
            </div>
          </div>
          
          <!-- Quick Actions -->
          <div class="quick-actions" v-if="hasData">
            <v-btn 
              color="primary" 
              outlined 
              class="mr-2 modern-btn"
              @click="$emit('navigate-to-page', 'metadata')"
            >
              <v-icon left small>mdi-form-select</v-icon>
              View Metadata
            </v-btn>
            <v-btn 
              color="success" 
              class="modern-btn"
              @click="$emit('navigate-to-page', 'test-cases')"
            >
              <v-icon left small>mdi-test-tube</v-icon>
              Generate Tests
            </v-btn>
          </div>
        </div>
      </div>
      
      <!-- Modern Upload Section - Show only when no ODM file -->
      <!-- COMMENTED OUT: Upload functionality moved to AddProjectPage
      <div v-if="!hasData" class="upload-section">
        <modern-upload
          @upload-success="handleUploadSuccess"
          @upload-data="handleUploadData"
          @navigate-to-about="$emit('navigate-to-page', 'about')"
        ></modern-upload>
      </div>
      -->
      
      <!-- Modern Upload Section - Show when no ODM file and no projects for authenticated users -->
      <div v-if="!hasData && isAuthenticated && (!userProjects || userProjects.length === 0)" class="upload-section">
        <v-card class="text-center pa-8 mb-6" elevation="0">
          <v-btn
            fab
            large
            color="primary"
            class="mb-4"
            @click="$emit('navigate-to-page', 'add-project')"
          >
            <v-icon size="32">mdi-plus</v-icon>
          </v-btn>
          <h2 class="text-h4 mb-2">Welcome! Let&apos;s get started</h2>
          <p class="text-body-1 text--secondary mb-6">
            You don&apos;t have any projects yet. Click the + button above to create your first project.
          </p>
        </v-card>
      </div>
      
      <!-- Loading Message - Show while auto-loading first project -->
      <div v-if="(!hasData && isAuthenticated && userProjects && userProjects.length > 0) || isLoadingProject" class="loading-section">
        <v-card class="text-center pa-8" elevation="0">
          <v-progress-circular
            indeterminate
            color="primary"
            size="64"
            class="mb-4"
          ></v-progress-circular>
          <h2 class="text-h5 mb-2">Loading Project</h2>
          <p class="text-body-1 text--secondary mb-4">
            Loading your project data...
          </p>
        </v-card>
      </div>


      
      <!-- Data Dashboard Section - Show only when ODM file is loaded -->
      <div v-if="hasData" class="data-dashboard">
        <!-- Enhanced Statistics Overview -->
        <div class="statistics-section mb-6">
          <div class="section-header mb-4">
            <h2 class="section-title">
              <v-icon class="section-icon mr-2" color="primary">mdi-chart-line</v-icon>
              Data Overview
            </h2>
          </div>
          
          <v-card class="modern-stats-card" elevation="0">
            <v-card-text class="pa-6">
              <statistics-cards 
                :stats="stats"
                @navigate-to-metadata="handleNavigateToMetadata"
              ></statistics-cards>
            </v-card-text>
          </v-card>
        </div>
        
        <!-- Enhanced Metadata & Information Cards -->
        <div class="details-section">
          <div class="section-header mb-4">
            <h2 class="section-title">
              <v-icon class="section-icon mr-2" color="secondary">mdi-information</v-icon>
              File Details
            </h2>
          </div>
          
          <v-row class="modern-details-grid">
            <v-col cols="12" lg="6" class="d-flex">
              <div class="modern-card-wrapper">
                <metadata-structure-card 
                  :odm-info="odmInfo"
                  @show-metadata-dialog="$emit('show-metadata-dialog')"
                  class="flex-grow-1 modern-detail-card"
                />
              </div>
            </v-col>
            
            <v-col cols="12" lg="6" class="d-flex">
              <div class="modern-card-wrapper">
                <odm-info-card 
                  :odm-info="odmInfo"
                  class="flex-grow-1 modern-detail-card"
                />
              </div>
            </v-col>
          </v-row>
        </div>
        
        <!-- Quick Actions Footer -->
        <div class="actions-section mt-6">
          <v-card class="modern-actions-card" elevation="0">
            <v-card-text class="pa-6">
              <div class="d-flex align-center justify-space-between">
                <div>
                  <h3 class="actions-title mb-1">Ready to analyze your data?</h3>
                  <p class="actions-subtitle mb-0">Explore metadata structure or generate automated test cases</p>
                </div>
                <div class="actions-buttons">
                  <v-btn 
                    color="primary" 
                    class="mr-3 modern-action-btn"
                    @click="$emit('navigate-to-page', 'metadata')"
                  >
                    <v-icon left>mdi-form-textbox</v-icon>
                    Explore Metadata
                  </v-btn>
                  <v-btn 
                    color="success" 
                    outlined
                    class="modern-action-btn"
                    @click="$emit('navigate-to-page', 'test-cases')"
                  >
                    <v-icon left>mdi-auto-fix</v-icon>
                    Generate Tests
                  </v-btn>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </div>
      </div>

    </div>
  `,
  components: {
    // COMMENTED OUT: Upload functionality moved to AddProjectPage
    // 'modern-upload': () => import('../shared/ModernUpload.js'),
    'statistics-cards': () => import('../shared/StatisticsCards.js'),
    'metadata-structure-card': () => import('../shared/MetadataStructureCard.js'),
    'odm-info-card': () => import('../shared/OdmInfoCard.js')
  },
  props: {
    odmInfo: {
      type: Object,
      default: () => ({})
    },
    stats: {
      type: Object,
      default: () => ({})
    },
    darkMode: Boolean,
    isAuthenticated: Boolean,
    currentUser: Object,
    currentProject: Object,
    userProjects: {
      type: Array,
      default: () => []
    }
    // COMMENTED OUT: Upload-related props moved to AddProjectPage
    // isUploading: Boolean,
    // uploadProgress: Number,
    // uploadError: String,
    // uploadSuccess: Boolean
  },
  updated() {
    console.log('HomePage updated with props:', {
      odmInfo: this.odmInfo,
      currentProject: this.currentProject,
      hasData: this.hasData
    });
  },
  mounted() {
    console.log('HomePage mounted with props:', {
      odmInfo: this.odmInfo,
      currentProject: this.currentProject,
      hasData: this.hasData
    });
  },
  computed: {
    hasData() {
      const result = this.odmInfo && this.odmInfo.fileOID && this.odmInfo.fileOID.trim() !== '';
      console.log('HomePage hasData check:', {
        odmInfo: this.odmInfo,
        fileOID: this.odmInfo?.fileOID,
        result: result
      });
      return result;
    },
    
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
            project.project_name === this.odmInfo.studyName
          );
          if (matchingProject) {
            return matchingProject.project_name;
          }
        }
        
        // Fallback: return the most recent project (first in sorted list)
        return this.userProjects[0].project_name;
      }
      
      // Last resort: use study name from ODM info (but this might be filename)
      if (this.odmInfo && this.odmInfo.studyName) {
        return this.odmInfo.studyName;
      }
      
      return null;
    }
  },
  watch: {
    currentProject: {
      handler(newProject, oldProject) {
        if (newProject !== oldProject) {
          console.log('HomePage: Project changed from', oldProject?.project_name, 'to', newProject?.project_name);
        }
      },
      deep: true
    },
    odmInfo: {
      handler(newOdmInfo, oldOdmInfo) {
        if (newOdmInfo !== oldOdmInfo) {
          console.log('HomePage: ODM info changed');
        }
      },
      deep: true
    }
  },
  methods: {
    handleNavigateToMetadata(navigationData) {
      console.log('HomePage handling navigation to metadata:', navigationData);
      
      // Navigate to metadata page with specific panel
      this.$emit('navigate-to-page', 'metadata');
      
      // Wait a tick for the page to load, then navigate to the panel
      this.$nextTick(() => {
        console.log('HomePage emitting navigate-to-panel:', navigationData.panel);
        this.$emit('navigate-to-panel', navigationData.panel);
      });
    }
  }
}
