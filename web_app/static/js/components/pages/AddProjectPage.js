export default {
  name: 'AddProjectPage',
  template: `
    <div class="add-project-page">
      <!-- Centered Content Container -->
      <div class="add-project-container">
        <!-- Page Header -->
        <div class="page-header text-center mb-8">
          <div class="header-icon-wrapper mb-4">
            <v-icon size="48" color="primary">mdi-plus-circle-outline</v-icon>
          </div>
          <h1 class="display-1 font-weight-light mb-2">Create New Project</h1>
          <p class="text-h6 font-weight-light text--secondary mb-0">
            Set up your ODM analysis project in just a few steps
          </p>
        </div>

        <!-- Main Creation Card -->
        <v-card class="creation-card elevation-8" max-width="800">
          <v-card-text class="pa-8">
            <!-- Step Indicator -->
            <div class="step-indicator mb-6">
              <div class="d-flex align-center justify-center">
                <div class="step-item" :class="{ 'active': currentStep >= 1, 'completed': currentStep > 1 }">
                  <div class="step-circle">
                    <v-icon v-if="currentStep > 1" size="16">mdi-check</v-icon>
                    <span v-else>1</span>
                  </div>
                  <span class="step-label">Project Info</span>
                </div>
                <div class="step-line" :class="{ 'active': currentStep > 1 }"></div>
                <div class="step-item" :class="{ 'active': currentStep >= 2, 'completed': currentStep > 2 }">
                  <div class="step-circle">
                    <v-icon v-if="currentStep > 2" size="16">mdi-check</v-icon>
                    <span v-else>2</span>
                  </div>
                  <span class="step-label">Upload File</span>
                </div>
                <div class="step-line" :class="{ 'active': currentStep > 2 }"></div>
                <div class="step-item" :class="{ 'active': currentStep >= 3 }">
                  <div class="step-circle">3</div>
                  <span class="step-label">Create</span>
                </div>
              </div>
            </div>

            <!-- Step 1: Project Information -->
            <div v-if="currentStep === 1" class="step-content">
              <div class="step-header mb-6">
                <h2 class="text-h4 font-weight-light mb-2">Project Details</h2>
                <p class="text-body-1 text--secondary">Enter basic information about your project</p>
              </div>
              
              <v-form ref="projectForm" v-model="projectFormValid">
                <v-text-field
                  v-model="projectName"
                  label="Project Name"
                  placeholder="e.g., Clinical Study PROTO-001"
                  outlined
                  :rules="[rules.required, rules.minLength, rules.unique]"
                  hint="Must be unique and at least 3 characters long"
                  persistent-hint
                  class="mb-4"
                  autofocus
                >
                  <template v-slot:prepend-inner>
                    <v-icon color="primary">mdi-folder-text-outline</v-icon>
                  </template>
                </v-text-field>
                
                <v-textarea
                  v-model="projectDescription"
                  label="Description (Optional)"
                  placeholder="Brief description of your project objectives and scope"
                  outlined
                  rows="4"
                  counter="250"
                  :rules="[rules.maxLength]"
                >
                  <template v-slot:prepend-inner>
                    <v-icon color="primary">mdi-text-box-outline</v-icon>
                  </template>
                </v-textarea>
              </v-form>
            </div>

            <!-- Step 2: File Upload -->
            <div v-if="currentStep === 2" class="step-content">
              <div class="step-header mb-6">
                <h2 class="text-h4 font-weight-light mb-2">Upload ODM File</h2>
                <p class="text-body-1 text--secondary">Select your ODM XML file for analysis</p>
              </div>
              
              <simplified-upload
                ref="uploadComponent"
                :project-name="projectName"
                :no-upload="false"
                :project-id="createdProjectId"
                @upload-success="handleUploadSuccess"
                @upload-data="handleUploadData"
                @upload-error="handleUploadError"
              ></simplified-upload>
            </div>

            <!-- Step 3: Review & Create -->
            <div v-if="currentStep === 3" class="step-content">
              <div class="step-header mb-6">
                <h2 class="text-h4 font-weight-light mb-2">Review Project</h2>
                <p class="text-body-1 text--secondary">Confirm your project details and create</p>
              </div>

              <div class="review-section">
                <v-card flat class="mb-4 review-card">
                  <v-card-text class="pa-4">
                    <div class="d-flex align-center mb-3">
                      <v-icon color="primary" class="mr-3">mdi-folder-text-outline</v-icon>
                      <div>
                        <h3 class="text-h6 mb-1">{{ projectName }}</h3>
                        <p class="text-body-2 text--secondary mb-0" v-if="projectDescription">{{ projectDescription }}</p>
                        <p class="text-body-2 text--secondary mb-0" v-else><em>No description provided</em></p>
                      </div>
                    </div>
                  </v-card-text>
                </v-card>

                <v-card flat class="review-card">
                  <v-card-text class="pa-4">
                    <div class="d-flex align-center">
                      <v-icon color="success" class="mr-3">mdi-file-check-outline</v-icon>
                      <div>
                        <h3 class="text-h6 mb-1">{{ uploadedFileName }}</h3>
                        <p class="text-body-2 text--secondary mb-0">{{ uploadedFileSize }} • Ready for analysis</p>
                      </div>
                    </div>
                  </v-card-text>
                </v-card>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="actions-section mt-8">
              <div class="d-flex align-center justify-space-between">
                <v-btn
                  v-if="currentStep > 1"
                  outlined
                  color="grey"
                  @click="previousStep"
                  :disabled="isCreating"
                >
                  <v-icon left>mdi-arrow-left</v-icon>
                  Back
                </v-btn>
                <v-btn
                  v-else
                  outlined
                  color="grey" 
                  @click="$emit('navigate-to-page', hasExistingProjects ? 'home' : 'start')"
                >
                  <v-icon left>mdi-close</v-icon>
                  Cancel
                </v-btn>

                <v-btn
                  v-if="currentStep < 3"
                  color="primary"
                  :disabled="!canProceedToNextStep"
                  @click="nextStep"
                >
                  Continue
                  <v-icon right>mdi-arrow-right</v-icon>
                </v-btn>
                <v-btn
                  v-else
                  color="primary"
                  :loading="isCreating"
                  :disabled="!canCreateProject"
                  @click="createProject"
                  size="large"
                >
                  <v-icon left>mdi-rocket-launch</v-icon>
                  Create Project
                </v-btn>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </div>
    </div>
  `,
  components: {
    'simplified-upload': () => import('../shared/SimplifiedUpload.js')
  },
  props: {
    isAuthenticated: {
      type: Boolean,
      default: false
    },
    currentUser: {
      type: Object,
      default: null
    },
    userProjects: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      currentStep: 1,
      projectName: '',
      projectDescription: '',
      projectFormValid: false,
      uploadedData: null,
      selectedFile: null,
      uploadedFileName: '',
      uploadedFileSize: '',
      isCreating: false,
      createdProjectId: null,
      rules: {
        required: value => !!value || 'Project name is required',
        minLength: value => (value && value.length >= 3) || 'Project name must be at least 3 characters',
        unique: value => !this.userProjects.some(project => project.project_name.toLowerCase() === value.toLowerCase()) || 'Project name must be unique',
        maxLength: value => !value || value.length <= 250 || 'Description must be less than 250 characters'
      }
    }
  },
  computed: {
    hasExistingProjects() {
      return this.userProjects && this.userProjects.length > 0;
    },
    canProceedToNextStep() {
      if (this.currentStep === 1) {
        return this.projectFormValid && this.projectName.trim().length >= 3;
      } else if (this.currentStep === 2) {
        return this.uploadedData;
      }
      return false;
    },
    canCreateProject() {
      return this.projectName.trim().length >= 3 && 
             this.uploadedData && 
             !this.isCreating &&
             this.projectFormValid;
    }
  },
  methods: {
    nextStep() {
      if (this.currentStep === 1) {
        // Validate the form before proceeding
        if (!this.$refs.projectForm.validate()) {
          return;
        }
        
        // For authenticated users, create the project when moving to step 2
        if (this.isAuthenticated) {
          this.createProjectForUpload();
          return; // Don't advance step yet, wait for creation
        }
      }
      
      if (this.currentStep < 3 && this.canProceedToNextStep) {
        this.currentStep++;
      }
    },
    
    async createProjectForUpload() {
      this.isCreating = true;
      
      try {
        const createResponse = await fetch('/api/projects', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            project_name: this.projectName.trim()
          })
        });
        
        if (!createResponse.ok) {
          const error = await createResponse.json();
          throw new Error(error.message || 'Failed to create project');
        }
        
        const createResult = await createResponse.json();
        this.createdProjectId = createResult.project.id;
        this.currentStep = 2; // Now advance to step 2
        
      } catch (error) {
        console.error('Error creating project for upload:', error);
        this.$emit('show-snackbar', error.message || 'Failed to create project. Please try again.', 'error');
      } finally {
        this.isCreating = false;
      }
    },
    
    handleUploadSuccess() {
      // Upload component handles success internally
      console.log('Upload successful');
      // For authenticated users, advance to step 3 immediately
      if (this.isAuthenticated) {
        this.currentStep = 3;
      } else {
        // Auto-advance to next step after successful upload
        setTimeout(() => {
          if (this.uploadedData) {
            this.nextStep();
          }
        }, 1500);
      }
    },
    
    handleUploadData(data) {
      this.uploadedData = data;
      this.selectedFile = data.file;
      this.uploadedFileName = data.filename || 'Unknown file';
      this.uploadedFileSize = this.formatFileSize(data.file_size || 0);
      console.log('Upload data received:', data);
    },
    
    handleUploadError(error) {
      console.error('Upload error:', error);
      this.$emit('show-snackbar', 'Upload failed: ' + error, 'error');
    },
    
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },
    
    async createProject() {
      if (!this.canCreateProject) {
        return;
      }
      
      // For authenticated users, project is already created and uploaded
      if (this.isAuthenticated && this.createdProjectId) {
        this.$emit('project-created', {
          project: { id: this.createdProjectId, project_name: this.projectName },
          upload_data: this.uploadedData
        });
        this.resetForm();
        return;
      }
      
      // Fallback for guest users or other cases
      this.isCreating = true;
      
      try {
        // First, create the project via API
        const createResponse = await fetch('/api/projects', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            project_name: this.projectName.trim()
          })
        });
        
        if (!createResponse.ok) {
          const error = await createResponse.json();
          throw new Error(error.message || 'Failed to create project');
        }
        
        const createResult = await createResponse.json();
        const projectId = createResult.project.id;
        
        // Now upload the file to the created project
        if (this.selectedFile) {
          const formData = new FormData();
          formData.append('xml_file', this.selectedFile);
          formData.append('num_test_cases', 0);
          formData.append('project_id', projectId);
          
          const uploadResponse = await fetch('/upload', {
            method: 'POST',
            body: formData
          });
          
          if (!uploadResponse.ok) {
            const uploadError = await uploadResponse.json();
            
            // If upload failed, delete the created project
            try {
              await fetch(`/api/projects/${projectId}`, {
                method: 'DELETE'
              });
            } catch (deleteError) {
              console.error('Failed to delete project after upload error:', deleteError);
            }
            
            throw new Error(uploadError.message || 'Failed to upload file');
          }
          
          const uploadResult = await uploadResponse.json();
          
          // Emit project creation event with upload data
          this.$emit('project-created', {
            project: createResult.project,
            upload_data: uploadResult
          });
        } else {
          // No file uploaded, just emit project creation
          this.$emit('project-created', {
            project: createResult.project
          });
        }
        
        // Reset form after successful emission
        this.resetForm();
        
      } catch (error) {
        console.error('Error creating project:', error);
        this.$emit('show-snackbar', error.message || 'Failed to create project. Please try again.', 'error');
      } finally {
        this.isCreating = false;
      }
    },
    
    resetForm() {
      this.currentStep = 1;
      this.projectName = '';
      this.projectDescription = '';
      this.projectFormValid = false;
      this.uploadedData = null;
      this.selectedFile = null;
      this.uploadedFileName = '';
      this.uploadedFileSize = '';
      this.isCreating = false;
      
      // Reset upload component if available
      if (this.$refs.uploadComponent && this.$refs.uploadComponent.resetUpload) {
        this.$refs.uploadComponent.resetUpload();
      }
    }
  },
  
  watch: {
    currentStep(newStep) {
      // Auto-focus appropriate inputs when step changes
      this.$nextTick(() => {
        if (newStep === 1) {
          const input = this.$el.querySelector('input[type="text"]');
          if (input) {
            input.focus();
          }
        }
      });
    }
  },
  
  mounted() {
    // Auto-focus on project name input
    this.$nextTick(() => {
      const input = this.$el.querySelector('input[type="text"]');
      if (input) {
        input.focus();
      }
    });
  }
}