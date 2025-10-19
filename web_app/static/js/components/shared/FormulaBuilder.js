export default {
  name: 'FormulaBuilder',
  template: `
    <div class="pa-4">
        <!-- Info Alert -->
        <v-alert
          type="info"
          dense
          outlined
          class="mb-3"
        >
          This builder generates python-compatible formulas.
        </v-alert>
        
        <!-- Step 1: Select Items -->
        <v-expansion-panels v-model="expandedPanels" multiple>
          <v-expansion-panel>
            <v-expansion-panel-header>
              <v-icon left color="primary">mdi-numeric-1-circle</v-icon>
              Step 1: Select Items
              <v-chip v-if="selectedItems.length > 0" small class="ml-2">
                {{ selectedItems.length }} selected
              </v-chip>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-text-field
                v-model="itemSearch"
                prepend-icon="mdi-magnify"
                label="Search items..."
                clearable
                dense
                class="mb-2"
              ></v-text-field>
              
              <v-virtual-scroll
                :items="filteredItems"
                height="300"
                item-height="60"
              >
                <template v-slot:default="{ item }">
                  <v-checkbox
                    v-model="selectedItems"
                    :value="item"
                    hide-details
                    class="mt-0"
                  >
                    <template v-slot:label>
                      <div>
                        <strong>{{ getItemDisplayName(item) }}</strong>
                        <br>
                        <span class="text-caption">{{ item.Name || item.Question }}</span>
                      </div>
                    </template>
                  </v-checkbox>
                </template>
              </v-virtual-scroll>
              
              <v-divider class="my-2"></v-divider>
              <v-btn text small @click="selectAllItems" class="modern-btn">Select All</v-btn>
              <v-btn text small @click="clearAllItems" class="modern-btn">Clear All</v-btn>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Step 2: Choose Operation -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <v-icon left color="primary">mdi-numeric-2-circle</v-icon>
              Step 2: Choose Operation
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-radio-group v-model="selectedOperation">
                <template v-slot:label>
                  <div class="text-subtitle-2 mb-2">Basic Operations</div>
                </template>
                <v-radio value="sum" label="Sum (Addition)"></v-radio>
                <v-radio value="average" label="Average (Mean)"></v-radio>
                <v-radio value="min" label="Minimum (using conditional logic)"></v-radio>
                <v-radio value="max" label="Maximum (using conditional logic)"></v-radio>
                <v-radio value="count" label="Count (Number of filled items)"></v-radio>
                <v-radio value="product" label="Product (Multiplication)"></v-radio>
                
                <v-divider class="my-3"></v-divider>
                
                <div class="text-subtitle-2 mb-2">Advanced Operations</div>
                <v-radio value="median" label="Median">
                  <template v-slot:label>
                    <span>Median</span>
                  </template>
                </v-radio>
                <v-radio value="stdev" label="Standard Deviation">
                  <template v-slot:label>
                    <span>Standard Deviation</span>
                  </template>
                </v-radio>
                <v-radio value="percentage" label="Percentage of Maximum"></v-radio>
              </v-radio-group>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Step 3: Additional Operations -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <v-icon left color="primary">mdi-numeric-3-circle</v-icon>
              Step 3: Additional Operations (Optional)
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-row>
                <v-col cols="12" md="6">
                  <v-checkbox v-model="additionalOps.multiply" label="Multiply result by:"></v-checkbox>
                  <v-text-field
                    v-if="additionalOps.multiply"
                    v-model.number="additionalOps.multiplyValue"
                    type="number"
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-checkbox v-model="additionalOps.divide" label="Divide result by:"></v-checkbox>
                  <v-text-field
                    v-if="additionalOps.divide"
                    v-model.number="additionalOps.divideValue"
                    type="number"
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-checkbox v-model="additionalOps.add" label="Add to result:"></v-checkbox>
                  <v-text-field
                    v-if="additionalOps.add"
                    v-model.number="additionalOps.addValue"
                    type="number"
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-checkbox v-model="additionalOps.round" label="Round to decimal places:"></v-checkbox>
                  <v-text-field
                    v-if="additionalOps.round"
                    v-model.number="additionalOps.roundValue"
                    type="number"
                    min="0"
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
              </v-row>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Step 4: Conditions -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <v-icon left color="primary">mdi-numeric-4-circle</v-icon>
              Step 4: Conditions (Optional)
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-radio-group v-model="conditionType">
                <v-radio value="none" label="No condition"></v-radio>
                <v-radio value="all_filled" label="Only calculate if all items are filled"></v-radio>
                <v-radio value="min_filled" label="Only calculate if minimum items are filled"></v-radio>
                <v-radio value="custom_condition" label="Custom condition"></v-radio>
              </v-radio-group>
              
              <v-text-field
                v-if="conditionType === 'min_filled'"
                v-model.number="minItemsRequired"
                type="number"
                label="Minimum items required"
                :min="1"
                :max="selectedItems.length"
                outlined
                dense
              ></v-text-field>
              
              <v-text-field
                v-model="elseValue"
                label="Return value if condition not met"
                placeholder="undefined"
                outlined
                dense
                class="mt-3"
              ></v-text-field>
            </v-expansion-panel-content>
          </v-expansion-panel>
        </v-expansion-panels>
        
        <!-- Preview -->
        <v-card class="mt-4" outlined>
          <v-card-title class="text-h6">
            <v-icon left>mdi-eye</v-icon>
            Preview
          </v-card-title>
          <v-card-text>
            <div class="text-subtitle-2 mb-2">Generated Formula:</div>
            <v-textarea
              :value="generatedFormula"
              readonly
              auto-grow
              rows="3"
              class="formula-preview"
              style="font-family: monospace;"
            ></v-textarea>
            
            <div v-if="exampleCalculation" class="mt-3">
              <div class="text-subtitle-2 mb-2">Example Calculation:</div>
              <v-chip>{{ exampleCalculation }}</v-chip>
            </div>
          </v-card-text>
        </v-card>
        
        <!-- Actions -->
        <v-row class="mt-4">
          <v-col>
            <v-btn
              color="primary"
              block
              @click="applyFormula"
              :disabled="!canGenerateFormula"
              class="modern-btn"
            >
              <v-icon left>mdi-check</v-icon>
              Apply Formula
            </v-btn>
          </v-col>
          <v-col>
            <v-btn
              text
              block
              @click="resetBuilder"
              class="modern-btn"
            >
              <v-icon left>mdi-refresh</v-icon>
              Reset
            </v-btn>
          </v-col>
        </v-row>
    </div>
  `,
  props: {
    availableItems: {
      type: Array,
      default: () => []
    },
    formulaType: {
      type: String,
      default: 'method' // 'method' or 'condition'
    }
  },
  data() {
    return {
      expandedPanels: [0], // First panel expanded by default
      itemSearch: '',
      selectedItems: [],
      selectedOperation: 'sum',
      additionalOps: {
        multiply: false,
        multiplyValue: 1,
        divide: false,
        divideValue: 1,
        add: false,
        addValue: 0,
        round: false,
        roundValue: 2
      },
      conditionType: 'none',
      minItemsRequired: 1,
      elseValue: 'undefined',
      exampleValues: {} // For example calculation
    }
  },
  computed: {
    filteredItems() {
      if (!this.itemSearch) return this.availableItems;
      
      const search = this.itemSearch.toLowerCase();
      return this.availableItems.filter(item => 
        this.getItemReference(item).toLowerCase().includes(search) ||
        (item.Name && item.Name.toLowerCase().includes(search)) ||
        (item.Question && item.Question.toLowerCase().includes(search))
      );
    },
    
    canGenerateFormula() {
      return this.selectedItems.length > 0 && this.selectedOperation;
    },
    
    generatedFormula() {
      if (!this.canGenerateFormula) return '';
      
      let formula = this.buildBaseFormula();
      formula = this.applyAdditionalOperations(formula);
      formula = this.applyConditions(formula);
      
      // NEU: Füge 'result =' Prefix hinzu für Python-Kompatibilität
      return `result = ${formula}`;
    },
    
    exampleCalculation() {
      if (!this.canGenerateFormula) return '';
      
      // Generate example with dummy values
      const exampleValues = this.selectedItems.map((item, index) => index + 1);
      let result = this.calculateExample(exampleValues);
      
      return `Example: ${exampleValues.join(' + ')} = ${result}`;
    }
  },
  methods: {
    // KORRIGIERT: Item-Referenz für Item1, Item2 Format
    getItemReference(item) {
      // Erstelle Item1, Item2, etc. Referenz basierend auf der Position in availableItems
      const itemIndex = this.availableItems.findIndex(availableItem => 
        availableItem.OID === item.OID && 
        availableItem.GroupOID === item.GroupOID && 
        availableItem.FormsOID === item.FormsOID
      );
      
      if (itemIndex !== -1) {
        return `Item${itemIndex + 1}`;  // Item1, Item2, etc.
      }
      
      // Fallback zu ODM-Format wenn nicht gefunden
      return `${item.FormsOID}-${item.GroupOID}-${item.OID}`;
    },
    
    // KORRIGIERT: Item-Display-Name für die Liste
    getItemDisplayName(item) {
      // Zeige "Item 1", "Item 2" mit Leerzeichen in der UI
      const itemIndex = this.availableItems.findIndex(availableItem => 
        availableItem.OID === item.OID && 
        availableItem.GroupOID === item.GroupOID && 
        availableItem.FormsOID === item.FormsOID
      );
      
      if (itemIndex !== -1) {
        return `Item ${itemIndex + 1}`;  // "Item 1", "Item 2" für Anzeige
      }
      
      return `${item.FormsOID}-${item.GroupOID}-${item.OID}`;
    },
    
    selectAllItems() {
      this.selectedItems = [...this.filteredItems];
    },
    
    clearAllItems() {
      this.selectedItems = [];
    },
    
    buildBaseFormula() {
      const itemRefs = this.selectedItems.map(item => this.getItemReference(item));
      
      switch (this.selectedOperation) {
        case 'sum':
          return itemRefs.join(' + ');
          
        case 'average':
          return `(${itemRefs.join(' + ')}) / ${itemRefs.length}`;
          
        case 'min':
          return this.buildMinFormula(itemRefs);
          
        case 'max':
          return this.buildMaxFormula(itemRefs);
          
        case 'count':
          // Python-Syntax verwenden
          return itemRefs.map(ref => `(1 if isSet(${ref}) else 0)`).join(' + ');
          
        case 'product':
          return itemRefs.join(' * ');
          
        case 'median':
          // Python-kompatible Syntax für Median
          return `statistics.median([${itemRefs.join(', ')}])`;
          
        case 'stdev':
          // Python-kompatible Syntax für Standardabweichung
          return `statistics.stdev([${itemRefs.join(', ')}])`;
          
        case 'percentage':
          const maxPossible = itemRefs.length * 5; // Assuming 5-point scale
          return `((${itemRefs.join(' + ')}) / ${maxPossible}) * 100`;
          
        default:
          return itemRefs.join(' + ');
      }
    },
    
    // KORRIGIERT: Python-kompatible Funktionen
    buildMinFormula(itemRefs) {
      // Python min() Funktion verwenden
      return `min([${itemRefs.join(', ')}])`;
    },
    
    buildMaxFormula(itemRefs) {
      // Python max() Funktion verwenden
      return `max([${itemRefs.join(', ')}])`;
    },
    
    applyAdditionalOperations(formula) {
      let result = formula;
      
      if (this.additionalOps.multiply || this.additionalOps.divide || 
          this.additionalOps.add || this.additionalOps.round) {
        result = `(${result})`;
      }
      
      if (this.additionalOps.multiply) {
        result = `${result} * ${this.additionalOps.multiplyValue}`;
      }
      
      if (this.additionalOps.divide) {
        result = `${result} / ${this.additionalOps.divideValue}`;
      }
      
      if (this.additionalOps.add) {
        result = `${result} + ${this.additionalOps.addValue}`;
      }
      
      if (this.additionalOps.round) {
        this.$emit('show-warning', 'Rounding is not directly supported in OpenEDC formulas.');
      }
      
      return result;
    },
    
    // KORRIGIERT: Python-kompatible Bedingungen
    applyConditions(formula) {
      if (this.conditionType === 'none') {
        return formula;
      }
      
      const itemRefs = this.selectedItems.map(item => this.getItemReference(item));
      let condition;
      
      switch (this.conditionType) {
        case 'all_filled':
          // Python: all(x is not None for x in [Item1, Item2, ...])
          condition = `all(x is not None for x in [${itemRefs.join(', ')}])`;
          break;
        case 'any_filled':
          // Python: any(x is not None for x in [Item1, Item2, ...])
          condition = `any(x is not None for x in [${itemRefs.join(', ')}])`;
          break;
        case 'min_items':
          // Python: sum(1 for x in [Item1, Item2, ...] if x is not None) >= min_required
          condition = `sum(1 for x in [${itemRefs.join(', ')}] if x is not None) >= ${this.minItemsRequired}`;
          break;
        default:
          condition = 'True';
          break;
      }
      
      // Python if-else Syntax: formula if condition else else_value
      return `${formula} if ${condition} else ${this.elseValue || 'None'}`;
    },
    
    calculateExample(values) {
      switch (this.selectedOperation) {
        case 'sum':
          return values.reduce((a, b) => a + b, 0);
        case 'average':
          return values.reduce((a, b) => a + b, 0) / values.length;
        case 'min':
          return Math.min(...values);
        case 'max':
          return Math.max(...values);
        case 'count':
          return values.length;
        case 'product':
          return values.reduce((a, b) => a * b, 1);
        case 'percentage':
          const sum = values.reduce((a, b) => a + b, 0);
          const maxPossible = values.length * 5; // Assuming 5-point scale
          return ((sum / maxPossible) * 100).toFixed(1) + '%';
        default:
          return 'N/A';
      }
    },
    
    applyFormula() {
      this.$emit('formula-generated', this.generatedFormula);
    },
    
    resetBuilder() {
      this.selectedItems = [];
      this.selectedOperation = 'sum';
      this.additionalOps = {
        multiply: false,
        multiplyValue: 1,
        divide: false,
        divideValue: 1,
        add: false,
        addValue: 0,
        round: false,
        roundValue: 2
      };
      this.conditionType = 'none';
      this.minItemsRequired = 1;
      this.elseValue = 'undefined';
    }
  },
  
  watch: {
    formulaType: {
      immediate: true,
      handler(newVal) {
        if (newVal === 'condition') {
          this.conditionType = 'all_filled';
        }
      }
    }
  }
}
