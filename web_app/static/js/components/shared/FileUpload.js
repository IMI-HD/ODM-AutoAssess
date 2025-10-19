export default {
  name: 'FileUploadComponent',
  template: `
    <v-expansion-panels class="mb-5">
      <v-expansion-panel>
        <v-expansion-panel-header>
          <div class="d-flex align-center w-100">
            <v-icon left color="primary">mdi-file-upload-outline</v-icon>
            <span>ODM Import</span>
            <v-spacer></v-spacer>
            <v-chip color="primary" text-color="white" class="mr-2">
              Click to open or close
            </v-chip>
          </div>
        </v-expansion-panel-header>
        <v-expansion-panel-content>
          <v-container fluid class="px-4 pt-2">
            <v-row justify="center">
              <v-col cols="12" md="5">
                <div 
                  class="file-upload-area" 
                  :class="{ 'highlight': dragActive }" 
                  style="min-height: 120px;"
                  @drop="onDrop"
                  @dragover="onDragOver"
                  @dragenter="onDragEnter"
                  @dragleave="onDragLeave"
                >
                  <v-icon class="upload-icon">mdi-file-upload-outline</v-icon>
                  <div class="mb-2">
                    Drag and Drop your files here.
                    <div class="text-caption">(XML)</div>
                  </div>
                  <v-btn 
                    rounded
                    class="browse-files-btn"
                    @click="browseFiles"
                    small
                  >
                    BROWSE FILES
                  </v-btn>
                </div>
              </v-col>
              
              <v-col cols="12" md="5">
                <div class="d-flex flex-column h-100 justify-space-between">
                  <!-- Selected File Display -->
                  <div v-if="fileName" class="selected-file mb-2">
                    <v-icon class="file-icon mr-2">mdi-file-xml-outline</v-icon>
                    <div class="file-name">{{ fileName }}</div>
                    <v-btn icon x-small class="remove-file" @click="removeSelectedFile">
                      <v-icon x-small>mdi-close</v-icon>
                    </v-btn>
                  </div>
                  
                  <!-- Upload Progress -->
                  <div v-if="isUploading" class="upload-progress">
                    <v-progress-linear
                      :value="uploadProgress"
                      color="primary"
                      height="6"
                      rounded
                      striped
                    ></v-progress-linear>
                    <div class="text-center mt-1 caption">Uploading: {{ uploadProgress }}%</div>
                  </div>
                  
                  <!-- Error Display -->
                  <div v-if="uploadError" class="upload-error">
                    <v-alert 
                      dense 
                      type="error" 
                      text
                      dismissible
                      @input="uploadError = ''"
                    >
                      {{ uploadError }}
                    </v-alert>
                  </div>
                  
                  <!-- Success Display -->
                  <div v-if="uploadSuccess" class="upload-success">
                    <v-alert dense type="success" text>
                      File uploaded successfully!
                    </v-alert>
                  </div>
                  
                  <!-- Upload Actions -->
                  <div class="upload-actions">
                    <v-btn
                      class="import-btn mr-2"
                      elevation="2"
                      @click="uploadFile"
                      :loading="isUploading"
                      :disabled="!selectedFile || isUploading"
                      small
                    >
                      IMPORT
                    </v-btn>
                    <v-btn
                      text
                      class="cancel-btn"
                      @click="cancelUpload"
                      :disabled="isUploading"
                      small
                    >
                      CANCEL
                    </v-btn>
                  </div>
                </div>
              </v-col>
            </v-row>
          </v-container>
        </v-expansion-panel-content>
      </v-expansion-panel>
    </v-expansion-panels>
  `,
  props: {
    isUploading: Boolean,
    uploadProgress: Number,
    uploadError: String,
    uploadSuccess: Boolean
  },
  data() {
    return {
      dragActive: false,
      selectedFile: null,
      fileName: ''
    }
  },
  methods: {
    browseFiles() {
      // Trigger file input click
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) {
        fileInput.click();
      }
    },
    onDrop(e) {
      e.preventDefault();
      e.stopPropagation();
      this.dragActive = false;
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        const file = files[0];
        if (this.isValidFile(file)) {
          this.handleFileSelection(file);
        } else {
          this.$emit('upload-error', 'Please select a valid XML file.');
        }
      }
    },
    onDragOver(e) {
      e.preventDefault();
      e.stopPropagation();
    },
    onDragEnter(e) {
      e.preventDefault();
      e.stopPropagation();
      this.dragActive = true;
    },
    onDragLeave(e) {
      e.preventDefault();
      e.stopPropagation();
      // Only set dragActive to false if we're leaving the drop zone entirely
      if (!e.currentTarget.contains(e.relatedTarget)) {
        this.dragActive = false;
      }
    },
    isValidFile(file) {
      const validTypes = ['text/xml', 'application/xml'];
      const validExtensions = ['.xml'];
      
      return validTypes.includes(file.type) || 
             validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
    },
    handleFileSelection(file) {
      this.selectedFile = file;
      this.fileName = file.name;
      this.$emit('file-selected', file);
    },
    removeSelectedFile() {
      this.selectedFile = null;
      this.fileName = '';
      this.$emit('file-removed');
    },
    uploadFile() {
      if (this.selectedFile) {
        this.$emit('upload-file', this.selectedFile);
      }
    },
    cancelUpload() {
      this.removeSelectedFile();
      this.$emit('cancel-upload');
    }
  },
  mounted() {
    // Listen for file input changes from the hidden input
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const files = e.target.files;
        if (files.length > 0) {
          const file = files[0];
          if (this.isValidFile(file)) {
            this.handleFileSelection(file);
          } else {
            this.$emit('upload-error', 'Please select a valid XML file.');
          }
        }
      });
    }
  }
}
