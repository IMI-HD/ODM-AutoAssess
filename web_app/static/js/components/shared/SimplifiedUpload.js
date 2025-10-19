export default {
  name: 'SimplifiedUpload',
  template: `
    <div class="simplified-upload">
      <!-- File Selection State -->
      <div v-if="!selectedFile && !isUploading && !uploadSuccess" class="upload-zone">
        <div 
          class="dropzone"
          :class="{ 'dragover': dragOver }"
          @drop="handleDrop"
          @dragover.prevent="dragOver = true"
          @dragleave="dragOver = false"
          @click="triggerFileInput"
        >
          <div class="dropzone-content">
            <v-icon size="64" color="primary" class="mb-4">mdi-cloud-upload-outline</v-icon>
            <h3 class="text-h5 mb-2">Drop your ODM file here</h3>
            <p class="text-body-1 text--secondary mb-4">or click to browse your computer</p>
            <v-chip outlined color="primary" small>
              <v-icon left small>mdi-file-xml</v-icon>
              .xml files only
            </v-chip>
          </div>
        </div>
      </div>

      <!-- Selected File Display -->
      <div v-if="selectedFile && !isUploading && !uploadSuccess" class="selected-file">
        <v-card outlined class="file-card">
          <v-card-text class="pa-4">
            <div class="d-flex align-center">
              <v-icon color="success" size="40" class="mr-4">mdi-file-check</v-icon>
              <div class="flex-grow-1">
                <h4 class="text-h6 mb-1">{{ selectedFile.name }}</h4>
                <p class="text-body-2 text--secondary mb-0">{{ formatFileSize(selectedFile.size) }}</p>
              </div>
              <div class="file-actions">
                <v-btn icon @click="removeFile" color="error">
                  <v-icon>mdi-close</v-icon>
                </v-btn>
              </div>
            </div>
          </v-card-text>
          
          <!-- Upload button integrated into the file card -->
          <v-card-actions class="pa-4 pt-0">
            <v-spacer></v-spacer>
            <v-btn
              color="primary"
              large
              @click="uploadFile"
              :disabled="!selectedFile"
              class="upload-btn"
            >
              <v-icon left>mdi-upload</v-icon>
              Upload & Process File
            </v-btn>
            <v-spacer></v-spacer>
          </v-card-actions>
        </v-card>
      </div>

      <!-- Upload Progress -->
      <div v-if="isUploading" class="upload-progress text-center">
        <div class="progress-content">
          <v-progress-circular
            v-if="uploadProgress === 0"
            indeterminate
            color="primary"
            size="80"
            width="6"
            class="mb-4"
          ></v-progress-circular>
          <v-progress-circular
            v-else
            :value="uploadProgress"
            color="primary"
            size="80"
            width="6"
            class="mb-4"
          >
            <span class="text-h6 font-weight-bold">{{ Math.round(uploadProgress) }}%</span>
          </v-progress-circular>
          
          <h3 class="text-h5 mb-2">{{ uploadStatus }}</h3>
          <p class="text-body-1 text--secondary mb-0">{{ uploadMessage }}</p>
          
          <!-- Progress bar for better visual feedback -->
          <v-progress-linear
            v-if="uploadProgress > 0"
            :value="uploadProgress"
            color="primary"
            height="4"
            rounded
            class="mt-4"
          ></v-progress-linear>
        </div>
      </div>

      <!-- Upload Success -->
      <div v-if="uploadSuccess" class="upload-success text-center">
        <div class="success-content">
          <v-icon size="80" color="success" class="mb-4">mdi-check-circle</v-icon>
          <h3 class="text-h4 font-weight-light mb-2">Upload Complete!</h3>
          <p class="text-body-1 text--secondary mb-4">Your ODM file has been processed successfully.</p>
          
          <v-card flat class="success-details ma-4">
            <v-card-text class="pa-4">
              <div class="d-flex align-center justify-center">
                <v-icon color="success" class="mr-3">mdi-file-check</v-icon>
                <div>
                  <p class="text-subtitle-1 mb-0 font-weight-medium">{{ selectedFile.name }}</p>
                  <p class="text-body-2 text--secondary mb-0">{{ formatFileSize(selectedFile.size) }} • Ready for analysis</p>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </div>
      </div>

      <!-- Upload Error -->
      <div v-if="uploadError" class="upload-error text-center">
        <div class="error-content">
          <v-icon size="80" color="error" class="mb-4">mdi-alert-circle</v-icon>
          <h3 class="text-h4 font-weight-light mb-2">Upload Failed</h3>
          <p class="text-body-1 text--secondary mb-4">{{ errorMessage }}</p>
          
          <div class="error-actions">
            <v-btn
              outlined
              color="primary"
              @click="resetUpload"
              class="mr-3"
            >
              <v-icon left>mdi-refresh</v-icon>
              Try Again
            </v-btn>
          </div>
        </div>
      </div>

      <!-- Hidden File Input -->
      <input
        ref="fileInput"
        type="file"
        accept=".xml"
        style="display: none;"
        @change="handleFileSelect"
      />
    </div>
  `,
  props: {
    projectName: {
      type: String,
      default: ''
    },
    noUpload: {
      type: Boolean,
      default: false
    },
    projectId: {
      type: [String, Number],
      default: null
    }
  },
  data() {
    return {
      selectedFile: null,
      isUploading: false,
      uploadProgress: 0,
      uploadStatus: '',
      uploadMessage: '',
      uploadSuccess: false,
      uploadError: false,
      errorMessage: '',
      dragOver: false
    }
  },
  methods: {
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    
    handleFileSelect(event) {
      const file = event.target.files[0];
      if (file) {
        this.selectFile(file);
      }
    },
    
    handleDrop(event) {
      event.preventDefault();
      this.dragOver = false;
      
      const files = event.dataTransfer.files;
      if (files.length > 0) {
        this.selectFile(files[0]);
      }
    },
    
    selectFile(file) {
      // Validate file type
      if (!file.name.toLowerCase().endsWith('.xml')) {
        this.$emit('upload-error', 'Please select a valid XML file');
        return;
      }
      
      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        this.$emit('upload-error', 'File size must be less than 50MB');
        return;
      }
      
      this.selectedFile = file;
      this.resetUploadState();
      
      // Auto-upload if configured
      if (!this.noUpload && this.projectId) {
        this.uploadFile();
      }
    },
    
    removeFile() {
      this.selectedFile = null;
      this.resetUploadState();
      this.$refs.fileInput.value = '';
    },
    
    async uploadFile() {
      if (!this.selectedFile) return;
      
      if (this.noUpload) {
        // Just emit the file for manual upload
        this.$emit('upload-data', {
          file: this.selectedFile,
          filename: this.selectedFile.name,
          file_size: this.selectedFile.size
        });
        this.uploadSuccess = true;
        this.$emit('upload-success');
        return;
      }
      
      this.isUploading = true;
      this.uploadProgress = 0;
      this.uploadStatus = 'Starting upload...';
      this.uploadMessage = 'Preparing to upload your ODM file';
      
      let progressInterval = null;
      
      try {
        const formData = new FormData();
        formData.append('xml_file', this.selectedFile);
        formData.append('num_test_cases', 0);
        
        if (this.projectId) {
          formData.append('project_id', this.projectId);
        }
        
        // Simulate upload progress with better control
        let progressStep = 0;
        const progressSteps = [
          { progress: 15, status: 'Uploading file...', message: 'Transferring your ODM file to the server' },
          { progress: 45, status: 'Uploading file...', message: 'Upload in progress...' },
          { progress: 70, status: 'Processing ODM...', message: 'Analyzing metadata structure' },
          { progress: 90, status: 'Processing ODM...', message: 'Validating ODM content' }
        ];
        
        progressInterval = setInterval(() => {
          if (progressStep < progressSteps.length) {
            const step = progressSteps[progressStep];
            this.uploadProgress = step.progress;
            this.uploadStatus = step.status;
            this.uploadMessage = step.message;
            progressStep++;
          }
        }, 800);
        
        const response = await fetch('/upload', {
          method: 'POST',
          body: formData
        });
        
        // Clear interval before processing response
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }
        
        const data = await response.json();
        
        if (!response.ok || data.status === 'error') {
          throw new Error(data.message || `Upload failed: ${response.statusText}`);
        }
        
        // Complete progress and show success
        this.uploadProgress = 100;
        this.uploadStatus = 'Upload Complete!';
        this.uploadMessage = 'ODM file processed successfully';
        
        setTimeout(() => {
          this.isUploading = false;
          this.uploadSuccess = true;
          
          // Emit success event with processed data
          this.$emit('upload-success');
          this.$emit('upload-data', {
            ...data,
            filename: this.selectedFile.name,
            file_size: this.selectedFile.size
          });
        }, 1500);
        
      } catch (error) {
        // Ensure interval is cleared on error
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }
        
        console.error('Upload error:', error);
        
        this.isUploading = false;
        this.uploadError = true;
        this.errorMessage = error.message || 'An unexpected error occurred during upload';
        
        this.$emit('upload-error', this.errorMessage);
      }
    },
    
    resetUpload() {
      this.selectedFile = null;
      this.resetUploadState();
      this.$refs.fileInput.value = '';
    },
    
    resetUploadState() {
      this.isUploading = false;
      this.uploadProgress = 0;
      this.uploadStatus = '';
      this.uploadMessage = '';
      this.uploadSuccess = false;
      this.uploadError = false;
      this.errorMessage = '';
      this.dragOver = false;
    },
    
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
  }
}