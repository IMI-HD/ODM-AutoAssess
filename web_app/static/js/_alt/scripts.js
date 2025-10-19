document.addEventListener("DOMContentLoaded", function() {
    // Elemente abrufen
    const okButton = document.getElementById('ok-button');
    const confirmButton = document.getElementById('confirm-upload');
    const cancelButton = document.getElementById('cancel-upload');
    const confirmationDialog = document.getElementById('confirmation-dialog');
    const overlay = document.getElementById('overlay');
    const uploadForm = document.getElementById('upload-form');

    // OK-Button: Zeige Bestätigungsdialog
    okButton.addEventListener('click', function(event) {
        event.preventDefault();
        confirmationDialog.style.display = 'block';
        overlay.style.display = 'block';
        disableAllureButton();
    });

    // Bestätigung: Absenden des Formulars
    confirmButton.addEventListener('click', function() {
        confirmationDialog.style.display = 'none';
        overlay.style.display = 'none';
        uploadForm.submit(); // Jetzt wird das Formular wirklich abgeschickt
        disableAllureButton();
    });

    // Abbrechen: Dialog ausblenden
    cancelButton.addEventListener('click', function() {
        confirmationDialog.style.display = 'none';
        overlay.style.display = 'none';
    });
});

function runAllureServer() {
    showNotification("Generating test reports, please wait...");

    fetch("/run_allure_server", { 
        method: "POST",
        headers: { "Content-Type": "application/json" }
    })
    .then(response => response.json())
    .then(data => {
        if (data.url) {
            console.log("Opening Allure report at:", data.url);
            window.open(data.url, "_blank");  // ✅ Opens Allure report in a new tab
            showNotification("Test reports are ready! Opening in a new window.");
        } else {
            showNotification("Failed to generate Allure report: " + data.error);
        }
    })
    .catch(error => {
        console.error("Error:", error);
        showNotification("Error generating Allure report");
    });
}


// Function to enable the "Generate Allure Report" button
function enableAllureButton() {
    var allureButton = document.getElementById('generate-allure-btn');
    allureButton.disabled = false;
    allureButton.style.backgroundColor = 'rgb(68, 152, 173)';
}

// Function to disable the "Generate Allure Report" button
function disableAllureButton() {
    var allureButton = document.getElementById('generate-allure-btn');
    allureButton.disabled = true;
    allureButton.style.backgroundColor = '#ccc';  // Gray background for disabled button
}


// Function to run Selenium tests
function runSeleniumTests() {
    disableAllureButton();

    var testButton = document.getElementById('test-btn');
    testButton.disabled = true;

    if (testButton.style.backgroundColor !== 'rgb(68, 152, 173)') {
        showNotification("You running tests before redefining metadata and recalculating test cases", 4000);
    }

    // Show a persistent notification while tests are running
    let notificationId = showPersistentNotification("Running tests... This may take some time");

    // Send an AJAX request to execute the tests
    var xhr = new XMLHttpRequest();
    xhr.open("POST", "/run_selenium_tests", true);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            var response = JSON.parse(xhr.responseText);

            if (xhr.status === 200 && response.status && response.task_id) {
                let taskId = response.task_id; // Store the task ID instead of process PID
                
                // Check the test status in intervals
                let checkInterval = setInterval(function() {
                    checkTestStatus(taskId, notificationId, checkInterval);
                }, 5000); // Check every 5 seconds
            } else {
                updateNotification(notificationId, "Error: " + (response.error || "Unknown error"), true);
                testButton.disabled = false;
            }
        }
    };
    xhr.send(JSON.stringify({}));
}

// Function to check test status periodically
function checkTestStatus(taskId, notificationId, interval) {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", `/test_status/${taskId}`, true);
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            var response = JSON.parse(xhr.responseText);

            if (xhr.status === 200 && response.status === "completed") {
                clearInterval(interval); // Stoppe die wiederholte Abfrage
                updateNotification(notificationId, "Tests completed successfully!");
                enableAllureButton();
                document.getElementById('test-btn').disabled = false;
            } else if (xhr.status !== 200 || response.status === "unknown") {
                clearInterval(interval);
                updateNotification(notificationId, "Error: Test status unknown or failed!", true);
                document.getElementById('test-btn').disabled = false;
            }
        }
    };
    xhr.send();
}

