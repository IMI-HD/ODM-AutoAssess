export default {
  name: 'OdmInfoCard',
  template: `
    <v-card class="mb-6" elevation="1">
      <v-card-title class="d-flex justify-space-between">
        <span>ODM Information</span>
      </v-card-title>
      <v-card-text>
        <v-simple-table>
          <template v-slot:default>
            <tbody>
              <table class="info-table" style="width: 100%">
                <tr>
                  <th>Description</th>
                  <td>{{ odmInfo.description || '-' }}</td>
                </tr>
                <tr>
                  <th>FileOID</th>
                  <td>{{ odmInfo.fileOID || '-' }}</td>
                </tr>
                <tr>
                  <th>CreationDateTime</th>
                  <td>{{ odmInfo.creationDateTime || '-' }}</td>
                </tr>
                <tr>
                  <th>ODMVersion</th>
                  <td>{{ odmInfo.odmVersion || '-' }}</td>
                </tr>
                <tr>
                  <th>MetaDataVersionOID</th>
                  <td>{{ odmInfo.metaDataVersionOID || '-' }}</td>
                </tr>
                <tr>
                  <th>Study Name</th>
                  <td>{{ odmInfo.studyName || '-' }}</td>
                </tr>
                <tr>
                  <th>Protocol Name</th>
                  <td>{{ odmInfo.protocolName || '-' }}</td>
                </tr>
              </table>
            </tbody>
          </template>
        </v-simple-table>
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
