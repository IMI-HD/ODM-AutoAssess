export default {
  name: 'DocumentationPage',
  template: `
    <div class="modern-home-page">
      <!-- Modern Header Section -->
      <div class="modern-header-section">
        <div class="header-content">
          <div class="d-flex align-center mb-3">
            <div class="header-icon-container mr-4">
              <v-icon class="header-icon" size="28">mdi-file-document-multiple</v-icon>
            </div>
            <div>
              <h1 class="header-title">
                Documentation & Export<span v-if="isAuthenticated && currentProjectName" class="project-name-inline"> ({{ currentProjectName }})</span>
              </h1>
              <p class="header-subtitle">Download your ODM analysis in various professional formats</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Documentation Content Section -->
      <div class="documentation-content-section">
        <v-card class="modern-stats-card" elevation="0">
          <v-card-text class="pa-6">
            <!-- Empty State: No ODM File Uploaded -->
            <empty-state
              v-if="!odmInfo || !odmInfo.fileOID"
              icon="mdi-upload"
              title="No ODM File Uploaded"
              description="Please upload an ODM file first to start working with test cases."
              button-text="GO TO UPLOAD"
              @button-click="$emit('go-to-upload')"
            ></empty-state>

            <!-- Documentation Content: Show only when ODM file is loaded -->
            <div v-if="odmInfo && odmInfo.fileOID">
          <!-- Export Format Section -->
          <div class="section-header mb-4">
            <h2 class="section-title">
              <v-icon class="section-icon mr-2" color="primary">mdi-format-list-bulleted</v-icon>
              Choose Export Format
            </h2>
          </div>

        <!-- Export Cards -->
        <v-row>
          <!-- HTML Export -->
          <v-col cols="12" md="4">
            <v-card 
              class="export-card" 
              elevation="4"
              :class="{ 'selected-format': selectedFormat === 'html' }"
              @click="selectFormat('html')"
            >
              <v-card-title class="justify-center">
                <v-icon large color="orange" class="mr-2">mdi-language-html5</v-icon>
                HTML
              </v-card-title>
              <v-card-text class="text-center">
                <p class="text-body-1 mb-3">
                  Interactive web documentation with search functionality
                </p>
                <v-chip color="orange" text-color="white" small>
                  <v-icon left small>mdi-web</v-icon>
                  Web-optimized
                </v-chip>
              </v-card-text>
            </v-card>
          </v-col>

          <!-- PDF Export -->
          <v-col cols="12" md="4">
            <v-card 
              class="export-card" 
              elevation="4"
              :class="{ 'selected-format': selectedFormat === 'pdf' }"
              @click="selectFormat('pdf')"
            >
              <v-card-title class="justify-center">
                <v-icon large color="red" class="mr-2">mdi-file-pdf-box</v-icon>
                PDF
              </v-card-title>
              <v-card-text class="text-center">
                <p class="text-body-1 mb-3">
                  Professional documentation for archiving and printing
                </p>
                <v-chip color="red" text-color="white" small>
                  <v-icon left small>mdi-printer</v-icon>
                  Print-ready
                </v-chip>
              </v-card-text>
            </v-card>
          </v-col>

          <!-- Word Export -->
          <v-col cols="12" md="4">
            <v-card 
              class="export-card" 
              elevation="4"
              :class="{ 'selected-format': selectedFormat === 'word' }"
              @click="selectFormat('word')"
            >
              <v-card-title class="justify-center">
                <v-icon large color="blue" class="mr-2">mdi-file-word-box</v-icon>
                Word
              </v-card-title>
              <v-card-text class="text-center">
                <p class="text-body-1 mb-3">
                  Editable documentation for further processing
                </p>
                <v-chip color="blue" text-color="white" small>
                  <v-icon left small>mdi-pencil</v-icon>
                  Editable
                </v-chip>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <!-- Content Selection -->
        <v-row class="mt-6" v-if="selectedFormat">
          <v-col cols="12">
            <v-card elevation="3">
              <v-card-title class="primary white--text">
                <v-icon left color="white">mdi-format-list-checks</v-icon>
                Select Content for {{ selectedFormat.toUpperCase() }} Export
              </v-card-title>
              
              <v-card-text class="pa-6">
                <v-row>
                  <v-col cols="12" md="6">
                    <h3 class="text-h6 mb-4">
                      <v-icon left color="primary">mdi-content-copy</v-icon>
                      Available Content
                    </h3>
                    
                    <v-list>
                      <v-list-item 
                        v-for="option in exportOptions" 
                        :key="option.value"
                        @click="selectedOption = option.value"
                        :class="{ 'selected-option': selectedOption === option.value }"
                      >
                        <v-list-item-action>
                          <v-radio-group v-model="selectedOption" hide-details>
                            <v-radio :value="option.value"></v-radio>
                          </v-radio-group>
                        </v-list-item-action>
                        
                        <v-list-item-content>
                          <v-list-item-title class="d-flex align-center">
                            <v-icon :color="option.color" class="mr-2">{{ option.icon }}</v-icon>
                            {{ option.title }}
                          </v-list-item-title>
                          <v-list-item-subtitle>
                            {{ option.description }}
                          </v-list-item-subtitle>
                        </v-list-item-content>
                        
                        <v-list-item-action>
                          <v-chip 
                            :color="option.color" 
                            text-color="white" 
                            x-small
                          >
                            {{ option.size }}
                          </v-chip>
                        </v-list-item-action>
                      </v-list-item>
                    </v-list>
                  </v-col>
                  
                  <v-col cols="12" md="6">
                    <h3 class="text-h6 mb-4">
                      <v-icon left color="primary">mdi-eye</v-icon>
                      Preview
                    </h3>
                    
                    <v-card outlined class="preview-card">
                      <v-card-text>
                        <div v-if="selectedOption" class="text-center">
                          <v-icon size="64" :color="getSelectedOptionData().color" class="mb-3">
                            {{ getSelectedOptionData().icon }}
                          </v-icon>
                          <h4 class="text-h6 mb-2">{{ getSelectedOptionData().title }}</h4>
                          <p class="text-body-2 mb-3">{{ getSelectedOptionData().description }}</p>
                          
                          <v-divider class="my-3"></v-divider>
                          
                          <div class="preview-details">
                            <v-row dense>
                              <v-col cols="6">
                                <strong>Format:</strong> {{ selectedFormat.toUpperCase() }}
                              </v-col>
                              <v-col cols="6">
                                <strong>Size:</strong> {{ getSelectedOptionData().size }}
                              </v-col>
                              <v-col cols="6">
                                <strong>Pages:</strong> {{ getSelectedOptionData().pages }}
                              </v-col>
                              <v-col cols="6">
                                <strong>Language:</strong> {{ selectedLanguage || 'Default' }}
                              </v-col>
                            </v-row>
                          </div>
                        </div>
                        <div v-else class="text-center text--secondary">
                          <v-icon size="48" color="grey">mdi-file-outline</v-icon>
                          <p class="mt-2">Select content to preview</p>
                        </div>
                      </v-card-text>
                    </v-card>

                    <!-- Compact Download Section -->
                    <v-card v-if="selectedFormat && selectedOption" outlined class="download-compact mt-4" elevation="1">
                      <v-card-text class="pa-3">
                        <div class="d-flex align-center justify-space-between">
                          <div class="download-info-compact">
                            <div class="text-subtitle-2 font-weight-medium primary--text mb-1">
                              <v-icon small color="primary" class="mr-1">mdi-download</v-icon>
                              Ready to Download
                            </div>
                            <div class="text-caption grey--text text--darken-1">
                              {{ getSelectedOptionData().title }} - {{ selectedFormat.toUpperCase() }}
                            </div>
                          </div>
                          <v-btn
                            color="primary"
                            :loading="downloading"
                            :disabled="!odmInfo.fileOID"
                            @click="downloadFile"
                            class="download-btn-compact"
                          >
                            <v-icon left small>mdi-download</v-icon>
                            Download
                          </v-btn>
                        </div>
                        <div v-if="!odmInfo.fileOID" class="mt-2">
                          <v-chip color="warning" text-color="white" x-small>
                            <v-icon left x-small>mdi-alert</v-icon>
                            Please upload an ODM file first
                          </v-chip>
                        </div>
                      </v-card-text>
                    </v-card>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>



        <!-- Recent Downloads -->
        <v-row class="mt-6" v-if="recentDownloads.length > 0">
          <v-col cols="12">
            <v-card elevation="2">
              <v-card-title>
                <v-icon left color="primary">mdi-history</v-icon>
                Recent Downloads
              </v-card-title>
              
              <v-card-text>
                <v-list>
                  <v-list-item 
                    v-for="(download, index) in recentDownloads" 
                    :key="index"
                  >
                    <v-list-item-icon>
                      <v-icon :color="download.color">{{ download.icon }}</v-icon>
                    </v-list-item-icon>
                    
                    <v-list-item-content>
                      <v-list-item-title>{{ download.title }}</v-list-item-title>
                      <v-list-item-subtitle>{{ download.timestamp }}</v-list-item-subtitle>
                    </v-list-item-content>
                    
                    <v-list-item-action>
                      <v-chip small :color="download.format === 'PDF' ? 'red' : download.format === 'HTML' ? 'orange' : 'blue'" text-color="white">
                        {{ download.format }}
                      </v-chip>
                    </v-list-item-action>
                  </v-list-item>
                </v-list>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
            </div>
          </v-card-text>
        </v-card>
      </div>
    </div>
  `,
  components: {
    'empty-state': () => import('../shared/EmptyState.js')
  },
  props: {
    odmInfo: Object,
    selectedLanguage: String,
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
          console.log('DocumentationPage: Project changed from', oldProject?.project_name, 'to', newProject?.project_name);
        }
      },
      deep: true
    },
    odmInfo: {
      handler(newOdmInfo, oldOdmInfo) {
        if (newOdmInfo !== oldOdmInfo) {
          console.log('DocumentationPage: ODM info changed');
        }
      },
      deep: true
    }
  },
  data() {
    return {
      selectedFormat: null,
      selectedOption: null,
      downloading: false,
      recentDownloads: [],
      exportOptions: [
        {
          value: 'onlyMetadata',
          title: 'Metadata Only',
          description: 'Basic ODM structure and definitions',
          icon: 'mdi-database-outline',
          color: 'blue',
          size: '~2MB',
          pages: '15-25'
        },
        {
          value: 'MetaData&TestCases',
          title: 'Metadata & Test Cases',
          description: 'Complete documentation with generated test cases',
          icon: 'mdi-file-document-multiple',
          color: 'green',
          size: '~5MB',
          pages: '30-50'
        },
        {
          value: 'newDefinition&TestCases',
          title: 'New Definitions & Test Cases',
          description: 'Updated definitions with recalculated test cases',
          icon: 'mdi-file-refresh',
          color: 'orange',
          size: '~4MB',
          pages: '25-40'
        },
        {
          value: 'All above',
          title: 'Everything Combined',
          description: 'Complete documentation with all available content',
          icon: 'mdi-file-star',
          color: 'purple',
          size: '~8MB',
          pages: '50-80'
        },
        {
          value: 'Log report',
          title: 'Calculation Report',
          description: 'Detailed logs and calculation steps',
          icon: 'mdi-calculator',
          color: 'teal',
          size: '~1MB',
          pages: '10-20'
        },
        {
          value: 'metadataTreeView',
          title: 'Metadata Tree View',
          description: 'Hierarchical representation of ODM structure (SVG)',
          icon: 'mdi-file-tree',
          color: 'indigo',
          size: '~500KB',
          pages: '1 SVG'
        }
      ]
    }
  },
  methods: {
    selectFormat(format) {
      this.selectedFormat = format;
      this.selectedOption = null; // Reset option when format changes
    },
    
    getSelectedOptionData() {
      return this.exportOptions.find(option => option.value === this.selectedOption) || {};
    },
    
    async downloadFile() {
      if (!this.selectedFormat || !this.selectedOption) return;
      
      this.downloading = true;
      
      try {
        // Create form data with correct parameter names
        const formData = new FormData();
        formData.append('file_type', this.selectedFormat);
        formData.append('option_type', this.selectedOption);
        
        // Add project_id if we have a current project
        if (this.currentProject && this.currentProject.id) {
          formData.append('project_id', this.currentProject.id);
        }
        
        console.log('Downloading:', {
          file_type: this.selectedFormat,
          option_type: this.selectedOption,
          project_id: this.currentProject ? this.currentProject.id : null
        });
        
        // Make download request
        const response = await fetch('/download_file', {
          method: 'POST',
          body: formData
        });
        
        if (response.ok) {
          // Get filename from response headers or create one
          const contentDisposition = response.headers.get('Content-Disposition');
          let filename = `ODM_Documentation_${this.selectedOption}.${this.selectedFormat}`;
          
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
            throw new Error('Downloaded file is empty. Please check if the content exists.');
          }
          
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          
          // Add to recent downloads
          this.addToRecentDownloads();
          
          // Show success message
          this.showSuccessMessage('Download started successfully!');
        } else {
          const errorText = await response.text();
          throw new Error(`Download failed: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.error('Download error:', error);
        this.showErrorMessage('Download error: ' + error.message);
      } finally {
        this.downloading = false;
      }
    },
    
    addToRecentDownloads() {
      const optionData = this.getSelectedOptionData();
      const download = {
        title: optionData.title,
        format: this.selectedFormat.toUpperCase(),
        icon: optionData.icon,
        color: optionData.color,
        timestamp: new Date().toLocaleString('en-US')
      };
      
      this.recentDownloads.unshift(download);
      
      // Keep only last 5 downloads
      if (this.recentDownloads.length > 5) {
        this.recentDownloads = this.recentDownloads.slice(0, 5);
      }
    },
    
    showSuccessMessage(message) {
      // Create a simple success notification
      const notification = document.createElement('div');
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4caf50;
        color: white;
        padding: 16px 24px;
        border-radius: 4px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        font-family: Roboto, sans-serif;
      `;
      notification.innerHTML = `
        <div style="display: flex; align-items: center;">
          <span style="margin-right: 8px;">✅</span>
          ${message}
        </div>
      `;
      
      document.body.appendChild(notification);
      
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 3000);
    },
    
    showErrorMessage(message) {
      // Create a simple error notification
      const notification = document.createElement('div');
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f44336;
        color: white;
        padding: 16px 24px;
        border-radius: 4px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        font-family: Roboto, sans-serif;
      `;
      notification.innerHTML = `
        <div style="display: flex; align-items: center;">
          <span style="margin-right: 8px;">❌</span>
          ${message}
        </div>
      `;
      
      document.body.appendChild(notification);
      
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 5000);
    }
  }
}
