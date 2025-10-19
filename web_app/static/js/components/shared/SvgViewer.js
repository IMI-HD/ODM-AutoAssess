export default {
  name: 'SvgViewer',
  template: `
    <div>
      <!-- Laden-Anzeige -->
      <div v-if="loadingSvg" class="text-center py-4">
        <v-progress-circular indeterminate color="primary"></v-progress-circular>
        <div class="mt-2">Load Tree View...</div>
      </div>
      
      <!-- Fehleranzeige -->
      <div v-else-if="svgError" class="text-center py-4">
        <v-icon color="error" large>mdi-alert-circle</v-icon>
        <div class="mt-2 error--text">{{ svgError }}</div>
        <v-btn color="primary" class="mt-3 modern-btn" @click="$emit('load-svg')">
          <v-icon left>mdi-refresh</v-icon> 
          Try again
        </v-btn>
      </div>
      
      <!-- SVG-Container mit Zoom-Kontrollen -->
      <div v-else-if="svgContent" class="svg-container-wrapper">
        <!-- Zoom-Kontrollen über dem SVG -->
        <div class="svg-zoom-controls mb-2">
          <v-btn icon color="primary" @click="$emit('zoom-in')" class="mr-2 modern-btn">
            <v-icon>mdi-plus</v-icon>
          </v-btn>
          <v-btn icon color="primary" @click="$emit('zoom-out')" class="mr-2 modern-btn">
            <v-icon>mdi-minus</v-icon>
          </v-btn>
          <v-btn icon color="primary" @click="$emit('reset-zoom')" class="modern-btn">
            <v-icon>mdi-refresh</v-icon>
          </v-btn>
        </div>
        
        <!-- SVG-Container mit eindeutiger ID -->
        <div id="er-model-svg-container" style="width: 100%; min-height: 500px; border: 1px solid #ccc;" v-html="svgContent"></div>
        
        <!-- Aktions-Buttons für SVG -->
        <div v-if="svgLoaded" class="svg-action-buttons d-flex justify-end mt-4">
          <v-btn 
            text 
            color="primary" 
            class="modern-btn mr-2"
            @click="handleDownloadSvg"
          >
            <v-icon left>mdi-download</v-icon> SVG download
          </v-btn>
          
          <v-btn 
            text 
            color="primary" 
            class="modern-btn"
            @click="$emit('download-png')"
          >
            <v-icon left>mdi-file-image</v-icon> PNG Export
          </v-btn>
        </div>
      </div>
      
      <!-- Keine Daten verfügbar -->
      <div v-else class="text-center py-4">
        <v-icon color="info" large>mdi-information-outline</v-icon>
        <div class="mt-2">No ER-Model data available.</div>
        <v-btn color="primary" class="mt-3" @click="$emit('load-svg')">
          <v-icon left>mdi-download</v-icon> 
          Load ER-Model
        </v-btn>
      </div>
    </div>
  `,
  props: {
    svgContent: String,
    loadingSvg: Boolean,
    svgError: String,
    svgLoaded: Boolean,
    projectId: String
  },
  methods: {
    handleDownloadSvg() {
      console.log('SVG download button clicked');
      this.$emit('download-svg');
    }
  }
}
