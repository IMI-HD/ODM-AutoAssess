export default {
  name: 'MetadataStructureCard',
  template: `
    <v-card class="mb-6" elevation="1">
      <v-card-title class="d-flex justify-space-between">
        <span>Metadata Structure</span>
        <v-btn icon @click="$emit('show-metadata-dialog')">
          <v-icon>mdi-arrow-expand</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text class="text-center pa-10">
        <v-avatar size="80" color="primary lighten-5" class="mb-4">
          <v-icon size="40" color="primary">mdi-form-select</v-icon>
        </v-avatar>
        <h3 class="text-h5 mb-2">{{ odmInfo.fileOID || 'ODM' }} Metadata Structure</h3>
        <p class="text-body-2 mb-6 grey--text">Interactive visualization available in full view</p>
        
        <v-btn 
          outlined 
          color="primary" 
          class="px-6" 
          @click="$emit('show-metadata-dialog')"
        >
          <v-icon left>mdi-eye</v-icon>
          View Full Structure
        </v-btn>
      </v-card-text>
    </v-card>
  `,
  props: {
    odmInfo: {
      type: Object,
      default: () => ({})
    }
  }
}
