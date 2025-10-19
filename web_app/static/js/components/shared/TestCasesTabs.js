export default {
  name: 'TestCasesTabs',
  template: `
    <div>
      <!-- Tab Header with Background -->
      <div class="modern-tab-header">
        <v-tabs 
          :value="testCasesTab" 
          @change="$emit('update:test-cases-tab', $event)" 
          background-color="transparent" 
          color="primary" 
          slider-color="primary"
          class="px-4"
        >
          <v-tab class="modern-tab">
            <div class="d-flex flex-column align-center">
              <div class="d-flex align-center">
                <v-icon left size="20">mdi-table-large</v-icon>
                <span>Original Test Cases</span>
                <v-tooltip bottom v-if="generationMethod">
                  <template v-slot:activator="{ on, attrs }">
                    <v-icon 
                      small 
                      class="ml-2"
                      :style="{ color: generationMethod === 'llm' ? '#e65100 !important' : '#e65100 !important' }"
                      v-bind="attrs" 
                      v-on="on"
                    >
                      {{ generationMethod === 'llm' ? 'mdi-brain' : 'mdi-arrow-decision-auto' }}
                    </v-icon>
                  </template>
                  <span>
                    {{ generationMethod === 'llm' 
                        ? 'Smart Generation: AI-powered test data' 
                        : 'Standard Generation: Rule-based test data (AI not used)' 
                    }}
                  </span>
                </v-tooltip>
              </div>
              <span class="tab-description" style="font-size: 10px !important; color: #777 !important; font-weight: 400 !important; margin-top: 3px !important; text-align: center !important; opacity: 0.75 !important; text-transform: lowercase !important;">Based on the uploaded Metadata</span>
            </div>
          </v-tab>
          <v-tab v-if="recalculatedTestCases" class="modern-tab">
            <div class="d-flex flex-column align-center">
              <div class="d-flex align-center">
                <v-icon left size="20">mdi-calculator</v-icon>
                <span>Recalculated Test Cases</span>
              </div>
              <span class="tab-description" style="font-size: 10px !important; color: #777 !important; font-weight: 400 !important; margin-top: 3px !important; text-align: center !important; opacity: 0.75 !important; text-transform: lowercase !important;">Based on the redefined methods and conditions</span>
            </div>
          </v-tab>
          <v-tab class="modern-tab">
            <v-icon left size="20">mdi-file-chart</v-icon>
            Calculation Report
          </v-tab>
        </v-tabs>
      </div>
      
      <!-- Tab Content with Padding -->
      <div class="modern-tab-content-wrapper">
        <v-tabs-items :value="testCasesTab" @change="$emit('update:test-cases-tab', $event)" class="modern-tab-content">
          <!-- Original Test Cases Tab -->
          <v-tab-item>
            <div v-if="hasTestCases" class="test-cases-content pa-4">
              <test-case-table 
                :test-cases="testCasesData"
                @show-item-details="$emit('show-item-details', $event)"
              ></test-case-table>
            </div>
          </v-tab-item>
          
          <!-- Recalculated Test Cases Tab -->
          <v-tab-item v-if="recalculatedTestCases">
            <div class="test-cases-content pa-4">
              <test-case-table 
                :test-cases="recalculatedTestCases"
                :is-recalculated="true"
              ></test-case-table>
            </div>
          </v-tab-item>
          
          <!-- Execution Logs Tab -->
          <v-tab-item>
            <div class="pa-4">
              <logs-viewer
                :log-content="logContent"
                :logs-loading="logsLoading"
                :logs-error="logsError"
                @refresh-logs="$emit('refresh-logs')"
                @download-logs="$emit('download-logs')"
                @clear-logs="$emit('clear-logs')"
              ></logs-viewer>
            </div>
          </v-tab-item>
        </v-tabs-items>
      </div>
    </div>
  `,
  components: {
    'test-case-table': () => import('./TestCaseTable.js'),
    'logs-viewer': () => import('./LogsViewer.js')
  },
  props: {
    testCasesTab: Number,
    testCasesData: Array,
    recalculatedTestCases: Array,
    hasTestCases: Boolean,
    logContent: String,
    logsLoading: Boolean,
    logsError: String,
    generationMethod: String
  }
}
