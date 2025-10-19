export default {
  name: 'ModernUpload',
  template: `
    <v-card class="modern-upload-card" elevation="0">
      <v-card-text class="text-center">
        <!-- Upload Icon and Title -->
        <div class="mb-5">
          <v-icon size="64" color="white" class="mb-3 upload-icon" style="opacity: 0.9;">mdi-cloud-upload-outline</v-icon>
          <h2 class="text-h4 font-weight-light mb-2 upload-title" style="text-shadow: 0 2px 4px rgba(0,0,0,0.3);">Upload ODM File</h2>
          <p class="text-subtitle-1 font-weight-light mx-auto upload-subtitle" style="max-width: 450px; line-height: 1.5;">
            Select your ODM XML file to start analyzing metadata and generating test cases.
          </p>
        </div>

        <!-- File Selection Area -->
        <div 
          v-if="!selectedFile && !isUploading"
          class="upload-dropzone mb-4"
          :class="{ 'dragover': dragOver }"
          @drop="handleDrop"
          @dragover.prevent="dragOver = true"
          @dragleave="dragOver = false"
          @click="triggerFileInput"
        >
          <div class="mb-3">
            <v-icon size="48" color="white" class="mb-2 dropzone-icon" style="opacity: 0.8;">mdi-file-upload-outline</v-icon>
            <h3 class="text-h6 font-weight-light mb-1 dropzone-title">Drop your ODM file here</h3>
            <p class="text-body-2 dropzone-subtitle">or click to browse your computer</p>
          </div>
          <v-chip 
            color="transparent" 
            text-color="white" 
            small 
            class="mt-3"
            style="border: 1px solid rgba(255,255,255,0.3);"
          >
            <v-icon left small color="white">mdi-information</v-icon>
            Accepts .xml files only
          </v-chip>
        </div>

        <!-- Selected File Display -->
        <div v-if="selectedFile && !isUploading" class="selected-file-card mb-4">
          <v-card elevation="1" class="pa-4">
            <div class="d-flex align-center">
              <v-icon color="white" class="mr-3">mdi-file-check</v-icon>
              <div class="flex-grow-1 text-left">
                <p class="text-subtitle-1 mb-1">{{ selectedFile.name }}</p>
                <p class="text-caption text--secondary">{{ formatFileSize(selectedFile.size) }}</p>
              </div>
              <v-btn 
                icon 
                small 
                @click="removeFile"
                color="error"
              >
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </div>
          </v-card>
        </div>

        <!-- Upload Progress -->
        <div v-if="isUploading" class="upload-progress mb-6">
          <div class="mb-4">
            <v-progress-circular
              v-if="uploadProgress === 0"
              indeterminate
              color="white"
              size="80"
              width="4"
              class="mb-4"
            ></v-progress-circular>
            <v-progress-circular
              v-else
              :value="uploadProgress"
              color="white"
              size="80"
              width="4"
              class="mb-4"
            >
              <span class="text-h6 font-weight-bold" style="color: white;">{{ uploadProgress }}%</span>
            </v-progress-circular>
          </div>
          <h3 class="text-h5 font-weight-light mb-2" style="color: white;">{{ uploadStatus }}</h3>
          <p class="text-body-1" style="color: rgba(255,255,255,0.8);">{{ uploadMessage }}</p>
        </div>

        <!-- Upload Success -->
        <div v-if="uploadSuccess" class="upload-success mb-6">
          <div class="mb-4">
            <v-icon size="80" color="white" class="mb-3">mdi-check-circle</v-icon>
            <h3 class="text-h4 font-weight-light mb-2" style="color: white;">Upload Successful!</h3>
            <p class="text-body-1" style="color: rgba(255,255,255,0.9);">Your ODM file has been processed and is ready for analysis.</p>
          </div>
        </div>

        <!-- Upload Error -->
        <div v-if="uploadError" class="upload-error mb-6">
          <div class="mb-4">
            <v-icon size="60" color="white" class="mb-2">mdi-alert-circle-outline</v-icon>
            <h3 class="text-h6 font-weight-medium mb-3" style="color: white;">
              {{ getErrorTitle() }}
            </h3>
            
            <!-- Enhanced Error Summary with Details -->
            <div class="error-summary mb-3" style="background: rgba(255,255,255,0.15); padding: 16px; border-radius: 8px; border-left: 4px solid #ff5722;">
              <div style="color: white; font-weight: 500; font-size: 14px; margin-bottom: 8px;">
                <v-icon small color="white" class="mr-1">mdi-information-outline</v-icon>
                {{ getErrorSummary() }}
              </div>
              <div style="color: rgba(255,255,255,0.8); font-size: 13px; line-height: 1.4; margin-bottom: 12px;">
                {{ getErrorSolution() }}
              </div>
              
              <!-- Key Error Details -->
              <div v-if="getKeyErrorDetails()" style="background: rgba(0,0,0,0.2); padding: 12px; border-radius: 6px; margin-top: 8px;">
                <div style="color: rgba(255,255,255,0.9); font-size: 12px; margin-bottom: 6px; display: flex; align-items: center;">
                  <v-icon small color="white" class="mr-1">mdi-text-box-outline</v-icon>
                  <span style="font-weight: 500;">Key Error Details:</span>
                </div>
                <div style="color: rgba(255,255,255,0.8); font-family: 'Roboto Mono', monospace; font-size: 11px; line-height: 1.4; white-space: pre-wrap;">{{ getKeyErrorDetails() }}</div>
              </div>
            </div>
            
            <!-- Action Buttons -->
            <div class="d-flex justify-center flex-wrap gap-2">
              <v-btn 
                outlined 
                color="white" 
                class="mr-2 mb-2"
                @click="resetUpload"
              >
                <v-icon left small>mdi-refresh</v-icon>
                Try Again
              </v-btn>
              <v-btn 
                outlined 
                color="white" 
                class="mr-2 mb-2"
                @click="triggerFileInput"
              >
                <v-icon left small>mdi-file-plus</v-icon>
                Choose Different File
              </v-btn>
              <v-btn 
                outlined 
                color="white" 
                class="mb-2"
                @click="$emit('navigate-to-about')"
              >
                <v-icon left small>mdi-help-circle</v-icon>
                Get Help
              </v-btn>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div v-if="!isUploading && !uploadSuccess" class="d-flex justify-center flex-wrap gap-3">
          <v-btn 
            v-if="selectedFile"
            color="white" 
            large
            elevation="0"
            dark
            @click="uploadFile"
            class="mx-2 mb-2"
            style="color: #2196F3 !important; font-weight: 600;"
          >
            <v-icon left color="#2196F3">mdi-rocket-launch</v-icon>
            Upload & Process
          </v-btn>
          <v-btn 
            v-if="!selectedFile"
            color="white" 
            large
            elevation="0"
            dark
            @click="triggerFileInput"
            class="mx-2 mb-2"
            style="color: #2196F3 !important; font-weight: 600;"
          >
            <v-icon left color="#2196F3">mdi-file-plus</v-icon>
            Select File
          </v-btn>
          <v-btn 
            outlined 
            color="white" 
            large
            @click="$emit('navigate-to-about')"
            class="mx-2 mb-2"
            style="font-weight: 600;"
          >
            <v-icon left>mdi-information</v-icon>
            Learn More
          </v-btn>
        </div>

      </v-card-text>

      <!-- Hidden File Input -->
      <input 
        ref="fileInput" 
        type="file" 
        accept=".xml" 
        style="display: none" 
        @change="handleFileSelect" 
      />
    </v-card>
  `,
  data() {
    return {
      selectedFile: null,
      dragOver: false,
      isUploading: false,
      uploadProgress: 0,
      uploadStatus: 'Preparing upload...',
      uploadMessage: '',
      uploadSuccess: false,
      uploadError: null
    };
  },
  methods: {
    triggerFileInput() {
      this.$refs.fileInput.click();
    },

    handleFileSelect(event) {
      const file = event.target.files[0];
      this.processSelectedFile(file);
    },

    handleDrop(event) {
      event.preventDefault();
      this.dragOver = false;
      const file = event.dataTransfer.files[0];
      this.processSelectedFile(file);
    },

    processSelectedFile(file) {
      if (!file) return;

      // Validate file type
      if (!file.name.toLowerCase().endsWith('.xml')) {
        this.uploadError = 'Please select a valid XML file.';
        return;
      }

      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        this.uploadError = 'File size must be less than 50MB.';
        return;
      }

      this.selectedFile = file;
      this.uploadError = null;
      this.uploadSuccess = false;
    },

    removeFile() {
      this.selectedFile = null;
      this.uploadError = null;
      this.uploadSuccess = false;
      this.$refs.fileInput.value = '';
    },

    async uploadFile() {
      if (!this.selectedFile) return;

      this.isUploading = true;
      this.uploadProgress = 0;
      this.uploadStatus = 'Validating XML syntax...';
      this.uploadMessage = 'Checking file structure and validity';
      this.uploadError = null;

      try {
        // Step 1: Validate XML syntax
        await this.validateXMLSyntax();
        
        // Step 2: Upload file
        await this.performUpload();
        
        // Step 3: Process metadata
        await this.processMetadata();

        this.uploadSuccess = true;
        this.isUploading = false;
        
        // Emit success event to parent
        this.$emit('upload-success');
        
      } catch (error) {
        this.isUploading = false;
        this.uploadError = error.message || 'Upload failed. Please try again.';
        console.error('Upload error:', error);
      }
    },

    async validateXMLSyntax() {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const xmlContent = e.target.result;
            
            // Check if file is empty
            if (!xmlContent || xmlContent.trim().length === 0) {
              reject(new Error('The selected file is empty. Please choose a valid ODM XML file.'));
              return;
            }
            
            // Check if file looks like XML
            if (!xmlContent.trim().startsWith('<?xml') && !xmlContent.trim().startsWith('<')) {
              reject(new Error('This file does not appear to be an XML file. ODM files must be in XML format.'));
              return;
            }
            
            // Try to parse XML
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');
            
            // Check for parsing errors
            const parserError = xmlDoc.getElementsByTagName('parsererror');
            if (parserError.length > 0) {
              const errorElement = parserError[0];
              let errorMessage = 'XML syntax error found in your file:\n\n';
              
              // Extract useful error information
              if (errorElement.textContent) {
                const errorText = errorElement.textContent.trim();
                if (errorText.includes('not well-formed')) {
                  errorMessage += '• The XML structure is not well-formed\n';
                  errorMessage += '• Check for missing closing tags or incorrect nesting\n';
                } else if (errorText.includes('unexpected')) {
                  errorMessage += '• Unexpected character or tag found\n';
                  errorMessage += '• Check for special characters that need to be escaped\n';
                } else {
                  errorMessage += `• ${errorText}\n`;
                }
              }
              
              errorMessage += '\nPlease fix these XML syntax issues and try uploading again.';
              reject(new Error(errorMessage));
              return;
            }
            
            // Check for ODM root element
            const odmElements = xmlDoc.getElementsByTagName('ODM');
            if (!odmElements.length) {
              reject(new Error('This XML file is not a valid ODM file.\n\nODM files must have an <ODM> root element. Please check that you\'ve selected the correct file.'));
              return;
            }
            
            // Additional ODM structure validation
            const odmRoot = odmElements[0];
            const study = odmRoot.getElementsByTagName('Study');
            const metaDataVersion = odmRoot.getElementsByTagName('MetaDataVersion');
            
            // Check for required ODM structure
            if (!study.length) {
              reject(new Error('Invalid ODM file structure.\n\nThis ODM file is missing required <Study> elements. Please check that this is a complete ODM file.'));
              return;
            }
            
            if (!metaDataVersion.length) {
              reject(new Error('Invalid ODM file structure.\n\nThis ODM file is missing required <MetaDataVersion> elements. Please check that this file contains metadata definitions.'));
              return;
            }
            
            // Check ODM version
            const odmVersion = odmRoot.getAttribute('ODMVersion');
            if (!odmVersion) {
              console.warn('ODM file is missing version attribute - this may cause compatibility issues');
            }
            
            // Check for common ODM elements
            const formDefs = metaDataVersion[0].getElementsByTagName('FormDef');
            const itemGroupDefs = metaDataVersion[0].getElementsByTagName('ItemGroupDef');
            const itemDefs = metaDataVersion[0].getElementsByTagName('ItemDef');
            
            if (!formDefs.length && !itemGroupDefs.length && !itemDefs.length) {
              reject(new Error('This ODM file appears to be empty.\n\nNo forms, item groups, or items were found. Please check that this file contains the expected metadata.'));
              return;
            }
            
            console.log('✅ XML syntax validation passed');
            console.log(`📊 ODM Version: ${odmVersion || 'Not specified'}`);
            console.log(`📚 Studies found: ${study.length}`);
            console.log(`🔧 MetaDataVersions found: ${metaDataVersion.length}`);
            console.log(`📝 Forms found: ${formDefs.length}`);
            console.log(`📋 ItemGroups found: ${itemGroupDefs.length}`);
            console.log(`❓ Items found: ${itemDefs.length}`);
            
            this.uploadProgress = 25;
            resolve();
          } catch (error) {
            // Handle unexpected errors during validation
            let friendlyMessage = 'There was an error reading your file:\n\n';
            
            if (error.message.includes('encoding')) {
              friendlyMessage += '• The file encoding may not be supported\n';
              friendlyMessage += '• Try saving the file as UTF-8 encoding\n';
            } else if (error.message.includes('memory') || error.message.includes('size')) {
              friendlyMessage += '• The file may be too large to process\n';
              friendlyMessage += '• Try uploading a smaller ODM file\n';
            } else {
              friendlyMessage += `• ${error.message}\n`;
            }
            
            friendlyMessage += '\nPlease check your file and try again.';
            reject(new Error(friendlyMessage));
          }
        };
        
        reader.onerror = () => {
          reject(new Error('Unable to read the selected file.\n\nThis could be due to:\n• File corruption\n• Insufficient permissions\n• File being used by another program\n\nPlease try selecting the file again.'));
        };
        
        reader.readAsText(this.selectedFile, 'UTF-8');
      });
    },

    async performUpload() {
      const formData = new FormData();
      formData.append('xml_file', this.selectedFile);
      formData.append('num_test_cases', 50);

      this.uploadStatus = 'Uploading file...';
      this.uploadMessage = 'Sending file to server for processing';

      try {
        const response = await fetch('/upload', {
          method: 'POST',
          body: formData
        });

        let data;
        try {
          data = await response.json();
        } catch (jsonError) {
          // Server returned non-JSON response
          if (response.status === 500) {
            throw new Error('Server processing error.\n\nThe server encountered an issue while processing your ODM file. This could be due to:\n• Complex XML structure that caused parsing issues\n• Invalid ODM format or missing required elements\n• Server configuration problems\n\nPlease check your ODM file format and try again.');
          } else if (response.status === 413) {
            throw new Error('File too large.\n\nYour ODM file is too large to upload. Please try:\n• Reducing the file size\n• Splitting large ODM files into smaller parts\n• Compressing the file before upload');
          } else if (response.status === 400) {
            throw new Error('Invalid file format.\n\nThe server could not process your file. Please ensure:\n• The file is a valid XML document\n• The file has proper ODM structure\n• All required ODM elements are present');
          } else {
            throw new Error(`Upload failed with status ${response.status}.\n\nPlease try uploading your file again. If the problem persists, check your ODM file format.`);
          }
        }

        if (!response.ok) {
          // Handle HTTP errors with server response
          if (data && data.message) {
            let friendlyMessage = 'Upload failed:\n\n';
            
            if (data.message.includes('XML') || data.message.includes('parse')) {
              friendlyMessage += '• XML parsing error on the server\n';
              friendlyMessage += '• Please check your ODM file for syntax errors\n';
              friendlyMessage += '• Ensure all XML tags are properly closed\n';
            } else if (data.message.includes('ODM') || data.message.includes('schema')) {
              friendlyMessage += '• ODM format validation failed\n';
              friendlyMessage += '• Your file may be missing required ODM elements\n';
              friendlyMessage += '• Please check ODM specification compliance\n';
            } else if (data.message.includes('permission') || data.message.includes('access')) {
              friendlyMessage += '• Server access error\n';
              friendlyMessage += '• Please try again in a few moments\n';
            } else {
              friendlyMessage += `• ${data.message}\n`;
            }
            
            throw new Error(friendlyMessage);
          } else {
            throw new Error(`Upload failed (${response.status}).\n\nThe server could not process your request. Please try again.`);
          }
        }
        
        if (data.status !== 'success') {
          let errorMessage = 'ODM File Processing Failed:\n\n';
          
          if (data.message) {
            // Handle specific Python errors with user-friendly explanations
            if (data.message.includes('cannot unpack non-iterable NoneType object')) {
              errorMessage = '❌ ODM File Structure Issue:\n\n';
              errorMessage += '🔍 PROBLEM DETECTED:\n';
              errorMessage += 'The system expected to find specific ODM elements but found empty or missing data instead.\n\n';
              errorMessage += '🛠️ HOW TO FIX:\n';
              errorMessage += '1️⃣ Check that your ODM file contains:\n';
              errorMessage += '   • <Study> elements with proper structure\n';
              errorMessage += '   • <MetaDataVersion> with form and item definitions\n';
              errorMessage += '   • <FormDef>, <ItemGroupDef>, and <ItemDef> elements\n\n';
              errorMessage += '2️⃣ Verify your ODM file is complete:\n';
              errorMessage += '   • Not a partial/truncated export\n';
              errorMessage += '   • Contains actual study metadata (not just headers)\n';
              errorMessage += '   • All required ODM sections are present\n\n';
              errorMessage += '3️⃣ Common causes:\n';
              errorMessage += '   • Empty ODM export from your EDC system\n';
              errorMessage += '   • Incomplete file download/transfer\n';
              errorMessage += '   • ODM file with only administrative data (no forms/items)\n\n';
              errorMessage += '💡 TIP: Open your ODM file in a text editor and check if you can see <FormDef> and <ItemDef> elements with actual content.';
            } else if (data.message.includes('XML')) {
              errorMessage += '🔍 PROBLEM: XML structure validation failed\n\n';
              errorMessage += '🛠️ HOW TO FIX:\n';
              errorMessage += '• Open your ODM file in a text/XML editor\n';
              errorMessage += '• Check for unclosed tags or syntax errors\n';
              errorMessage += '• Ensure proper XML formatting\n';
              errorMessage += '• Validate XML structure using an online XML validator';
            } else if (data.message.includes('ODM')) {
              errorMessage += '🔍 PROBLEM: ODM format validation failed\n\n';
              errorMessage += '🛠️ HOW TO FIX:\n';
              errorMessage += '• Ensure your file follows ODM specification\n';
              errorMessage += '• Check that all required ODM elements are present\n';
              errorMessage += '• Verify the ODM version is supported\n';
              errorMessage += '• Re-export from your EDC system if needed';
            } else if (data.message.includes('KeyError') || data.message.includes('AttributeError')) {
              errorMessage = '❌ Missing Required ODM Elements:\n\n';
              errorMessage += '🔍 PROBLEM:\n';
              errorMessage += 'Your ODM file is missing essential elements that the system needs to process.\n\n';
              errorMessage += '🛠️ HOW TO FIX:\n';
              errorMessage += '1️⃣ Re-export your ODM file from your EDC system\n';
              errorMessage += '2️⃣ Ensure the export includes:\n';
              errorMessage += '   • Complete study metadata\n';
              errorMessage += '   • Form definitions\n';
              errorMessage += '   • Item definitions\n';
              errorMessage += '   • Code lists (if applicable)\n\n';
              errorMessage += '3️⃣ Check export settings:\n';
              errorMessage += '   • Include all study components\n';
              errorMessage += '   • Export full metadata (not just structure)\n';
              errorMessage += '   • Use ODM v1.3 or higher if possible';
            } else if (data.message.includes('encoding') || data.message.includes('decode')) {
              errorMessage = '❌ File Encoding Issue:\n\n';
              errorMessage += '🔍 PROBLEM:\n';
              errorMessage += 'The system cannot read your file due to character encoding issues.\n\n';
              errorMessage += '🛠️ HOW TO FIX:\n';
              errorMessage += '1️⃣ Save your ODM file with UTF-8 encoding\n';
              errorMessage += '2️⃣ If using Excel or other tools:\n';
              errorMessage += '   • Use "Save As" and select UTF-8\n';
              errorMessage += '   • Avoid special characters in file names\n\n';
              errorMessage += '3️⃣ Alternative solutions:\n';
              errorMessage += '   • Re-export from your EDC system\n';
              errorMessage += '   • Use a text editor to check/convert encoding';
            } else {
              errorMessage += `🔍 TECHNICAL ERROR:\n${data.message}\n\n`;
              errorMessage += '🛠️ GENERAL SOLUTIONS:\n';
              errorMessage += '1️⃣ Check your ODM file structure and content\n';
              errorMessage += '2️⃣ Re-export from your EDC system\n';
              errorMessage += '3️⃣ Ensure the file is a complete ODM export\n';
              errorMessage += '4️⃣ Try with a different ODM file to test';
            }
          } else {
            errorMessage += '🔍 PROBLEM: Unknown processing error occurred\n\n';
            errorMessage += '🛠️ HOW TO FIX:\n';
            errorMessage += '• Check that your ODM file is valid and complete\n';
            errorMessage += '• Try re-uploading the file\n';
            errorMessage += '• Contact support if the problem persists';
          }
          
          throw new Error(errorMessage);
        }

        this.uploadProgress = 75;
        
        // Emit the upload data to parent component
        this.$emit('upload-data', data);
        
        return data;
        
      } catch (networkError) {
        if (networkError.name === 'TypeError' && networkError.message.includes('fetch')) {
          throw new Error('Network connection error.\n\nUnable to connect to the server. Please check:\n• Your internet connection\n• Server availability\n• Firewall settings\n\nThen try uploading again.');
        }
        // Re-throw our custom errors
        throw networkError;
      }
    },

    async processMetadata() {
      this.uploadStatus = 'Processing metadata...';
      this.uploadMessage = 'Extracting and analyzing ODM structure';
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.uploadProgress = 100;
      this.uploadStatus = 'Complete!';
      this.uploadMessage = 'Your ODM file is ready for analysis';
    },

    resetUpload() {
      this.selectedFile = null;
      this.isUploading = false;
      this.uploadProgress = 0;
      this.uploadSuccess = false;
      this.uploadError = null;
      this.$refs.fileInput.value = '';
    },

    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    copyErrorToClipboard() {
      if (this.uploadError) {
        navigator.clipboard.writeText(this.uploadError).then(() => {
          // Show success message briefly
          this.$nextTick(() => {
            const btn = event.target.closest('button');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="v-icon mdi mdi-check"></i> Copied!';
            setTimeout(() => {
              btn.innerHTML = originalText;
            }, 2000);
          });
        }).catch(err => {
          console.error('Failed to copy text: ', err);
        });
      }
    },

    getErrorTitle() {
      if (!this.uploadError) return 'Upload Failed';
      
      const error = this.uploadError.toLowerCase();
      if (error.includes('xml syntax') || error.includes('parsing') || error.includes('not well-formed')) {
        return '🔧 XML Syntax Error';
      } else if (error.includes('odm') || error.includes('structure')) {
        return '📋 ODM Structure Issue';
      } else if (error.includes('file size') || error.includes('too large')) {
        return '📁 File Size Issue';
      } else if (error.includes('network') || error.includes('connection')) {
        return '🌐 Connection Issue';
      } else {
        return '❌ Upload Failed';
      }
    },

    getErrorSummary() {
      if (!this.uploadError) return 'Unknown error occurred';
      
      const error = this.uploadError.toLowerCase();
      if (error.includes('xml syntax') || error.includes('parsing') || error.includes('not well-formed')) {
        return 'Your XML file contains syntax errors that prevent it from being processed.';
      } else if (error.includes('odm') || error.includes('structure')) {
        return 'The file structure doesn\'t match the expected ODM format.';
      } else if (error.includes('file size') || error.includes('too large')) {
        return 'The selected file exceeds the maximum allowed size.';
      } else if (error.includes('network') || error.includes('connection')) {
        return 'Unable to connect to the server for processing.';
      } else {
        return 'An unexpected error occurred during file processing.';
      }
    },

    getErrorSolution() {
      if (!this.uploadError) return 'Please try again';
      
      const error = this.uploadError.toLowerCase();
      if (error.includes('xml syntax') || error.includes('parsing') || error.includes('not well-formed')) {
        return 'Please check your XML file for missing tags, unclosed elements, or special characters that need escaping.';
      } else if (error.includes('odm') || error.includes('structure')) {
        return 'Ensure your file is a valid ODM XML file with proper FormDef, ItemGroupDef, and ItemDef elements.';
      } else if (error.includes('file size') || error.includes('too large')) {
        return 'Please select a smaller file (under 50MB) or compress your ODM file.';
      } else if (error.includes('network') || error.includes('connection')) {
        return 'Check your internet connection and try again in a moment.';
      } else {
        return 'Try selecting a different file or refresh the page and try again.';
      }
    },

    getKeyErrorDetails() {
      if (!this.uploadError) return null;
      
      const error = this.uploadError;
      
      // Extract key information from different types of errors
      if (error.includes('XML syntax') || error.includes('parsing')) {
        // For XML syntax errors, extract line/column info if available
        const lineMatch = error.match(/line\s*(\d+)/i);
        const columnMatch = error.match(/column\s*(\d+)/i);
        const charMatch = error.match(/character\s*'([^']+)'/i);
        
        let details = '';
        if (lineMatch) details += `Line: ${lineMatch[1]}\n`;
        if (columnMatch) details += `Column: ${columnMatch[1]}\n`;
        if (charMatch) details += `Character: '${charMatch[1]}'\n`;
        
        // Extract error description (first sentence or line)
        const lines = error.split('\n');
        const firstMeaningfulLine = lines.find(line => 
          line.trim() && 
          !line.includes('XML syntax error found') && 
          !line.includes('Please fix these')
        );
        
        if (firstMeaningfulLine) {
          details += `\nIssue: ${firstMeaningfulLine.trim()}`;
        }
        
        return details || 'XML parsing failed - check file structure';
      } 
      
      else if (error.includes('ODM') || error.includes('structure')) {
        // For ODM structure errors, extract specific missing elements
        const lines = error.split('\n');
        const keyLines = lines.filter(line => 
          line.includes('missing') || 
          line.includes('expected') || 
          line.includes('FormDef') || 
          line.includes('ItemDef') ||
          line.includes('PROBLEM DETECTED') ||
          line.includes('found empty')
        ).slice(0, 3); // Limit to first 3 key lines
        
        return keyLines.length > 0 ? keyLines.join('\n') : 'ODM structure validation failed';
      }
      
      else if (error.includes('file size') || error.includes('too large')) {
        const sizeMatch = error.match(/(\d+(?:\.\d+)?)\s*(MB|KB|GB)/i);
        return sizeMatch ? `File size: ${sizeMatch[1]} ${sizeMatch[2]}` : 'File too large';
      }
      
      else {
        // For other errors, show first 2 meaningful lines
        const lines = error.split('\n').filter(line => line.trim()).slice(0, 2);
        return lines.join('\n').substring(0, 150) + (error.length > 150 ? '...' : '');
      }
    }
  }
};