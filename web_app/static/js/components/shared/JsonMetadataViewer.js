export default {
  name: 'JsonMetadataViewer',
  template: `
    <div>
      <div v-if="loadingJsonMetadata" class="text-center py-4">
        <v-progress-circular indeterminate color="primary"></v-progress-circular>
        <div class="mt-2">load JSON Metadaten...</div>
      </div>
      
      <div v-else>
        <div class="d-flex mb-4 pa-4" style="align-items: baseline;">
          <v-select
            v-if="stats && stats.available_languages && stats.available_languages.length > 0"
            :value="selectedLanguage"
            @input="$emit('update:selected-language', $event)"
            :items="languageItems"
            item-text="text"
            item-value="value"
            label="Select Language"
            dense
            outlined
            class="mr-4"
            style="max-width: 300px; min-width: 200px;"
          ></v-select>

          <v-btn 
            color="primary" 
            class="modern-btn"
            :loading="changingLanguage" 
            :disabled="changingLanguage" 
            @click="$emit('change-language')"
          >
            <v-icon left>mdi-translate</v-icon>
            Use Language
          </v-btn>
        </div>
        
        <v-expansion-panels>
          <!-- ODM Info -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <div class="d-flex align-center">
                <v-icon left color="primary">mdi-information-outline</v-icon>
                <span>ODM Info</span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-btn text small color="primary" @click="$emit('download-json', 'odm_info')" class="mb-2 modern-btn">
                <v-icon left small>mdi-download</v-icon>
                DOWNLOAD JSON
              </v-btn>
              <v-simple-table>
                <template v-slot:default>
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody v-if="jsonMetadata.odmInfo">
                    <tr v-for="(value, key) in jsonMetadata.odmInfo" :key="key">
                      <td>{{ key }}</td>
                      <td>{{ value }}</td>
                    </tr>
                  </tbody>
                  <tbody v-else>
                    <tr>
                      <td colspan="2" class="text-center">No data available</td>
                    </tr>
                  </tbody>
                </template>
              </v-simple-table>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Study Events -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <div class="d-flex align-center">
                <v-icon left color="primary">mdi-calendar-text</v-icon>
                <span>Study Events</span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-btn text small color="primary" @click="$emit('download-json', 'study_events')" class="mb-2 modern-btn">
                <v-icon left small>mdi-download</v-icon>
                DOWNLOAD JSON
              </v-btn>
              <v-data-table
                :headers="[
                  { text: 'OID', value: 'OID', sortable: true },
                  { text: 'Name', value: 'Name' },
                  { text: 'Repeating', value: 'Repeating' },
                  { text: 'Type', value: 'Type' },
                  { text: 'Forms', value: 'data-table-expand' }
                ]"
                :items="jsonMetadata.studyEvents || []"
                :items-per-page="5"
                class="elevation-1"
                :no-data-text="'No study events available'"
                show-expand
              >
                <template v-slot:expanded-item="{ headers, item }">
                  <td :colspan="headers.length" class="pa-4">
                    <strong>Forms:</strong>
                    <v-simple-table dense class="mt-2">
                      <template v-slot:default>
                        <thead>
                          <tr>
                            <th>Form OID</th>
                            <th>Order Number</th>
                            <th>Mandatory</th>
                            <th>Collection Exception Condition OID</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(form, index) in item.Forms" :key="index">
                            <td>
                              <a href="#" @click.prevent="$emit('navigate-to-panel', 'forms', form.FormOID)">
                                {{ form.FormOID }}
                              </a>
                            </td>
                            <td>{{ form.OrderNumber }}</td>
                            <td>{{ form.Mandatory }}</td>
                            <td>{{ form.CollectionExceptionConditionOID || 'None' }}</td>
                          </tr>
                        </tbody>
                      </template>
                    </v-simple-table>
                  </td>
                </template>
              </v-data-table>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Forms -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <div class="d-flex align-center">
                <v-icon left color="primary">mdi-form-select</v-icon>
                <span>Forms</span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-btn text small color="primary" @click="$emit('download-json', 'forms')" class="mb-2 modern-btn">
                <v-icon left small>mdi-download</v-icon>
                DOWNLOAD JSON
              </v-btn>
              <v-data-table
                :headers="[
                  { text: 'OID', value: 'OID', sortable: true },
                  { text: 'Name', value: 'Name' },
                  { text: 'Repeating', value: 'Repeating' },
                  { text: 'Item Groups', value: 'data-table-expand' }
                ]"
                :items="jsonMetadata.forms || []"
                :items-per-page="5"
                class="elevation-1"
                :no-data-text="'No forms available'"
                show-expand
              >
                <template v-slot:expanded-item="{ headers, item }">
                  <td :colspan="headers.length" class="pa-4">
                    <strong>Item Groups:</strong>
                    <v-simple-table dense class="mt-2">
                      <template v-slot:default>
                        <thead>
                          <tr>
                            <th>Item Group OID</th>
                            <th>Order Number</th>
                            <th>Mandatory</th>
                            <th>Collection Exception Condition OID</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(group, index) in item.ItemGroupRefs" :key="index">
                            <td>
                              <a href="#" @click.prevent="$emit('navigate-to-panel', 'itemGroups', group.ItemGroupOID)">
                                {{ group.ItemGroupOID }}
                              </a>
                            </td>
                            <td>{{ group.OrderNumber }}</td>
                            <td>{{ group.Mandatory }}</td>
                            <td>{{ group.CollectionExceptionConditionOID || 'None' }}</td>
                          </tr>
                        </tbody>
                      </template>
                    </v-simple-table>
                  </td>
                </template>
              </v-data-table>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Item Groups -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <div class="d-flex align-center">
                <v-icon left color="primary">mdi-format-list-group</v-icon>
                <span>Item Groups</span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-btn text small color="primary" @click="$emit('download-json', 'item_group_defs')" class="mb-2 modern-btn">
                <v-icon left small>mdi-download</v-icon>
                DOWNLOAD JSON
              </v-btn>
              <v-data-table
                :headers="[
                  { text: 'OID', value: 'OID', sortable: true },
                  { text: 'Name', value: 'Name' },
                  { text: 'Repeating', value: 'Repeating' },
                  { text: 'Form OID', value: 'FormsOID' },
                  { text: 'Description', value: 'Description' },
                  { text: 'Items', value: 'data-table-expand' }
                ]"
                :items="jsonMetadata.itemGroupDefs || []"
                :items-per-page="5"
                class="elevation-1"
                :no-data-text="'No item groups available'"
                show-expand
              >
                <template v-slot:expanded-item="{ headers, item }">
                  <td :colspan="headers.length" class="pa-4">
                    <strong>Items:</strong>
                    <v-simple-table dense class="mt-2">
                      <template v-slot:default>
                        <thead>
                          <tr>
                            <th>Item OID</th>
                            <th>Order Number</th>
                            <th>Mandatory</th>
                            <th>Method OID</th>
                            <th>Collection Exception Condition OID</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(itemRef, index) in item.ItemRefs" :key="index">
                            <td>
                              <a href="#" @click.prevent="$emit('navigate-to-panel', 'items', itemRef.ItemOID)">
                                {{ itemRef.ItemOID }}
                              </a>
                            </td>
                            <td>{{ itemRef.OrderNumber || 'None' }}</td>
                            <td>{{ itemRef.Mandatory }}</td>
                            <td>
                              <a v-if="itemRef.MethodOID" href="#" @click.prevent="$emit('navigate-to-panel', 'methods', itemRef.MethodOID)">
                                {{ itemRef.MethodOID }}
                              </a>
                              <span v-else>None</span>
                            </td>
                            <td>
                              <a v-if="itemRef.CollectionExceptionConditionOID" href="#" @click.prevent="$emit('navigate-to-panel', 'conditions', itemRef.CollectionExceptionConditionOID)">
                                {{ itemRef.CollectionExceptionConditionOID }}
                              </a>
                              <span v-else>None</span>
                            </td>
                          </tr>
                        </tbody>
                      </template>
                    </v-simple-table>

                    <div v-if="item.Aliases && item.Aliases.length > 0" class="mt-4">
                      <strong>Aliases:</strong>
                      <v-simple-table dense class="mt-2">
                        <template v-slot:default>
                          <thead>
                            <tr>
                              <th>Context</th>
                              <th>Name</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="(alias, index) in item.Aliases" :key="index">
                              <td>{{ alias.Context }}</td>
                              <td>{{ alias.Name }}</td>
                            </tr>
                          </tbody>
                        </template>
                      </v-simple-table>
                    </div>
                  </td>
                </template>
              </v-data-table>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Items -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <div class="d-flex align-center">
                <v-icon left color="primary">mdi-help-circle-outline</v-icon>
                <span>Items</span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-btn text small color="primary" @click="$emit('download-json', 'item_defs')" class="mb-2 modern-btn">
                <v-icon left small>mdi-download</v-icon>
                DOWNLOAD JSON
              </v-btn>
              <v-data-table
                :headers="[
                  { text: 'OID', value: 'OID', sortable: true },
                  { text: 'Name', value: 'Name' },
                  { text: 'Data Type', value: 'DataType' },
                  { text: 'Question', value: 'Question' },
                  { text: 'Group OID', value: 'GroupOID' },
                  { text: 'Mandatory', value: 'Mandatory' },
                  { text: 'Method OID', value: 'MethodOID' },
                  { text: 'Condition OID', value: 'ConditionOID' },
                  { text: 'Aliases', value: 'data-table-expand' }
                ]"
                :items="jsonMetadata.itemDefs || []"
                :items-per-page="10"
                class="elevation-1"
                :no-data-text="'No items available'"
                show-expand
              >
                <template v-slot:expanded-item="{ headers, item }">
                  <td :colspan="headers.length" class="pa-4">
                    <div v-if="item.Aliases && item.Aliases.length > 0">
                      <strong>Aliases:</strong>
                      <v-simple-table dense class="mt-2">
                        <template v-slot:default>
                          <thead>
                            <tr>
                              <th>Context</th>
                              <th>Name</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="(alias, index) in item.Aliases" :key="index">
                              <td>{{ alias.Context }}</td>
                              <td>{{ alias.Name }}</td>
                            </tr>
                          </tbody>
                        </template>
                      </v-simple-table>
                    </div>
                    <div v-else>No aliases available</div>
                  </td>
                </template>
              </v-data-table>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Code Lists -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <div class="d-flex align-center">
                <v-icon left color="orange">mdi-format-list-bulleted</v-icon>
                <span>Code Lists</span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-btn text small color="primary" @click="$emit('download-json', 'code_lists')" class="mb-2 modern-btn">
                <v-icon left small>mdi-download</v-icon>
                DOWNLOAD JSON
              </v-btn>
              <v-data-table
                :headers="[
                  { text: 'OID', value: 'OID', sortable: true },
                  { text: 'Name', value: 'Name' },
                  { text: 'Data Type', value: 'DataType' },
                  { text: 'Status', value: 'InUseStatus' },
                  { text: 'Code List Items', value: 'data-table-expand' }
                ]"
                :items="jsonMetadata.codeLists || []"
                :items-per-page="5"
                class="elevation-1"
                :no-data-text="'No code lists available'"
                show-expand
              >
                <template v-slot:expanded-item="{ headers, item }">
                  <td :colspan="headers.length" class="pa-4">
                    <strong>Code List Items:</strong>
                    <v-simple-table dense class="mt-2">
                      <template v-slot:default>
                        <thead>
                          <tr>
                            <th>Coded Value</th>
                            <th>Decode</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(codeItem, index) in item.CodeListItems" :key="index">
                            <td>{{ codeItem.CodedValue }}</td>
                            <td>{{ codeItem.Decode }}</td>
                          </tr>
                        </tbody>
                      </template>
                    </v-simple-table>
                  </td>
                </template>
              </v-data-table>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Methods -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <div class="d-flex align-center">
                <v-icon left color="green">mdi-calculator</v-icon>
                <span>Methods</span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-btn text small color="primary" @click="$emit('download-json', 'method_defs')" class="mb-2 modern-btn">
                <v-icon left small>mdi-download</v-icon>
                DOWNLOAD JSON
              </v-btn>
              <v-data-table
                :headers="[
                  { text: 'OID', value: 'OID', sortable: true },
                  { text: 'Name', value: 'Name' },
                  { text: 'Type', value: 'Type' },
                  { text: 'Description', value: 'Description' },
                  { text: 'Formal Expression', value: 'FormalExpression' },
                  { text: 'Status', value: 'InUseStatus' }
                ]"
                :items="jsonMetadata.methodDefs || []"
                :items-per-page="5"
                class="elevation-1"
                :no-data-text="'No methods available'"
              ></v-data-table>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Conditions -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <div class="d-flex align-center">
                <v-icon left color="red">mdi-not-equal-variant</v-icon>
                <span>Conditions</span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-btn text small color="primary" @click="$emit('download-json', 'condition_defs')" class="mb-2 modern-btn">
                <v-icon left small>mdi-download</v-icon>
                DOWNLOAD JSON
              </v-btn>
              <v-data-table
                :headers="[
                  { text: 'OID', value: 'OID', sortable: true },
                  { text: 'Name', value: 'Name' },
                  { text: 'Description', value: 'Description' },
                  { text: 'Formal Expression', value: 'FormalExpression' },
                  { text: 'Status', value: 'InUseStatus' }
                ]"
                :items="jsonMetadata.conditionDefs || []"
                :items-per-page="5"
                class="elevation-1"
                :no-data-text="'No conditions available'"
              ></v-data-table>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Measurement Units -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <div class="d-flex align-center">
                <v-icon left color="blue">mdi-ruler</v-icon>
                <span>Measurement Units</span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-btn text small color="primary" @click="$emit('download-json', 'measurement_units')" class="mb-2 modern-btn">
                <v-icon left small>mdi-download</v-icon>
                DOWNLOAD JSON
              </v-btn>
              <v-data-table
                :headers="[
                  { text: 'OID', value: 'OID', sortable: true },
                  { text: 'Name', value: 'Name' },
                  { text: 'Symbols', value: 'data-table-expand' }
                ]"
                :items="jsonMetadata.measurementUnits || []"
                :items-per-page="5"
                class="elevation-1"
                :no-data-text="'No measurement units available'"
                show-expand
              >
                <template v-slot:expanded-item="{ headers, item }">
                  <td :colspan="headers.length" class="pa-4">
                    <strong>Symbols:</strong>
                    <v-simple-table dense class="mt-2">
                      <template v-slot:default>
                        <thead>
                          <tr>
                            <th>Language</th>
                            <th>Text</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(symbol, index) in item.Symbols" :key="index">
                            <td>{{ symbol.Language }}</td>
                            <td>{{ symbol.Text }}</td>
                          </tr>
                        </tbody>
                      </template>
                    </v-simple-table>
                  </td>
                </template>
              </v-data-table>
            </v-expansion-panel-content>
          </v-expansion-panel>
          
          <!-- Raw JSON View Option -->
          <v-expansion-panel>
            <v-expansion-panel-header>
              <div class="d-flex align-center">
                <v-icon left color="purple">mdi-code-json</v-icon>
                <span>Raw JSON Data</span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <v-btn text small color="primary" @click="$emit('download-json', 'metadata_complete')" class="mb-2 modern-btn">
                <v-icon left small>mdi-download</v-icon>
                DOWNLOAD JSON
              </v-btn>
              <pre class="json-content">{{ jsonMetadata.complete ? JSON.stringify(jsonMetadata.complete, null, 2) : 'No data available' }}</pre>
            </v-expansion-panel-content>
          </v-expansion-panel>
        </v-expansion-panels>
      </div>
    </div>
  `,
  props: {
    jsonMetadata: Object,
    loadingJsonMetadata: Boolean,
    stats: Object,
    selectedLanguage: String,
    changingLanguage: Boolean
  },
  computed: {
    languageItems() {
      // Mapping von Sprachcodes zu Sprachnamen
      const languageNames = {
        'de': 'German (Deutsch)',
        'DE': 'German (Deutsch)',
        'fr': 'French (Français)',
        'FR': 'French (Français)',
        'it': 'Italian (Italiano)',
        'IT': 'Italian (Italiano)',
        'cs': 'Czech (Čeština)',
        'CS': 'Czech (Čeština)',
        'es': 'Spanish (Español)',
        'ES': 'Spanish (Español)',
        'pt': 'Portuguese (Português)',
        'PT': 'Portuguese (Português)',
        'nl': 'Dutch (Nederlands)',
        'NL': 'Dutch (Nederlands)',
        'ja': 'Japanese (日本語)',
        'JA': 'Japanese (日本語)',
        'pl': 'Polish (Polski)',
        'PL': 'Polish (Polski)',
        'fi': 'Finnish (Suomi)',
        'FI': 'Finnish (Suomi)',
        'tr': 'Turkish (Türkçe)',
        'TR': 'Turkish (Türkçe)',
        'sv': 'Swedish (Svenska)',
        'SV': 'Swedish (Svenska)',
        'sq': 'Albanian (Shqip)',
        'SQ': 'Albanian (Shqip)',
        'bg': 'Bulgarian (Български)',
        'BG': 'Bulgarian (Български)',
        'da': 'Danish (Dansk)',
        'DA': 'Danish (Dansk)',
        'el': 'Greek (Ελληνικά)',
        'EL': 'Greek (Ελληνικά)',
        'hu': 'Hungarian (Magyar)',
        'HU': 'Hungarian (Magyar)',
        'is': 'Icelandic (Íslenska)',
        'IS': 'Icelandic (Íslenska)',
        'lt': 'Lithuanian (Lietuvių)',
        'LT': 'Lithuanian (Lietuvių)',
        'ro': 'Romanian (Română)',
        'RO': 'Romanian (Română)',
        'ru': 'Russian (Русский)',
        'RU': 'Russian (Русский)',
        'sl': 'Slovenian (Slovenščina)',
        'SL': 'Slovenian (Slovenščina)',
        'th': 'Thai (ไทย)',
        'TH': 'Thai (ไทย)',
        'tl': 'Tagalog',
        'no': 'Norwegian (Norsk)',
        'NO': 'Norwegian (Norsk)',
        'am': 'Amharic (አማርኛ)',
        'AM': 'Amharic (አማርኛ)',
        'zh': 'Chinese (中文)',
        'ZH': 'Chinese (中文)',
        'sw': 'Swahili (Kiswahili)',
        'SW': 'Swahili (Kiswahili)',
        'bn': 'Bengali (বাংলা)',
        'BN': 'Bengali (বাংলা)'
      };
      
      // Konvertiere die verfügbaren Sprachen zu einem Array mit Text und Value
      if (this.stats && this.stats.available_languages) {
        return this.stats.available_languages.map(langCode => ({
          value: langCode,
          text: languageNames[langCode] || langCode.toUpperCase()
        }));
      }
      
      return [];
    }
  }
}
