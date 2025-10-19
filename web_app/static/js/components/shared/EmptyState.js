export default {
  name: 'EmptyState',
  template: `
    <div class="empty-state">
      <div class="empty-state-icon">
        <v-icon large>{{ icon }}</v-icon>
      </div>
      <h3 class="empty-state-title">{{ title }}</h3>
      <p class="empty-state-description">{{ description }}</p>
      <v-btn 
        v-if="buttonText" 
        color="primary" 
        @click="$emit('button-click')"
      >
        {{ buttonText }}
      </v-btn>
    </div>
  `,
  props: {
    icon: {
      type: String,
      default: 'mdi-information-outline'
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    buttonText: {
      type: String,
      default: ''
    }
  }
}
