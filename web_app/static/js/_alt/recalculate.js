// This function will be triggered when the "New Test Cases" tab is clicked.
function recalculateTestCases() {
    // Perform the fetch request to recalculate the test cases
    fetch('/recalculate_test_cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === "success") {
            // Update the "New Test Cases" content with the new HTML data
            document.getElementById('new-test-cases').innerHTML = data.new_test_cases_html;

            // Switch to the "New Test Cases" tab
            document.querySelectorAll('.tab-button').forEach((button) => {
                button.classList.remove('active');
            });
            document.querySelector('[data-tab="new-test-cases"]').classList.add('active');
            
            document.querySelectorAll('.tab-content').forEach((content) => {
                content.classList.remove('active');
            });
            document.getElementById('new-test-cases').classList.add('active');

            // change the Test button color
            var testButton = document.getElementById('test-btn');
            testButton.style.backgroundColor = 'rgb(68, 152, 173)';

        } else {
            console.error("Error:", data.message);
        }
    })
    .catch(error => {
        console.error("Error:", error);
    });
}



