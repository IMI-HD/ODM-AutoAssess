var editor;
var lastClickedCell;

document.addEventListener('DOMContentLoaded', function () {
    var popupInput = document.getElementById('popup-input');
    var saveButton = document.getElementById('save-button');
    var cancelButton = document.getElementById('cancel-button');
    var popup = document.getElementById('edit-popup');
    //var lastClickedCell;

    // Initialize CodeMirror for syntax highlighting
    editor = CodeMirror.fromTextArea(popupInput, {
        mode: "python",  // Python-like highlighting
        theme: "default",  // You can use other CodeMirror themes like 'monokai'
        autoCloseBrackets: true,
        matchBrackets: true,
        lint: true, // Enable linter for syntax error messages
        extraKeys: { "Ctrl-Space": "autocomplete" }  // Enable auto-completion
    });

    // Event listener for table cell clicks
    document.querySelectorAll('.editable').forEach(function (cell) {
        cell.addEventListener('click', function () {
            lastClickedCell = this;
            var cellText = lastClickedCell.textContent.trim();

            // Show the popup and set editor content
            showPopupWithEditor(cellText);
        });
    });

    function showPopupWithEditor(cellText) {
        var popup = document.getElementById('edit-popup');
        popup.style.display = 'block'; // Show the popup

        editor.setValue(cellText); // Set the editor content

        // Use requestAnimationFrame to ensure focus happens after rendering
        requestAnimationFrame(function() {
            editor.focus(); // Focus the editor
        });
    }

    // Save the edited content
    saveButton.addEventListener('click', function () {
        var newText = editor.getValue();  // Get the text from CodeMirror editor

        if (validateText(newText)) {
            lastClickedCell.textContent = newText;  // Update the cell with the new text
            closePopup();
            saveTableToServer();  // Save the updated table to the server
        } else {
            alert("Invalid text. Please enter a valid value.");
        }
    });

    // Cancel the edit
    cancelButton.addEventListener('click', function () {
        closePopup();
    });

    function closePopup() {
        popup.style.display = 'none';  // Hide the popup
    }

    // Setup drag functionality for the popup
    setupPopupDrag();

    function setupPopupDrag() {
        var isDragging = false;
        var offsetX = 0, offsetY = 0;

        popup.addEventListener('mousedown', function (e) {
            if (e.target === this || e.target.classList.contains('drag-handle')) {
                isDragging = true;
                var popupRect = popup.getBoundingClientRect();
                offsetX = e.clientX - popupRect.left;
                offsetY = e.clientY - popupRect.top;
                e.preventDefault();

                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onMouseUp);
            }
        });

        function onMouseMove(e) {
            if (!isDragging) return;

            var newLeft = e.clientX - offsetX;
            var newTop = e.clientY - offsetY;

            // Ensure popup stays in the viewport
            newLeft = Math.max(0, Math.min(window.innerWidth - popup.offsetWidth, newLeft));
            newTop = Math.max(0, Math.min(window.innerHeight - popup.offsetHeight, newTop));

            popup.style.left = newLeft + 'px';
            popup.style.top = newTop + 'px';
        }

        function onMouseUp() {
            isDragging = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        }
    }
});


document.getElementById("toggle-examples").addEventListener("click", function () {
    const exampleContainer = document.getElementById("example-container");
    const button = this;

    if (!exampleContainer.innerHTML.trim()) {
        // Load examples only once
        fetch('/static/examples.html')
            .then(response => response.text())
            .then(html => {
                exampleContainer.innerHTML = html;  // Insert the HTML
                exampleContainer.style.display = "block"; // Make it visible
                button.textContent = "❌";
            })
            .catch(error => console.error("Error loading examples:", error));
    } else {
        // Toggle visibility
        if (exampleContainer.style.display === "none" || !exampleContainer.style.display) {
            exampleContainer.style.display = "block";
            button.textContent = "❌";
        } else {
            exampleContainer.style.display = "none";
            button.textContent = "Help?";
        }
    }
});


