/**
 * ODM-AutoAssess - JSON-Verwaltung
 * Funktionen für die Anzeige und den Export von JSON-Daten
 */

/**
 * Lädt alle JSON-Metadaten vom Server
 */
export function loadJsonMetadata() {
  this.loadingJsonMetadata = true;
  
  // Get current project ID (only for authenticated users with loaded projects)
  const projectId = (this.isAuthenticated && this.currentProject) ? this.currentProject.id : null;
  
  // Lade jede Datei einzeln
  const fileTypes = [
    'odm_info', 
    'study_events', 
    'forms', 
    'item_group_defs', 
    'item_defs', 
    'code_lists', 
    'condition_defs', 
    'method_defs', 
    'measurement_units'
  ];
  
  // Erstelle ein Array von Promises für alle Anfragen
  const promises = fileTypes.map(fileType => {
    const url = projectId ? `/get_json_metadata?type=${fileType}&project_id=${projectId}` : `/get_json_metadata?type=${fileType}`;
    
    // Bestimme den richtigen Speicherort basierend auf fileType
    let targetProperty;
    switch(fileType) {
      case 'odm_info':
        targetProperty = 'odmInfo';
        break;
      case 'study_events':
        targetProperty = 'studyEvents';
        break;
      case 'forms':
        targetProperty = 'forms';
        break;
      case 'item_group_defs':
        targetProperty = 'itemGroupDefs';
        break;
      case 'item_defs':
        targetProperty = 'itemDefs';
        break;
      case 'code_lists':
        targetProperty = 'codeLists';
        break;
      case 'condition_defs':
        targetProperty = 'conditionDefs';
        break;
      case 'method_defs':
        targetProperty = 'methodDefs';
        break;
      case 'measurement_units':
        targetProperty = 'measurementUnits';
        break;
    }
    
    return axios.get(url)
      .then(response => {
        // Convert objects to arrays for table display (but not for odmInfo)
        let data = response.data;
        if (data && typeof data === 'object' && !Array.isArray(data) && targetProperty !== 'odmInfo') {
          // Convert object to array of values for table display
          data = Object.values(data);
        }
        
        if (targetProperty) {
          // Use Vue.set for reactive updates
          this.$set(this.jsonMetadata, targetProperty, data);
        }
        
        return data;
      })
      .catch(error => {
        console.error(`Error loading ${fileType}:`, error);
        // Set to empty array/object so the UI shows "no data" instead of hiding the section
        let defaultValue = targetProperty === 'odmInfo' ? {} : [];
        if (targetProperty) {
          this.$set(this.jsonMetadata, targetProperty, defaultValue);
        }
        return defaultValue;
      });
  });
  
  // Warte auf alle Promises und gib ein Promise zurück
  return Promise.all(promises)
    .then(results => {
      console.log('All JSON metadata loaded:', results);
      
      // Lade auch die kompletten Metadaten
      return axios.get('/get_json_metadata?type=metadata_complete')
        .then(response => {
          this.jsonMetadata.complete = response.data;
          console.log('Complete metadata loaded');
          return response.data;
        })
        .catch(error => {
          console.error('Error loading complete metadata:', error);
          return null;
        });
    })
    .finally(() => {
      this.loadingJsonMetadata = false;
      console.log('JSON metadata loading completed');
      console.log('Available itemDefs:', this.jsonMetadata.itemDefs?.length || 0);
    });
}

/**
 * Lädt JSON-Metadaten für einen bestimmten Typ
 */
export function loadJsonMetadataType(fileType) {
  // Get current project ID (only for authenticated users with loaded projects)
  const projectId = (this.isAuthenticated && this.currentProject) ? this.currentProject.id : null;
  const url = projectId ? `/get_json_metadata?type=${fileType}&project_id=${projectId}` : `/get_json_metadata?type=${fileType}`;
  
  return axios.get(url)
    .then(response => {
      console.log(`${fileType} JSON data loaded:`, response.data);
      return response.data;
    })
    .catch(error => {
      console.error(`Error loading ${fileType}:`, error);
      throw error;
    });
}

/**
 * Exportiert JSON-Daten als Datei
 */
export function downloadJsonFile(fileType) {
  console.log('Downloading JSON file:', fileType);
  
  // Erstelle einen temporären Link zum Download
  const link = document.createElement('a');
  link.href = `/download_json_metadata?type=${fileType}`;
  link.download = `${fileType}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
