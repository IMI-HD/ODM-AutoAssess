export default {
  name: 'ItemDetailsDialog',
  template: `
    <v-dialog 
      v-if="dialogVisible"
      :key="dialogKey"
      v-model="internalDialogState"
      max-width="800px"
      @click:outside="forceClose"
    >
      <v-card v-if="selectedItem">
        <v-card-title>
          <span class="headline">{{ selectedItem.QuestionText }}</span>
          <v-spacer></v-spacer>
          <v-btn icon @click="forceClose">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <v-list dense>
                <v-subheader>Item Information</v-subheader>
                <v-list-item>
                  <v-list-item-content>
                    <v-list-item-subtitle>Item OID</v-list-item-subtitle>
                    <v-list-item-title>{{ selectedItem.ItemOID }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content>
                    <v-list-item-subtitle>Group OID</v-list-item-subtitle>
                    <v-list-item-title>{{ selectedItem.GroupOID }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content>
                    <v-list-item-subtitle>Data Type</v-list-item-subtitle>
                    <v-list-item-title>{{ selectedItem.DataType }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item v-if="selectedItem.MethodOID && selectedItem.MethodOID !== '-'">
                  <v-list-item-content>
                    <v-list-item-subtitle>Method OID</v-list-item-subtitle>
                    <v-list-item-title>{{ selectedItem.MethodOID }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item v-if="selectedItem.ConditionOID && selectedItem.ConditionOID !== '-'">
                  <v-list-item-content>
                    <v-list-item-subtitle>Condition OID</v-list-item-subtitle>
                    <v-list-item-title>{{ selectedItem.ConditionOID }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </v-list>
            </v-col>
            <v-col cols="12" md="6" v-if="selectedItem.available_answers && selectedItem.available_answers.length > 0">
              <v-list dense>
                <v-subheader>Available Answers</v-subheader>
                <v-list-item 
                  v-for="(answer, index) in selectedItem.available_answers" 
                  :key="index"
                  @click="handleAnswerClick(answer)"
                  :class="{ 'selected-answer': answer.selected }"
                  style="cursor: pointer;"
                >
                  <v-list-item-content>
                    <v-list-item-title>
                      <v-icon v-if="answer.selected" color="success" small class="mr-2">mdi-check-circle</v-icon>
                      <v-icon v-else color="grey" small class="mr-2">mdi-circle-outline</v-icon>
                      {{ answer.decode }} ({{ answer.coded_value }})
                    </v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </v-list>
              <v-alert
                v-if="answerChangeStatus"
                :type="answerChangeStatus.type"
                dense
                class="mt-3"
              >
                {{ answerChangeStatus.message }}
              </v-alert>
            </v-col>
            <!-- Das Textfeld wird eingefügt, wenn keine verfügbaren Antworten existieren -->
            <v-col cols="12" md="6" v-if="!selectedItem.available_answers || selectedItem.available_answers.length === 0">
              <v-list dense>
                <v-subheader>Text Answer</v-subheader>
                <v-list-item>
                  <v-list-item-content>
                    <v-text-field
                      :value="textInputValue"
                      @input="$emit('update:text-input-value', $event)"
                      label="Answer"
                      outlined
                      dense
                      :placeholder="selectedItem['Answers-Text']"
                    ></v-text-field>
                    <v-btn
                      color="primary"
                      small
                      class="mt-2"
                      @click="handleSaveTextAnswer"
                    >
                      <v-icon left small>mdi-content-save</v-icon>
                      Save Answer
                    </v-btn>
                  </v-list-item-content>
                </v-list-item>
              </v-list>
              <v-alert
                v-if="answerChangeStatus"
                :type="answerChangeStatus.type"
                dense
                class="mt-3"
              >
                {{ answerChangeStatus.message }}
              </v-alert>
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" text @click="forceClose">
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  `,
  props: {
    showDialog: Boolean,
    selectedItem: Object,
    textInputValue: String,
    answerChangeStatus: Object
  },
  data() {
    return {
      internalDialogState: false,
      dialogVisible: false,
      dialogKey: 0
    }
  },
  watch: {
    showDialog: {
      immediate: true,
      handler(newVal) {
        console.log('🔄 showDialog changed:', newVal);
        if (newVal) {
          this.openDialog();
        } else {
          this.closeDialog();
        }
      }
    }
  },
  methods: {
    openDialog() {
      console.log('🟢 Opening dialog');
      this.dialogKey = Date.now(); // Eindeutige Key für Neuerstellung
      this.dialogVisible = true;
      this.$nextTick(() => {
        this.internalDialogState = true;
      });
    },
    
    closeDialog() {
      console.log('🔴 Closing dialog');
      this.internalDialogState = false;
      setTimeout(() => {
        this.dialogVisible = false;
        this.dialogKey = 0;
      }, 300);
    },
    
    forceClose() {
      console.log('🔴 FORCE CLOSE');
      this.internalDialogState = false;
      this.dialogVisible = false;
      this.dialogKey = 0;
      this.$emit('update:show-dialog', false);
    },
    
    handleAnswerClick(answer) {
      console.log('Answer clicked:', answer);
      this.$emit('change-answer', this.selectedItem, answer);
    },
    
    handleSaveTextAnswer() {
      console.log('Save text answer clicked');
      this.$emit('save-text-answer');
    }
  }
}
