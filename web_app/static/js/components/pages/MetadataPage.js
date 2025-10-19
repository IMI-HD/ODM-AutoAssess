export default {
  name: 'MetadataPage',
  template: `
    <div class="modern-home-page">
      <!-- Enhanced Header Section -->
      <div class="modern-header-section mb-6">
        <div class="d-flex align-center justify-space-between">
          <div class="header-content">
            <div class="d-flex align-center mb-2">
              <div class="header-icon-container mr-3">
                <v-icon class="header-icon" size="32">mdi-form-select</v-icon>
              </div>
              <div>
                <h1 class="header-title">
                  Metadata Management<span v-if="isAuthenticated && currentProjectName" class="project-name-inline"> ({{ currentProjectName }})</span>
                </h1>
                <p class="header-subtitle">Explore and manage your ODM metadata structure</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Metadata Content Section -->
      <div class="metadata-content-section">
        <v-card class="modern-stats-card" elevation="0">
          <v-card-text class="pa-6">
            <!-- Empty State: No ODM File Uploaded -->
            <empty-state
              v-if="!odmInfo || !odmInfo.fileOID"
              icon="mdi-upload"
              title="No ODM File Uploaded"
              description="Please upload an ODM file first to start working with metadata."
              button-text="GO TO UPLOAD"
              @button-click="$emit('go-to-upload')"
            ></empty-state>

            <!-- Metadata Content: Show only when ODM file is loaded -->
            <div v-if="odmInfo && odmInfo.fileOID">
              <!-- Tab Header with Background -->
              <div class="modern-tab-header">
                <v-tabs 
                  :value="metadataMainTab" 
                  @change="$emit('update:metadata-main-tab', $event)" 
                  background-color="transparent" 
                  color="primary" 
                  slider-color="primary"
                  class="px-4"
                >
                  <v-tab class="modern-tab">
                    <v-icon left size="20">mdi-file-tree</v-icon>
                    Tree View
                  </v-tab>
                  <v-tab class="modern-tab">
                    <v-icon left size="20">mdi-table-eye</v-icon>
                    Metadata View
                  </v-tab>
                  <v-tab class="modern-tab">
                    <v-icon left size="20">mdi-pencil-outline</v-icon>
                    Metadata Redefinition
                  </v-tab>
                </v-tabs>
              </div>
              
              <!-- Tab Content with Padding -->
              <div class="modern-tab-content-wrapper">
                <v-tabs-items :value="metadataMainTab" @change="$emit('update:metadata-main-tab', $event)" class="modern-tab-content">
                <!-- Tab 1: Tree View -->
                <v-tab-item>
                  <svg-viewer
                    :svg-content="svgContent"
                    :loading-svg="loadingSvg"
                    :svg-error="svgError"
                    :svg-loaded="svgLoaded"
                    :project-id="currentProject ? currentProject.id : null"
                    @load-svg="$emit('load-svg')"
                    @zoom-in="$emit('zoom-in')"
                    @zoom-out="$emit('zoom-out')"
                    @reset-zoom="$emit('reset-zoom')"
                    @download-png="$emit('download-png')"
                    @download-svg="$emit('download-svg')"
                  ></svg-viewer>
                </v-tab-item>
                
                <!-- Tab 2: JSON View -->
                <v-tab-item>
                  <json-metadata-viewer
                    :json-metadata="jsonMetadata"
                    :loading-json-metadata="loadingJsonMetadata"
                    :stats="stats"
                    :selected-language="selectedLanguage"
                    :changing-language="changingLanguage"
                    @update:selected-language="$emit('update:selected-language', $event)"
                    @change-language="$emit('change-language')"
                    @download-json="$emit('download-json', $event)"
                    @navigate-to-panel="$emit('navigate-to-panel', $event)"
                  ></json-metadata-viewer>
                </v-tab-item>
                
                <!-- Tab 3: Metadata Redefinition -->
                <v-tab-item>
                  <v-tabs :value="metadataRedefTab" @change="$emit('update:metadata-redef-tab', $event)" background-color="transparent" color="success" slider-color="success">
                    <v-tab class="modern-subtab success--text">
                      <v-icon left size="18">mdi-function</v-icon>
                      Methods Redefinition
                    </v-tab>
                    <v-tab class="modern-subtab error--text">
                      <v-icon left size="18">mdi-alert-circle-outline</v-icon>
                      Conditions Redefinition
                    </v-tab>
                  </v-tabs>
                  
                  <v-tabs-items :value="metadataRedefTab" @change="$emit('update:metadata-redef-tab', $event)">
                    <!-- Methods Redefinition Tab -->
                    <v-tab-item>
                      <metadata-definition-table
                        title="Methods"
                        :data="methodsData"
                        :loading="loadingMethodsData"
                        :error="methodsError"
                        type="methods"
                        @refresh="$emit('refresh-metadata-definitions', 'methods')"
                        @edit-item="$emit('edit-metadata-item', $event, 'methods')"
                      ></metadata-definition-table>
                    </v-tab-item>
                    
                    <!-- Conditions Redefinition Tab -->
                    <v-tab-item>
                      <metadata-definition-table
                        title="Conditions"
                        :data="conditionsData"
                        :loading="loadingConditionsData"
                        :error="conditionsError"
                        type="conditions"
                        @refresh="$emit('refresh-metadata-definitions', 'conditions')"
                        @edit-item="$emit('edit-metadata-item', $event, 'conditions')"
                      ></metadata-definition-table>
                    </v-tab-item>
                  </v-tabs-items>
                </v-tab-item>
              </v-tabs-items>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </div>
    </div>
  `,
  components: {
    'svg-viewer': () => import('../shared/SvgViewer.js'),
    'json-metadata-viewer': () => import('../shared/JsonMetadataViewer.js'),
    'metadata-definition-table': () => import('../shared/MetadataDefinitionTable.js'),
    'empty-state': () => import('../shared/EmptyState.js')
  },
  props: {
    odmInfo: Object,
    metadataMainTab: Number,
    metadataRedefTab: Number,
    svgContent: String,
    loadingSvg: Boolean,
    svgError: String,
    svgLoaded: Boolean,
    jsonMetadata: Object,
    loadingJsonMetadata: Boolean,
    stats: Object,
    selectedLanguage: String,
    changingLanguage: Boolean,
    methodsData: Array,
    loadingMethodsData: Boolean,
    methodsError: String,
    conditionsData: Array,
    loadingConditionsData: Boolean,
    conditionsError: String,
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
        if (newProject !== oldProject) {
          console.log('MetadataPage: Project changed from', oldProject?.project_name, 'to', newProject?.project_name);
        }
      },
      deep: true
    },
    odmInfo: {
      handler(newOdmInfo, oldOdmInfo) {
        if (newOdmInfo !== oldOdmInfo) {
          console.log('MetadataPage: ODM info changed');
        }
      },
      deep: true
    }
  }
}
