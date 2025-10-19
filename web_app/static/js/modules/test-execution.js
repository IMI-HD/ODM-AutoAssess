/**
 * Test-Execution Modul für ODM-AutoAssess
 */

export function runSeleniumTests() {
  this.testRunning = true;
  this.testButtonDisabled = true;
  this.allureButtonDisabled = true;
  
  // Benachrichtigung anzeigen
  this.showSnackbar("Tests are being executed. This may take some time...");
  
  // Get current project_id if available
  const projectId = (this.isAuthenticated && this.currentProject) ? this.currentProject.id : null;
  const requestData = projectId ? { project_id: projectId } : {};
  
  axios.post("/run_selenium_tests", requestData)
    .then(response => {
      if (response.data.status && response.data.task_id) {
        const taskId = response.data.task_id;
        
        // Status regelmäßig prüfen
        this.statusCheckInterval = setInterval(() => {
          this.checkTestStatus(taskId);
        }, 5000);
      } else {
        this.showSnackbar("Error: " + (response.data.error || "Unknown error"));
        this.testButtonDisabled = false;
        this.testRunning = false;
      }
    })
    .catch(error => {
      console.error("Error when executing the tests:", error);
      this.showSnackbar("Error when executing the tests");
      this.testButtonDisabled = false;
      this.testRunning = false;
    });
}

export function checkTestStatus(taskId) {
  // Timeout-Zähler hinzufügen
  if (!this.checkCounter) this.checkCounter = 0;
  this.checkCounter++;
  
  // Nach 30 Versuchen (ca. 2,5 Minuten) automatisch abbrechen
  if (this.checkCounter > 30) {
    clearInterval(this.statusCheckInterval);
    this.showSnackbar("Test-Timeout: The process was automatically terminated after 2.5 minutes", "error");
    this.testButtonDisabled = false;
    this.testRunning = false;
    this.checkCounter = 0;
    return;
  }
  
  axios.get(`/test_status/${taskId}`)
    .then(response => {
      console.log("Test Status:", response.data); // Log für Debugging
      
      if (response.data.status === "completed") {
        clearInterval(this.statusCheckInterval);
        this.showSnackbar("Tests successfully completed!");
        this.allureButtonDisabled = false;
        this.testButtonDisabled = false;
        this.testRunning = false;
        this.checkCounter = 0;
      } else if (response.data.status === "failed") {
        clearInterval(this.statusCheckInterval);
        this.showSnackbar("Tests failed!");
        this.testButtonDisabled = false;
        this.testRunning = false;
        this.checkCounter = 0;
      } else {
        // Zeige den Status an
        if (this.checkCounter % 5 === 0) { // Nur alle 5 Checks anzeigen
          this.showSnackbar(`Test is running: ${response.data.state || 'pending'}`);
        }
      }
    })
    .catch(error => {
      console.error("Error when retrieving the test status:", error);
      clearInterval(this.statusCheckInterval);
      this.showSnackbar("Error when retrieving the test status");
      this.testButtonDisabled = false;
      this.testRunning = false;
      this.checkCounter = 0;
    });
}

export function runAllureServer() {
  this.generatingReport = true;
  this.showSnackbar("Generating test reports, please wait...");
  
  // Get current project_id if available
  const projectId = (this.isAuthenticated && this.currentProject) ? this.currentProject.id : null;
  const requestData = projectId ? { project_id: projectId } : {};
  
  axios.post("/run_allure_server", requestData)
    .then(response => {
      if (response.data.url) {
        console.log("Open Allure report under:", response.data.url);
        window.open(response.data.url, "_blank");
        this.showSnackbar("Test reports are ready! Will be opened in a new window.");
      } else {
        this.showSnackbar("Error when generating the Allure report: " + response.data.error);
      }
      this.generatingReport = false;
    })
    .catch(error => {
      console.error("Error:", error);
      this.showSnackbar("Error when generating the Allure report");
      this.generatingReport = false;
    });
}

export function checkExistingTestResults() {
  // Get current project_id if available
  const projectId = (this.isAuthenticated && this.currentProject) ? this.currentProject.id : null;
  const params = projectId ? { project_id: projectId } : {};
  
  axios.get("/check_test_results", { params })
    .then(response => {
      if (response.data.has_results) {
        console.log(`Found ${response.data.result_count} existing test result files`);
        this.allureButtonDisabled = false;
      } else {
        console.log("No existing test results found");
        this.allureButtonDisabled = true;
      }
    })
    .catch(error => {
      console.error("Error checking for existing test results:", error);
      this.allureButtonDisabled = true;
    });
}

export function cancelTests() {
  if (this.statusCheckInterval) {
    clearInterval(this.statusCheckInterval);
    this.statusCheckInterval = null;
  }
  
  this.showSnackbar("Tests were manually cancelled");
  this.testButtonDisabled = false;
  this.testRunning = false;
  this.checkCounter = 0;
  
  // Optional: Backend über Abbruch informieren
  // axios.post("/cancel_test", { /* Daten */ });
} 