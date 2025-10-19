export default {
  name: 'ConfirmDialog',
  template: `
    <v-dialog
      v-model="dialog"
      max-width="500"
      persistent
    >
      <v-card>
        <v-card-title class="headline">
          <v-icon :color="iconColor" class="mr-2">{{ icon }}</v-icon>
          {{ title }}
        </v-card-title>
        
        <v-card-text class="pt-4">
          {{ message }}
        </v-card-text>
        
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            text
            @click="cancel"
          >
            Cancel
          </v-btn>
          <v-btn
            :color="confirmColor"
            text
            @click="confirm"
          >
            {{ confirmText }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  `,
  props: {
    value: Boolean,
    title: {
      type: String,
      default: 'Confirm Action'
    },
    message: {
      type: String,
      default: 'Are you sure you want to proceed?'
    },
    confirmText: {
      type: String,
      default: 'Confirm'
    },
    confirmColor: {
      type: String,
      default: 'primary'
    },
    icon: {
      type: String,
      default: 'mdi-alert-circle'
    },
    iconColor: {
      type: String,
      default: 'warning'
    }
  },
  computed: {
    dialog: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit('input', val);
      }
    }
  },
  methods: {
    confirm() {
      this.$emit('confirm');
      this.dialog = false;
    },
    cancel() {
      this.$emit('cancel');
      this.dialog = false;
    }
  }
} 