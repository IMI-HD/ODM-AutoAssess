export default {
  name: 'MetadataDefinitionTable',
  template: `
    <v-card flat>
      <v-card-title class="d-flex justify-space-between">
        <span>{{ title }}</span>
        <v-btn color="primary" @click="$emit('refresh')" class="mr-2 modern-btn">
          <v-icon left>mdi-refresh</v-icon>
          Refresh
        </v-btn>
      </v-card-title>
      
      <v-card-text>
        <div v-if="loading" class="text-center py-4">
          <v-progress-circular indeterminate color="primary"></v-progress-circular>
          <div class="mt-2">Data is loading...</div>
        </div>
        
        <div v-else-if="error" class="text-center py-4">
          <v-icon color="error" large>mdi-alert-circle</v-icon>
          <div class="mt-2 error--text">{{ error }}</div>
          <v-btn color="primary" class="mt-3 modern-btn" @click="$emit('refresh')">
            <v-icon left>mdi-refresh</v-icon>
            Try again
          </v-btn>
        </div>
        
        <v-data-table
          v-else
          :headers="tableHeaders"
          :items="data"
          class="elevation-1"
          :no-data-text="'No data available'"
          :items-per-page="10"
        >
          <!-- Display of formal expression with edit possibility -->
          <template v-slot:item.FormalExpression="{ item }">
            <div class="expression-cell">
              <v-tooltip bottom>
                <template v-slot:activator="{ on, attrs }">
                  <div 
                    class="expression-text" 
                    v-bind="attrs"
                    v-on="on"
                    style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
                  >
                    {{ item.FormalExpression }}
                  </div>
                </template>
                <span>{{ item.FormalExpression }}</span>
              </v-tooltip>
            </div>
          </template>
          
          <!-- Status Spalte mit v-chip -->
          <template v-slot:item.InUseStatus="{ item }">
            <v-chip
              :color="item.InUseStatus === 'Used' ? 'success' : 'grey'"
              small
              label
              text-color="white"
            >
              {{ item.InUseStatus }}
            </v-chip>
          </template>
          
          <!-- Aktionen-Spalte -->
          <template v-slot:item.actions="{ item }">
            <v-btn
              small
              color="primary"
              text
              class="modern-btn"
              @click="handleEditClick(item)"
            >
              <v-icon small left>mdi-pencil</v-icon>
              Edit 
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  `,
  props: {
    title: String,
    data: {
      type: Array,
      default: () => []
    },
    loading: Boolean,
    error: String,
    type: String
  },
  computed: {
    tableHeaders() {
      const baseHeaders = [
        { text: 'OID', value: 'OID', width: '100px' },
        { text: 'Name', value: 'Name', width: '120px' }
      ];
      
      if (this.type === 'methods') {
        baseHeaders.push({ text: 'Type', value: 'Type', width: '150px' });
      }
      
      baseHeaders.push(
        { text: 'Description', value: 'Description', width: '150px' },
        { text: 'FormalExpression', value: 'FormalExpression' },
        { text: 'Status', value: 'InUseStatus', width: '100px' },
        { text: 'Actions', value: 'actions', sortable: false, width: '120px' }
      );
      
      return baseHeaders;
    }
  },
  methods: {
    handleEditClick(item) {
      console.log('Edit button clicked for item:', item);
      this.$emit('edit-item', item);
    }
  }
}
