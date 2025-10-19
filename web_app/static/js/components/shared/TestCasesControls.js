export default {
  name: 'TestCasesControls',
  template: `
    <div class="test-cases-controls mb-4">
      <v-row align="baseline">
        <v-col cols="12" sm="6" md="4" lg="3">
          <v-text-field
            :value="numTestCases"
            @input="$emit('update:num-test-cases', $event)"
            label="Number of Test Cases"
            type="number"
            min="1"
            max="30"
            outlined
            dense
            color="primary"
            :rules="[
              v => !!v || 'Please enter a number',
              v => Number.isInteger(+v) || 'Only whole numbers are allowed',
              v => v > 0 || 'Only positive numbers are allowed',
              v => v <= 30 || 'Maximum 30 is allowed'
            ]"
          ></v-text-field>
        </v-col>
        <v-col cols="auto">
          <v-btn
            color="primary"
            :loading="generatingTestCases"
            :disabled="generatingTestCases"
            @click="$emit('generate-test-cases', { numTestCases, useAi })"
            class="modern-btn"
          >
            <v-icon left small>mdi-arrow-right-circle</v-icon>
            Generate Test Cases
          </v-btn>
        </v-col>
        <v-col cols="auto" v-if="hasTestCases">
          <v-btn
            color="secondary"
            :loading="recalculatingTestCases"
            :disabled="recalculatingTestCases"
            @click="$emit('recalculate-test-cases')"
            class="modern-btn"
          >
            <v-icon left small>mdi-calculator</v-icon>
            Recalculate Test Cases
          </v-btn>
        </v-col>
        <v-spacer></v-spacer>
        <v-col cols="auto">
          <v-switch
            v-model="useAi"
            label="Use AI Generation"
            color="primary"
            inset
            class="modern-switch"
            @change="$emit('update:use-ai', $event)"
          ></v-switch>
        </v-col>
      </v-row>
      <v-alert
        v-if="testCasesError"
        type="error"
        dense
        dismissible
        class="mt-2"
      >
        {{ testCasesError }}
      </v-alert>
    </div>
  `,
  props: {
    numTestCases: Number,
    generatingTestCases: Boolean,
    testRunning: Boolean,
    generatingReport: Boolean,
    testButtonDisabled: Boolean,
    allureButtonDisabled: Boolean,
    testCasesError: String,
    hasTestCases: Boolean,
    recalculatingTestCases: Boolean,
    useAi: {
      type: Boolean,
      default: true
    }
  }
}
