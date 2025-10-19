export default {
  name: 'MetadataDialog',
  template: `
    <v-dialog
      :value="showDialog"
      @input="$emit('update:show-dialog', $event)"
      :fullscreen="dialogFullscreen"
      :max-width="dialogFullscreen ? '100%' : '1200px'"
      persistent
      :content-class="dialogResizable ? 'resizable-dialog' : ''"
      :retain-focus="false"
    >
      <v-card class="metadata-dialog-card">
        <!-- Header - fixiert -->
        <v-card-title class="d-flex justify-space-between dialog-header">
          <span class="headline">Full Metadata Structure</span>
          <div class="d-flex align-center">
            <!-- Toggle Button für Ansichtsmodus -->
            <v-btn-toggle
              :value="metadataViewMode"
              @change="$emit('update:metadata-view-mode', $event)"
              mandatory
              dense
              class="mr-4"
            >
              <v-btn value="data">
                <v-icon left small>mdi-view-list</v-icon>
                Data View
              </v-btn>
              <v-btn value="ermodel">
                <v-icon left small>mdi-graph</v-icon>
                Tree View
              </v-btn>
            </v-btn-toggle>
            
            <!-- Resize-Controls -->
            <v-btn 
              icon 
              :title="dialogResizable ? 'Fix Size' : 'Enable Resize'"
              @click="$emit('toggle-dialog-resize')"
            >
              <v-icon>{{ dialogResizable ? 'mdi-arrow-decision-outline' : 'mdi-arrow-expand-all' }}</v-icon>
            </v-btn>
            <v-btn 
              icon 
              :title="dialogFullscreen ? 'Exit Fullscreen' : 'Fullscreen'"
              @click="$emit('toggle-dialog-fullscreen')"
            >
              <v-icon>{{ dialogFullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen' }}</v-icon>
            </v-btn>
          </div>
        </v-card-title>
        
        <v-divider></v-divider>
        
        <!-- Content - scrollbar -->
        <v-card-text :class="{ 'fullscreen-card-content': dialogFullscreen }" class="flex-grow-1">
          <!-- Data View -->
          <div v-if="metadataViewMode === 'data' && metadataHtml" v-html="metadataHtml" data-metadata-container></div>
          
          <!-- ER Model/SVG View -->
          <div v-else-if="metadataViewMode === 'ermodel'" :style="getSvgContainerStyle()">
            <svg-viewer
              :svg-content="svgContent"
              :loading-svg="loadingSvg"
              :svg-error="svgError"
              :svg-loaded="svgLoaded"
              @load-svg="$emit('load-svg')"
              @zoom-in="$emit('zoom-in')"
              @zoom-out="$emit('zoom-out')"
              @reset-zoom="$emit('reset-zoom')"
              @download-png="$emit('download-png')"
            ></svg-viewer>
          </div>
          
          <!-- No Data -->
          <div v-else>No data available</div>
        </v-card-text>
        
        <v-divider></v-divider>
        
        <v-card-actions class="dialog-footer">
          <v-btn @click="$emit('close')" class="v-btn v-btn--text theme--light v-size--default primary--text close-button">
            Close
          </v-btn>
          <v-spacer></v-spacer>
        </v-card-actions>
        
        <!-- Resizable Handles (erscheinen nur wenn dialogResizable true ist) -->
        <div v-if="dialogResizable && !dialogFullscreen" class="resize-handle resize-handle-se"></div>
      </v-card>
    </v-dialog>
  `,
  components: {
    'svg-viewer': () => import('./SvgViewer.js')
  },
  props: {
    showDialog: Boolean,
    dialogFullscreen: Boolean,
    dialogResizable: Boolean,
    metadataViewMode: String,
    metadataHtml: String,
    svgContent: String,
    loadingSvg: Boolean,
    svgError: String,
    svgLoaded: Boolean
  },
  methods: {
    getSvgContainerStyle() {
      return this.dialogFullscreen ? 'height: calc(100vh - 200px);' : 'height: 500px;';
    }
  }
}