// Function to show a persistent notification
function showPersistentNotification(message) {
    let notification = document.createElement("div");
    notification.className = "notification persistent";
    notification.innerText = message;
    notification.id = "persistentNotification";
    notification.style.cssText = 'padding: 3px; border: 3px;  background-color: #194f85; color: #fff; border-radius: 4px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2); display: flex; justify-content: center; align-items: center; text-align: center;';
    document.body.appendChild(notification);
    return "persistentNotification"; // Return the ID for updating later
}

// Function to update or remove the notification
function updateNotification(notificationId, newMessage, isError = false) {
    let notification = document.getElementById(notificationId);
    if (notification) {
        notification.innerText = newMessage;
        if (isError) {
            notification.style.backgroundColor = "red"; // Highlight errors in red
        } else {
            setTimeout(() => {
                notification.remove(); // Remove success message after a delay
            }, 4000);
        }
    }
}

function loadLogs() {
    fetch("/get_logs")
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => { throw new Error(err.error); });
            }
            return response.json();
        })
        .then(data => {
            document.getElementById("log-container").innerHTML = data.log_content;
        })
        .catch(error => {
            document.getElementById("log-container").innerHTML = "Error loading logs: " + error.message;
        });
}

document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        button.classList.add('active');
        document.getElementById(button.dataset.tab).classList.add('active');
    });
});

function loadSVG() {
    fetch("/get_svg") 
        .then(response => {
            if (!response.ok) {
                throw new Error("Error loading SVG: " + response.status);
            }
            return response.text();
        })
        .then(svgContent => {
            let svgContainer = document.getElementById("svg-container");
            svgContainer.innerHTML = svgContent;

            // Warte, bis das SVG-Element im DOM verfügbar ist
            setTimeout(() => {
                let svgElement = svgContainer.querySelector("svg");
                if (svgElement) {
                    initializeSvgPanZoom(svgElement);
                } else {
                    console.error("SVG-Element nicht gefunden!");
                }
            }, 50); // Kurze Verzögerung, um das SVG sicher in den DOM zu laden
        })
        .catch(error => {
            document.getElementById("svg-container").innerHTML = `<p style="color: red;">${error.message}</p>`;
        });
}

function initializeSvgPanZoom(svgElement) {
    try {
        let panZoomInstance = svgPanZoom(svgElement, {
            zoomEnabled: true,
            controlIconsEnabled: true,
            fit: false, // Verhindert, dass das SVG beim Start die gesamte Fläche einnimmt
            center: true, // Startet das SVG zentriert
            minZoom: 0.5, // Mindest-Zoom
            maxZoom: 5,   // Maximal-Zoom
            contain: true // Hält das SVG innerhalb des Containers
        });

        // Optional: Mit Mausrad zoomen (aber nur SVG, nicht das App-Fenster)
        document.getElementById("svg-container").addEventListener("wheel", function(event) {
            event.preventDefault(); // Verhindert Scrollen der Seite
            let zoomFactor = event.deltaY > 0 ? 0.9 : 1.1;
            panZoomInstance.zoomBy(zoomFactor);
        });

        // Falls Fenstergröße sich ändert, SVG anpassen
        window.addEventListener("resize", () => {
            panZoomInstance.resize();
        });

    } catch (error) {
        console.error("Fehler beim Initialisieren von svgPanZoom:", error);
    }
}

document.addEventListener("DOMContentLoaded", function() {
    loadSVG();
});

document.querySelectorAll('.sub-tab-button').forEach(button => {
    button.addEventListener('click', function () {
        document.querySelectorAll('.sub-tab-button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.sub-tab-content').forEach(content => content.classList.remove('active'));

        this.classList.add('active');
        document.getElementById(this.getAttribute('data-sub-tab')).classList.add('active');
    });
});

// Utility Function: Show Notification
function showNotification(message, duration = 3000) {
    var notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); padding: 20px; background-color: #194f85; color: #fff; border-radius: 5px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2); z-index: 9999; width: 300px; height: 150px; display: flex; justify-content: center; align-items: center; text-align: center;';
    document.body.appendChild(notification);
    setTimeout(() => document.body.removeChild(notification), duration);
}



