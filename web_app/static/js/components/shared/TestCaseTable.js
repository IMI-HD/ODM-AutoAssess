export default {
  name: 'TestCaseTable',
  template: `
    <v-expansion-panels>
      <v-expansion-panel v-for="testCase in testCases" :key="testCase.test_case_id">
        <v-expansion-panel-header>
          <div class="d-flex align-center">
            <v-icon left :color="isRecalculated ? 'warning' : 'primary'">
              {{ isRecalculated ? 'mdi-calculator' : 'mdi-clipboard-text' }}
            </v-icon>
            <span class="text-h6">
              {{ isRecalculated ? 'Recalculated ' : '' }}Test Case {{ testCase.test_case_id }}
            </span>
          </div>
        </v-expansion-panel-header>
        <v-expansion-panel-content>
          <!-- Suchfeld hinzufügen -->
          <v-text-field
            v-model="search"
            append-icon="mdi-magnify"
            label="Search in table ..."
            single-line
            hide-details
            clearable
          ></v-text-field>
          
          <v-data-table
            :headers="tableHeaders"
            :items="getItemsWithTestCaseId(testCase)"
            :search="search"
            class="elevation-1 test-case-table mt-4"
            :items-per-page="50"
            dense
          >
            <!-- Statt einzelne Slots zu definieren, verwenden wir item Slot für mehr Kontrolle -->
            <template v-slot:item="{ item, headers }">
              <tr>
                <td v-for="header in headers" :key="header.value">
                  <!-- Hervorgehobene Spalten -->
                  <div v-if="['QuestionText', 'Answers-Text', 'CodedValue'].includes(header.value)" 
                       class="highlighted-column">
                    {{ item[header.value] }}
                  </div>
                  
                  <!-- ConditionOID mit dynamischer Farbe -->
                  <div v-else-if="header.value === 'ConditionOID'">
                    <v-chip 
                      v-if="item.ConditionOID && item.ConditionOID !== '-'" 
                      small 
                      :color="getConditionColor(item.ConditionOID)" 
                      text-color="white"
                    >
                      {{ item.ConditionOID }}
                    </v-chip>
                    <span v-else>'None'</span>
                  </div>
                  
                  <!-- MethodOID mit Chip -->
                  <div v-else-if="header.value === 'MethodOID'">
                    <v-chip 
                      v-if="item.MethodOID && item.MethodOID !== '-'" 
                      small 
                      color="primary" 
                      text-color="white"
                    >
                      {{ item.MethodOID }}
                    </v-chip>
                    <span v-else>'None'</span>
                  </div>
                  
                  <!-- Actions Spalte -->
                  <div v-else-if="header.value === 'actions' && !isRecalculated">
                    <v-btn 
                      small 
                      icon 
                      color="primary" 
                      @click="handleDetailsClick(item)"
                      :disabled="detailsButtonDisabled"
                      :loading="detailsButtonLoading"
                    >
                      <v-icon small>mdi-pencil-outline</v-icon>
                    </v-btn>
                  </div>
                  
                  <!-- Normale Spalten -->
                  <div v-else>
                    {{ item[header.value] || 'None' }}
                  </div>
                </td>
              </tr>
            </template>
            <!-- Custom formatter für die ConditionOID-Spalte -->
            <template v-slot:item.ConditionOID="{ item }">
              <v-chip 
                v-if="item.ConditionOID && item.ConditionOID !== '-'" 
                small 
                color="warning" 
                text-color="white"
              >
                {{ item.ConditionOID }}
              </v-chip>
              <span v-else>'None'</span>
            </template>
          </v-data-table>
        </v-expansion-panel-content>
      </v-expansion-panel>
    </v-expansion-panels>
  `,
  props: {
    testCases: {
      type: Array,
      default: () => []
    },
    isRecalculated: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    tableHeaders() {
      const baseHeaders = [
        { text: 'Item Root OID', value: 'FormalExpressionOID', width: '150px' },
        { text: 'Question Text', value: 'QuestionText', width: '20%' },
        { text: 'Answers Text', value: 'Answers-Text', width: '15%' },
        { text: 'Data Type', value: 'DataType', width: '100px' },
        { text: 'Coded Value', value: 'CodedValue', width: '110px' },
        { text: 'Code List', value: 'CodeList', width: '100px' },
        { text: 'Method OID', value: 'MethodOID', width: '120px' },
        { text: 'Item Condition OID', value: 'ConditionOID', width: '150px' },
        { text: 'Group Condition OID', value: 'GroupConditionOID', width: '150px' },
        { text: 'Form Condition OID', value: 'FormConditionOID', width: '150px' }
      ];
      
      // Füge Change Answers-Spalte nur bei Original Test Cases hinzu
      if (!this.isRecalculated) {
        baseHeaders.push({ text: 'Change Answers', value: 'actions', sortable: false, width: '80px' });
      }
      
      return baseHeaders;
    }
  },
  data() {
    return {
      search: '',
      detailsButtonDisabled: false,
      detailsButtonLoading: false,
      clickTimeout: null
    }
  },
  methods: {
    getItemsWithTestCaseId(testCase) {
      // Ensure each item has the test_case_id
      return testCase.items.map(item => ({
        ...item,
        test_case_id: testCase.test_case_id
      }));
    },
    
    getFilteredItems(testCase) {
      // Ensure each item has the test_case_id
      return testCase.items.map(item => ({
        ...item,
        test_case_id: testCase.test_case_id
      }));
    },
    
    customFilter(value, search, item) {
      if (!search) return true;
      
      // Durchsuche alle relevanten Felder
      const searchLower = search.toLowerCase();
      const fieldsToSearch = [
        'FormalExpressionOID',
        'QuestionText',
        'Answers-Text',
        'DataType',
        'CodedValue',
        'CodeList',
        'MethodOID',
        'ConditionOID',
        'GroupConditionOID',
        'FormConditionOID'
      ];
      
      return fieldsToSearch.some(field => {
        const fieldValue = item[field];
        if (fieldValue && typeof fieldValue === 'string') {
          return fieldValue.toLowerCase().includes(searchLower);
        }
        return false;
      });
    },
    
    handleDetailsClick(item) {
      console.log('Details-Button clicked for Item:', item.ItemOID);
      
      // Verhindere mehrfache Klicks
      if (this.detailsButtonDisabled || this.detailsButtonLoading) {
        console.log('Button is disabled, skip...');
        return;
      }
      
      // Button-State setzen
      this.detailsButtonDisabled = true;
      this.detailsButtonLoading = true;
      
      // Timeout für vorherigen Klick löschen
      if (this.clickTimeout) {
        clearTimeout(this.clickTimeout);
      }
      
      // Event mit Verzögerung emittieren
      this.clickTimeout = setTimeout(() => {
        console.log('Emittiere show-item-details Event');
        this.$emit('show-item-details', item);
        
        // Button nach kurzer Zeit wieder aktivieren
        setTimeout(() => {
          this.detailsButtonDisabled = false;
          this.detailsButtonLoading = false;
        }, 1000);
      }, 100);
    },

    getConditionColor(conditionText) {
      if (!conditionText) return 'warning';
      
      const text = conditionText.toLowerCase();
      if (text.includes('is met')) {
        return 'success';  // Grün für erfüllte Bedingungen
      } else if (text.includes('is not met')) {
        return 'error';    // Rot für nicht erfüllte Bedingungen
      } else if (text.includes('can not be calculated')) {
        return 'grey';     // Grau für nicht berechenbare Bedingungen
      }
      return 'warning';    // Orange als Fallback
    }
  },
  
  // Cleanup bei Komponenten-Zerstörung
  beforeDestroy() {
    if (this.clickTimeout) {
      clearTimeout(this.clickTimeout);
    }
  }
}
