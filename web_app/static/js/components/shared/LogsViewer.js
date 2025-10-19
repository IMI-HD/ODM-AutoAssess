export default {
  name: 'LogsViewer',
  template: `
    <div class="modern-detail-card">
      <!-- Enhanced Header Section -->
      <div class="modern-header-section mb-2">
        <div class="d-flex align-center justify-space-between">
          <div class="header-content">
            <div class="d-flex align-center mb-2">
              <div class="header-icon-container mr-3">
                <v-icon class="header-icon" size="20" color="primary">mdi-file-document-outline</v-icon>
              </div>
              <div>
                <h1 class="header-title">Log Details</h1>
                <p class="header-subtitle">View and manage execution logs</p>
              </div>
            </div>
          </div>

          <!-- Quick Actions for Logs -->
          <div class="quick-actions">
            <v-btn text color="warning" @click="$emit('clear-logs')" v-if="logContent">
              <v-icon left small>mdi-delete</v-icon>
              Clear
            </v-btn>
            <v-btn text color="primary" @click="$emit('refresh-logs')">
              <v-icon left small>mdi-refresh</v-icon>
              Refresh
            </v-btn>
            <v-btn text color="primary" @click="$emit('download-logs')" v-if="logContent">
              <v-icon left small>mdi-download</v-icon>
              Download
            </v-btn>
          </div>
        </div>
      </div>

      <v-divider></v-divider>
      
      <v-card-text>
        <!-- Loading indicator -->
        <div v-if="logsLoading" class="text-center py-5">
          <v-progress-circular indeterminate color="primary"></v-progress-circular>
          <div class="mt-3">Loading logs...</div>
        </div>
        
        <!-- Error message -->
        <div v-else-if="logsError" class="text-center py-5">
          <v-icon color="error" size="64">mdi-alert-circle-outline</v-icon>
          <h3 class="mt-3 error--text">{{ logsError }}</h3>
          <v-btn color="primary" class="mt-4" @click="$emit('refresh-logs')">
            Try Again
          </v-btn>
        </div>
        
        <!-- Log content -->
        <div v-else-if="logContent" class="logs-container" v-html="logContent"></div>
        
        <!-- No logs available -->
        <div v-else class="text-center py-5">
          <v-icon size="64" color="grey lighten-1">mdi-file-document-outline</v-icon>
          <h3 class="mt-3 grey--text text--darken-1">No Logs Available</h3>
          <p class="grey--text">Execute tests to generate logs or upload an ODM file.</p>
        </div>
      </div>
    </div>
  `,
  props: {
    logContent: String,
    logsLoading: Boolean,
    logsError: String
  }
}
