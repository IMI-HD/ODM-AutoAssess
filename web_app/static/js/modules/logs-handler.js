/**
 * ODM-AutoAssess - Log Management
 * Functions for managing and displaying execution logs
 */

/**
 * Load logs from server
 */
export function refreshLogs() {
  this.logsLoading = true;
  this.logsError = null;
  
  axios.get('/get_logs')
    .then(response => {
      if (response.data.log_content) {
        this.logContent = response.data.log_content;
      } else {
        this.logsError = 'No log content received';
      }
    })
    .catch(error => {
      console.error('Error loading logs:', error);
      if (error.response && error.response.data && error.response.data.error) {
        this.logsError = error.response.data.error;
      } else {
        this.logsError = 'Failed to load logs: ' + (error.message || 'Unknown error');
      }
    })
    .finally(() => {
      this.logsLoading = false;
    });
}

/**
 * Download logs as text file
 */
export function downloadLogs() {
  if (!this.logContent) return;
  
  // Remove HTML tags to get plain text
  const plainText = this.logContent
    .replace(/<pre>/g, '')
    .replace(/<\/pre>/g, '')
    .replace(/<span[^>]*>/g, '')
    .replace(/<\/span>/g, '')
    .replace(/<br>/g, '\n');
  
  // Create blob and initiate download
  const blob = new Blob([plainText], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'execution_logs.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Clear logs on server
 */
export function clearLogs() {
  // Show confirmation dialog first
  this.showConfirmDialog({
    title: 'Clear Logs',
    message: 'Are you sure you want to clear all logs? This action cannot be undone.',
    icon: 'mdi-delete',
    iconColor: 'warning',
    confirmText: 'Clear Logs',
    confirmColor: 'warning'
  }).then(confirmed => {
    if (!confirmed) return;
    
    // Clear logs on server
    axios.post('/clear_logs')
      .then(response => {
        if (response.data.status === 'success') {
          this.showSnackbar('Logs cleared successfully', 'success');
          // Clear local log content
          this.logContent = '';
          // Optionally refresh to show empty state
          this.refreshLogs();
        } else {
          this.showSnackbar('Error clearing logs: ' + response.data.message, 'error');
        }
      })
      .catch(error => {
        console.error('Error clearing logs:', error);
        this.showSnackbar('Failed to clear logs: ' + (error.response?.data?.message || error.message), 'error');
      });
  });
}
