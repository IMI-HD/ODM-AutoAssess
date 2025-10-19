import FormulaBuilder from './FormulaBuilder.js';

export default {
  name: 'MetadataEditDialog',
  components: {
    FormulaBuilder
  },
  template: `
    <v-dialog 
      :value="showDialog" 
      @input="$emit('update:show-dialog', $event)"
      max-width="1400px" 
      persistent
      scrollable
    >
      <v-card v-if="selectedItem" style="height: 90vh;" class="modern-stats-card" elevation="0">
        <div class="modern-header-section">
          <div class="d-flex align-center justify-space-between pa-4">
            <div class="header-content">
              <div class="d-flex align-center">
                <div class="header-icon-container mr-3">
                  <v-icon class="header-icon" size="28">
                    {{ editingType === 'methods' ? 'mdi-calculator' : 'mdi-help-circle-outline' }}
                  </v-icon>
                </div>
                <div>
                  <h2 class="header-title">
                    {{ selectedItem.OID }}
                  </h2>
                  <p class="header-subtitle">
                    {{ editingType === 'methods' 
                        ? 'Create python-compatible calculation formulas with guided editor and tools' 
                        : 'Define conditional logic for metadata validation and processing' 
                    }}
                  </p>
                </div>
              </div>
            </div>
            <v-btn icon @click="$emit('cancel-edit')" class="modern-btn">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </div>
        </div>
        
        <v-card-text class="pa-0" style="height: calc(90vh - 140px);">
          <!-- Tab Header with Background -->
          <div class="modern-tab-header">
            <v-tabs 
              v-model="editorTab" 
              background-color="transparent" 
              color="primary" 
              slider-color="primary"
              class="px-4"
            >
              <v-tab class="modern-tab">
                <v-icon left size="20">mdi-code-braces</v-icon>
                Code Editor
              </v-tab>
              <v-tab class="modern-tab">
                <v-icon left size="20">mdi-calculator-variant</v-icon>
                Formula Builder
              </v-tab>
            </v-tabs>
          </div>
          
          <!-- Tab Content with Padding -->
          <div class="modern-tab-content-wrapper">
            <v-tabs-items v-model="editorTab" class="modern-tab-content">
              <v-tab-item>
          <v-row no-gutters style="height: 100%;">
            <!-- Left Side: Editor and Tools -->
            <v-col cols="8" class="d-flex flex-column">
              <!-- Expression Editor -->
              <v-card flat class="flex-grow-1 ma-2 modern-stats-card" elevation="0">
                <v-card-title class="py-2">
                  <v-icon left color="primary">mdi-code-braces</v-icon>
                  Formal Expression Editor
                </v-card-title>
        <v-card-text>
              <v-form ref="metadataEditForm">
                <v-textarea
                      ref="expressionEditor"
                  :value="editedFormalExpression"
                      @input="onExpressionChange"
                      @keydown="onKeyDown"
                      @click="updateCursorPosition"
                      @keyup="updateCursorPosition"
                  label="Formal Expression"
                  outlined
                  auto-grow
                      rows="8"
                  counter
                      :rules="[validateExpression]"
                      :error-messages="validationErrors"
                      class="expression-editor"
                      style="font-family: 'Courier New', monospace; font-size: 14px;"
                ></v-textarea>
              </v-form>
                  
                  <!-- Validation Status -->
                  <v-alert
                    v-if="validationErrors.length > 0"
                    type="error"
                    dense
                    class="mt-2"
                  >
                    <div v-for="error in validationErrors" :key="error">{{ error }}</div>
                  </v-alert>
                  
                  <v-alert
                    v-else-if="editedFormalExpression && validationErrors.length === 0"
                    type="success"
                    dense
                    class="mt-2"
                  >
                    ✓ Expression is syntactically correct
                  </v-alert>
                </v-card-text>
              </v-card>
              
              <!-- Operator Buttons -->
              <v-card flat class="ma-2 modern-stats-card" elevation="0">
                <v-card-title class="py-2">
                  <v-icon left color="primary">mdi-function</v-icon>
                  Operators & Functions
                </v-card-title>
                <v-card-text>
                  <v-row>
                    <v-col cols="6">
                      <div class="text-subtitle-2 mb-2">Logical Operators:</div>
                      <v-btn-toggle multiple class="flex-wrap">
                        <v-btn 
                          v-for="op in logicalOperators" 
                          :key="op"
                          small
                          @click="insertOperator(op)"
                          class="ma-1"
                        >
                          {{ op }}
                        </v-btn>
                      </v-btn-toggle>
                    </v-col>
                    <v-col cols="6">
                      <div class="text-subtitle-2 mb-2">Mathematical Operators:</div>
                      <v-btn-toggle multiple class="flex-wrap">
                        <v-btn 
                          v-for="op in mathematicalOperators" 
                          :key="op"
                          small
                          @click="insertOperator(op)"
                          class="ma-1"
                        >
                          {{ op }}
                        </v-btn>
                      </v-btn-toggle>
                    </v-col>
                  </v-row>
                  <v-row class="mt-2">
                    <v-col cols="12">
                      <div class="text-subtitle-2 mb-2">Functions:</div>
                      <v-btn-toggle multiple class="flex-wrap">
                        <v-btn 
                          v-for="func in functions" 
                          :key="func"
                          small
                          @click="insertFunction(func)"
                          class="ma-1"
                        >
                          {{ func }}
                        </v-btn>
                      </v-btn-toggle>
                    </v-col>
                  </v-row>
                </v-card-text>
              </v-card>
            </v-col>
            
            <!-- Right Side: Items Overview -->
            <v-col cols="4" class="d-flex flex-column">
              <v-card flat class="flex-grow-1 ma-2 modern-stats-card" elevation="0">
                <v-card-title class="py-2">
                  <v-icon left color="primary">mdi-format-list-bulleted</v-icon>
                  Available Items
                  <v-spacer></v-spacer>
                  <v-text-field
                    v-model="itemSearchQuery"
                    append-icon="mdi-magnify"
                    label="Search items..."
                    single-line
                    hide-details
                    dense
                    class="ml-2"
                    style="max-width: 200px;"
                  ></v-text-field>
                </v-card-title>
                <v-card-text class="pa-0" style="height: 420px; overflow-y: auto;">
                  <v-list dense>
                    <v-list-item
                      v-for="item in filteredItems"
                      :key="item.OID"
                      @click="insertItemReference(item)"
                      class="item-list-item"
                      style="cursor: pointer;"
                    >
                      <v-list-item-content>
                        <v-list-item-title class="text-subtitle-2 font-weight-bold">
                          {{ getItemReference(item) }}
                        </v-list-item-title>
                        <v-list-item-subtitle class="text-caption">
                          {{ item.Name }}
                        </v-list-item-subtitle>
                        <v-list-item-subtitle class="text-caption text--secondary">
                          {{ item.Question }}
                        </v-list-item-subtitle>
                        <v-chip
                          x-small
                          :color="getDataTypeColor(item.DataType)"
                          text-color="white"
                          class="mt-1"
                        >
                          {{ item.DataType }}
                        </v-chip>
                      </v-list-item-content>
                      <v-list-item-action>
                        <v-btn icon x-small @click.stop="insertItemReference(item)">
                          <v-icon small>mdi-plus</v-icon>
                        </v-btn>
                      </v-list-item-action>
                    </v-list-item>
                  </v-list>
                </v-card-text>
              </v-card>
              
              <!-- Examples -->
              <v-card flat class="ma-2 modern-stats-card" elevation="0">
                <v-card-title class="py-2">
                  <v-icon left color="primary">mdi-lightbulb-outline</v-icon>
                  Guidelines & Examples
                </v-card-title>
                <v-card-text style="max-height: 300px; overflow-y: auto;">
                  <!-- Guidelines Section -->
                  <v-card flat outlined class="mb-3">
                    <v-card-subtitle class="pb-1">
                      <v-icon small left>mdi-information</v-icon>
                      Guidelines
                    </v-card-subtitle>
                    <v-card-text class="pt-0">
                      <ul class="text-caption">
                        <li v-for="guideline in guidelines" :key="guideline" class="mb-1">
                          {{ guideline }}
                        </li>
                      </ul>
                    </v-card-text>
                  </v-card>
                  
                  <!-- Examples Section -->
                  <v-expansion-panels accordion dense>
                    <v-expansion-panel
                      v-for="example in examples"
                      :key="example.title"
                    >
                      <v-expansion-panel-header class="py-2">
                        <span class="text-caption">{{ example.title }}</span>
                      </v-expansion-panel-header>
                      <v-expansion-panel-content>
                        <div class="text-caption mb-2">{{ example.description }}</div>
                        <code class="text-caption" style="background: #f5f5f5; padding: 4px; border-radius: 4px; display: block; white-space: pre-wrap;">{{ example.code }}</code>
                        <v-btn
                          x-small
                          text
                          color="primary"
                          @click="insertExample(example.code)"
                          class="mt-1"
                        >
                          Insert
                        </v-btn>
                      </v-expansion-panel-content>
                    </v-expansion-panel>
                  </v-expansion-panels>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
            </v-tab-item>
            
            <!-- Tab 2: Formula Builder -->
            <v-tab-item>
              <formula-builder
                :available-items="availableItems"
                :formula-type="editingType === 'methods' ? 'method' : 'condition'"
                @formula-generated="handleFormulaGenerated"
                @show-warning="handleFormulaWarning"
              ></formula-builder>
            </v-tab-item>
            </v-tabs-items>
          </div>
        </v-card-text>
        
        <v-card-actions class="px-4 py-3">
          <v-btn color="info" text @click="validateCurrentExpression" class="modern-btn">
            <v-icon left>mdi-check-circle</v-icon>
            Validate
          </v-btn>
          <v-spacer></v-spacer>
          <v-btn color="error" text @click="$emit('cancel-edit')" class="modern-btn">
            Cancel
          </v-btn>
          <v-btn 
            color="primary" 
            :loading="savingMetadata"
            :disabled="savingMetadata || validationErrors.length > 0"
            @click="$emit('save-edit')"
            class="modern-btn"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  `,
  props: {
    showDialog: Boolean,
    selectedItem: Object,
    editingType: String,
    editedFormalExpression: String,
    savingMetadata: Boolean,
    availableItems: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      validationErrors: [],
      cursorPosition: 0,
      itemSearchQuery: '',
      
      // Operators and Functions
      logicalOperators: ['and', 'or', 'not', '==', '!=', '>', '<', '>=', '<=', 'in'],
      mathematicalOperators: ['+', '-', '*', '/', '**', '%', '(', ')'],
      functions: [
        'len()', 'abs()', 'min()', 'max()', 'sum()', 'round()', 
        'int()', 'float()', 'str()', 'all()', 'any()', 'math.sqrt()'
      ],
      
      // Guidelines und Examples für korrekte Python-Syntax  
      guidelines: [
        'The editor uses the same syntax as the Python programming language',
        'Use Item1, Item2, Item3, etc., which will appear in the Item-dropdown menu below as you type',
        'Be careful with the difference between "True" as a string and True as a Boolean',
        'Define result as the final output of your calculation. Otherwise the calculation will not work‼️'
      ],
      
      // Examples for common patterns
      examples: [
        {
          title: 'Conditional Calculation',
          description: 'Calculation only when all items are set',
          code: `if (Item1 and Item2 and Item3):
    result = Item1 + Item2
else:
    result = None`
        },
        {
          title: 'Alternative Conditional Check',
          description: 'Check if items are not None',
          code: `if (Item1 is not None and Item2 is not None and Item3 is not None):
    result = Item1 + Item2
else:
    result = None`
        },
        {
          title: 'Boolean Result',
          description: 'Boolean result based on set items',
          code: `if (Item1 is not None and Item2 is not None and Item3 is not None and Item4 is not None and Item5 is not None):
    result = True
else:
    result = False`
        },
        {
          title: 'Multiplication and Division',
          description: 'Multiplication and Division',
          code: 'result = (Item1 * Item2) / Item3'
        },
        {
          title: 'Calculating an Average',
          description: 'Calculating an Average',
          code: 'result = (Item1 + Item2 + Item3 + Item4 + Item5) / 5'
        },
        {
          title: 'Checking a Minimum Value',
          description: 'Checking a Minimum Value',
          code: `if (Item1 == 10):
    result = Item1
else:
    result = None`
        },
        {
          title: 'Concatenating Strings',
          description: 'Concatenating Strings',
          code: 'result = Item1 + " " + Item2'
        },
        {
          title: 'Checking for Null Values',
          description: 'Checking for Null Values',
          code: `if (Item1 is not None):
    result = Item1
else:
    result = None`
        },
        {
          title: 'Calculating a Difference',
          description: 'Calculating a Difference',
          code: `if (Item1 >= Item2):
    result = Item1 - Item2
else:
    result = None`
        },
        {
          title: 'Calculating a Square Root',
          description: 'Calculating a Square Root',
          code: 'result = math.sqrt(Item1)'
        },
        {
          title: 'Multiple Conditions',
          description: 'Multiple Conditions',
          code: `if (Item1 > 11):
    result = "greater than 10"
elif (Item1 < 5):
    result = "less than 5"
else:
    result = "between 5 and 10"`
        }
      ],
      
      editorTab: 0
    }
  },
  computed: {
    filteredItems() {
      console.log('=== METADATA EDIT DIALOG DEBUG ===');
      console.log('Available items prop:', this.availableItems);
      console.log('Available items type:', typeof this.availableItems);
      console.log('Available items is array:', Array.isArray(this.availableItems));
      console.log('Available items length:', this.availableItems?.length || 0);
      
      if (this.availableItems && this.availableItems.length > 0) {
        console.log('First item sample:', this.availableItems[0]);
      }
      
      if (!this.availableItems || !Array.isArray(this.availableItems)) {
        console.log('No available items or not an array');
        return [];
      }
      
      if (!this.itemSearchQuery) {
        return this.availableItems;
      }
      
      const query = this.itemSearchQuery.toLowerCase();
      return this.availableItems.filter(item => 
        (item.OID && item.OID.toLowerCase().includes(query)) ||
        (item.Name && item.Name.toLowerCase().includes(query)) ||
        (item.Question && item.Question.toLowerCase().includes(query))
      );
    }
  },
  methods: {
    onExpressionChange(value) {
      this.$emit('update:edited-formal-expression', value);
      this.validateExpression(value);
    },
    
    onKeyDown(event) {
      // Autocomplete on Ctrl+Space
      if (event.ctrlKey && event.code === 'Space') {
        event.preventDefault();
        this.showAutocomplete();
      }
    },
    
    updateCursorPosition() {
      this.$nextTick(() => {
        const textarea = this.$refs.expressionEditor.$refs.input;
        this.cursorPosition = textarea.selectionStart;
      });
    },
    
    validateExpression(expression) {
      if (!expression) {
        this.validationErrors = [];
        return true;
      }
      
      const errors = this.performValidation(expression);
      this.validationErrors = errors;
      return errors.length === 0;
    },
    
    performValidation(text) {
      const errors = [];
      
      try {
        // Tokenization
        const tokens = this.tokenize(text);
        if (!tokens) {
          errors.push('Tokenization failed. Please check your expression.');
          return errors;
        }
        
        // Various validation rules
        const validationRules = [
          this.validateParentheses,
          this.validateOperators,
          this.validateFunctions,
          this.validateItemReferences
        ];
        
        for (const rule of validationRules) {
          const result = rule(tokens);
          if (result !== true) {
            errors.push(result);
          }
        }
        
      } catch (error) {
        errors.push('Unexpected validation error: ' + error.message);
      }
      
      return errors;
    },
    
    // KORRIGIERT: Operator-Validierung - bessere Logik für zusammenhängende Ausdrücke
    validateOperators(tokens) {
      const operators = ['==', '!=', '>=', '<=', '>', '<', '+', '*', '/', '//', '**', '%', 'and', 'or'];
      
      for (let i = 0; i < tokens.length; i++) {
        if (operators.includes(tokens[i])) {
          // Spezialbehandlung für verschiedene Kontexte
          const prevToken = tokens[i - 1];
          const nextToken = tokens[i + 1];
          
          // Erlaube Operatoren nach '=' (result = ...)
          if (prevToken === '=') {
            continue;
          }
          
          // Erlaube Operatoren zwischen Items und Zahlen
          if (prevToken && (prevToken.startsWith('Item') || /^\d+$/.test(prevToken) || prevToken === ')')) {
            if (nextToken && (nextToken.startsWith('Item') || /^\d+$/.test(nextToken) || nextToken === '(')) {
              continue;
            }
          }
          
          // Prüfe ob Operator am Anfang oder Ende steht
          if (i === 0 || i === tokens.length - 1) {
            return `Operator '${tokens[i]}' kann nicht am Anfang oder Ende stehen.`;
          }
          
          // Prüfe ob zwei Operatoren aufeinander folgen (außer bei speziellen Fällen)
          if (tokens[i] === 'is' && tokens[i + 1] === 'not') {
            i++; // Überspringe 'not' da es Teil von 'is not' ist
            continue;
          }
          
          // Vermeide doppelte Operatoren
          if (operators.includes(prevToken) && prevToken !== '=' && tokens[i] !== '=') {
            return `Ungültige Operator-Sequenz bei '${tokens[i]}'.`;
          }
        }
      }
      return true;
    },

    // KORRIGIERT: Bessere Tokenization die auch Leerzeichen berücksichtigt
    tokenize(text) {
      // Entferne führende/nachfolgende Leerzeichen
      text = text.trim();
      
      // KORRIGIERT: Besserer Regex der Items und Operatoren korrekt trennt
      const patterns = [
        { type: 'item', regex: /Item\d+/g },
        { type: 'keyword', regex: /\b(result|None|True|False|if|else|elif|and|or|not|is|in)\b/g },
        { type: 'function', regex: /\b(isItemSet|len|abs|min|max|sum|round|int|float|str|all|any|math\.sqrt)\b/g },
        { type: 'operator', regex: /(==|!=|>=|<=|\/\/|\*\*|\+|\-|\*|\/|%|>|<|=)/g },
        { type: 'punctuation', regex: /[\(\)\[\],:\?]/g },
        { type: 'string', regex: /("""[\s\S]*?"""|'''[\s\S]*?'''|"[^"]*"|'[^']*')/g },
        { type: 'number', regex: /\d+(?:\.\d+)?/g }
      ];
      
      const allMatches = [];
      
      // Sammle alle Matches
      for (const pattern of patterns) {
        let match;
        while ((match = pattern.regex.exec(text)) !== null) {
          allMatches.push({
            type: pattern.type,
            value: match[0],
            index: match.index,
            length: match[0].length
          });
        }
      }
      
      // Sortiere nach Position
      allMatches.sort((a, b) => a.index - b.index);
      
      // Entferne überlappende Matches (längere haben Priorität)
      const filteredMatches = [];
      for (let i = 0; i < allMatches.length; i++) {
        const current = allMatches[i];
        let isOverlapped = false;
        
        for (let j = 0; j < filteredMatches.length; j++) {
          const existing = filteredMatches[j];
          if (current.index < existing.index + existing.length && 
              current.index + current.length > existing.index) {
            isOverlapped = true;
            break;
          }
        }
        
        if (!isOverlapped) {
          filteredMatches.push(current);
        }
      }
      
      return filteredMatches.map(match => match.value);
    },
    
    validateParentheses(tokens) {
      let depth = 0;
      for (const token of tokens) {
        if (token === '(') depth++;
        if (token === ')') depth--;
        if (depth < 0) return 'Closing parenthesis without opening parenthesis found.';
      }
      return depth === 0 ? true : 'Unequal number of opening and closing parentheses.';
    },
    
    validateFunctions(tokens) {
      const functions = ['len', 'abs', 'min', 'max', 'sum', 'round', 'int', 'float', 'str', 'all', 'any', 'math.sqrt'];
      
      for (let i = 0; i < tokens.length; i++) {
        if (functions.includes(tokens[i])) {
          if (i + 1 >= tokens.length || tokens[i + 1] !== '(') {
            return `Function '${tokens[i]}' must be followed by parentheses.`;
          }
        }
      }
      return true;
    },
    
    validateItemReferences(tokens) {
      const fullItemPattern = /^F\.\d+-IG\.\d+-I\.\d+$/;
      const shortItemPattern = /^I\.\d+$/; // NEU: Pattern für kurze Item-Referenzen
      
      for (const token of tokens) {
        // Prüfe vollständige Item-Referenzen
        if (token.startsWith('F.') && !fullItemPattern.test(token)) {
          return `Invalid item reference: '${token}'. Expected format: F.X-IG.Y-I.Z`;
        }
        // NEU: Prüfe kurze Item-Referenzen
        if (token.startsWith('I.') && !token.startsWith('IG.') && !shortItemPattern.test(token)) {
          return `Invalid item reference: '${token}'. Expected format: I.X`;
        }
      }
      return true;
    },
    
    validateCurrentExpression() {
      const isValid = this.validateExpression(this.editedFormalExpression);
      if (isValid) {
        this.$emit('show-snackbar', 'Expression is syntactically correct!', 'success');
      }
    },
    
    insertOperator(operator) {
      this.insertAtCursor(operator);
    },
    
    insertFunction(func) {
      this.insertAtCursor(func);
    },
    
    insertItemReference(item) {
      const reference = this.getItemCodeReference(item);
      this.insertAtCursor(reference);
    },
    
    insertExample(code) {
      this.$emit('update:edited-formal-expression', code);
      this.validateExpression(code);
    },
    
    insertAtCursor(text) {
      const textarea = this.$refs.expressionEditor.$refs.input;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const currentValue = this.editedFormalExpression || '';
      
      const newValue = currentValue.substring(0, start) + text + currentValue.substring(end);
      this.$emit('update:edited-formal-expression', newValue);
      
      // Position cursor after inserted text
      this.$nextTick(() => {
        textarea.focus();
        textarea.setSelectionRange(start + text.length, start + text.length);
        this.updateCursorPosition();
      });
      
      this.validateExpression(newValue);
    },
    
    getItemReference(item) {
      // Erstelle Item1, Item2, etc. Referenz basierend auf der Position in der Liste
      const itemIndex = this.availableItems.findIndex(availableItem => 
        availableItem.OID === item.OID && 
        availableItem.GroupOID === item.GroupOID && 
        availableItem.FormsOID === item.FormsOID
      );
      
      if (itemIndex !== -1) {
        return `Item ${itemIndex + 1}`;  // "Item 1", "Item 2" mit Leerzeichen für Anzeige
      }
      
      // Fallback zu ODM-Format wenn nicht gefunden
      return `${item.FormsOID}-${item.GroupOID}-${item.OID}`;
    },

    // NEU: Separate Funktion für Code-Insertion (ohne Leerzeichen)
    getItemCodeReference(item) {
      const itemIndex = this.availableItems.findIndex(availableItem => 
        availableItem.OID === item.OID && 
        availableItem.GroupOID === item.GroupOID && 
        availableItem.FormsOID === item.FormsOID
      );
      
      if (itemIndex !== -1) {
        return `Item${itemIndex + 1}`;  // Item1, Item2 ohne Leerzeichen für Code
      }
      
      return `${item.FormsOID}-${item.GroupOID}-${item.OID}`;
    },
    
    getDataTypeColor(dataType) {
      const colors = {
        'integer': 'blue',
        'float': 'green',
        'string': 'orange',
        'text': 'purple',
        'boolean': 'red',
        'date': 'teal',
        'datetime': 'indigo'
      };
      return colors[dataType] || 'grey';
    },
    
    showAutocomplete() {
      // Implementation for autocomplete functionality
      console.log('Autocomplete triggered at position:', this.cursorPosition);
    },
    
    handleFormulaGenerated(formula) {
      this.editedFormalExpression = formula;
      this.$emit('update:edited-formal-expression', formula);
      this.validateExpression(formula);
      
      // Optional: Wechsel zurück zum Code Editor Tab
      this.editorTab = 0;
      
      // Feedback anzeigen
      this.$emit('show-snackbar', 'Formula generated successfully!', 'success');
    },
    
    // NEU: Warning Handler
    handleFormulaWarning(message) {
      this.$emit('show-snackbar', message, 'warning');
    }
  },
  watch: {
    showDialog(newVal) {
      if (newVal) {
        this.validationErrors = [];
        this.itemSearchQuery = '';
        this.$nextTick(() => {
          if (this.$refs.expressionEditor) {
            this.$refs.expressionEditor.focus();
          }
        });
      }
    }
  }
}
