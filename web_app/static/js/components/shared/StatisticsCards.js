export default {
  name: 'StatisticsCards',
  template: `
    <v-row>
      <v-col cols="12" sm="6" md="3" v-for="stat in statisticsData" :key="stat.key">
        <v-card 
          class="stat-card" 
          outlined 
          :class="{ 'stat-card-clickable': stat.navigable }"
          @click="handleStatCardClick(stat)"
        >
          <v-card-text>
            <div class="stat-icon" :class="stat.colorClass">
              <v-icon :color="stat.color" x-large>{{ stat.icon }}</v-icon>
            </div>
            
            <!-- Combined Card Layout for Code Lists -->
            <div v-if="stat.combined" class="combined-stats">
              <div class="d-flex justify-space-between align-center mb-2">
                <div class="text-center flex-grow-1">
                  <div class="stat-value" :class="stat.colorClass">{{ stat.value }}</div>
                  <div class="stat-label-small">{{ stat.label }}</div>
                </div>
                <v-divider vertical class="mx-2"></v-divider>
                <div class="text-center flex-grow-1">
                  <div class="stat-value" :class="stat.colorClass">{{ stat.value2 }}</div>
                  <div class="stat-label-small">{{ stat.label2 }}</div>
                </div>
              </div>
            </div>
            
            <!-- Regular Card Layout -->
            <div v-else>
              <div class="stat-value" :class="stat.colorClass">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
            
            <div v-if="stat.navigable" class="stat-navigate-hint">
              <v-icon small color="grey">mdi-cursor-pointer</v-icon>
              <span class="caption grey--text">Click to view details</span>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  `,
  props: {
    stats: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    statisticsData() {
      if (!this.stats) return [];
      
      return [
        {
          key: 'studyEvents',
          icon: 'mdi-calendar-clock',
          value: this.stats.studyEvents || 0,
          label: 'Study Events',
          color: 'purple',
          colorClass: 'purple--text',
          navigable: true,
          metadataPanel: 'studyEvents'
        },
        {
          key: 'forms',
          icon: 'mdi-form-select',
          value: this.stats.forms || 0,
          label: 'Forms',
          color: 'primary',
          colorClass: 'primary--text',
          navigable: true,
          metadataPanel: 'forms'
        },
        {
          key: 'itemGroups',
          icon: 'mdi-format-list-group',
          value: this.stats.itemGroups || 0,
          label: 'Item Groups',
          color: 'primary',
          colorClass: 'primary--text',
          navigable: true,
          metadataPanel: 'itemGroups'
        },
        {
          key: 'items',
          icon: 'mdi-help-circle-outline',
          value: this.stats.items || 0,
          label: 'Questions (Items)',
          color: 'indigo',
          colorClass: 'indigo--text',
          navigable: true,
          metadataPanel: 'items'
        },
        {
          key: 'codeLists',
          icon: 'mdi-menu',
          value: this.stats.codeLists || 0,
          value2: this.stats.codeListItems || 0,
          label: 'Code Lists',
          label2: 'Code List Items',
          color: 'orange',
          colorClass: 'orange--text',
          navigable: true,
          metadataPanel: 'codeLists',
          combined: true
        },
        {
          key: 'methods',
          icon: 'mdi-calculator',
          value: this.stats.methods || 0,
          label: 'Methods/Calculations',
          color: 'green',
          colorClass: 'green--text',
          navigable: true,
          metadataPanel: 'methods'
        },
        {
          key: 'conditions',
          icon: 'mdi-not-equal-variant',
          value: this.stats.conditions || 0,
          label: 'Conditions',
          color: 'red',
          colorClass: 'red--text',
          navigable: true,
          metadataPanel: 'conditions'
        },
        {
          key: 'languages',
          icon: 'mdi-translate',
          value: this.stats.languages || 0,
          label: 'Languages',
          color: 'teal',
          colorClass: 'teal--text',
          navigable: false // No specific panel for languages
        }
      ];
    }
  },
  methods: {
    handleStatCardClick(stat) {
      if (!stat.navigable) return;
      
      console.log('StatisticsCard clicked:', stat.key, 'navigating to panel:', stat.metadataPanel);
      
      // Navigate to metadata page and specific panel
      this.$emit('navigate-to-metadata', {
        panel: stat.metadataPanel,
        key: stat.key
      });
    }
  }
}
