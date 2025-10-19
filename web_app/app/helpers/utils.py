import os
import uuid
import json
import logging
import glob
import re
from bs4 import BeautifulSoup
from flask import send_file, session, make_response
import time

try:
    import pdfkit

    PDFKIT_AVAILABLE = True
except ImportError:
    PDFKIT_AVAILABLE = False
    pdfkit = None

try:
    from docx import Document

    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False
    Document = None


def allowed_file(filename, allowed_extensions):
    """Check if the file extension is allowed."""
    return "." in filename and filename.rsplit(".", 1)[1].lower() in allowed_extensions


def get_user_folder(base_folder):
    """Get the folder specific to the user session."""
    user_id = session.get("user_id")
    if not user_id:
        user_id = str(uuid.uuid4())
        session["user_id"] = user_id

    user_folder = os.path.join(base_folder, user_id)
    os.makedirs(user_folder, exist_ok=True)
    log_folder = os.path.join(user_folder, "logs")
    allure_results_folder = os.path.join(user_folder, "allure-results")
    new_methods_conditions_folder = os.path.join(user_folder, "NewMethods&Conditions")
    os.makedirs(log_folder, exist_ok=True)
    os.makedirs(allure_results_folder, exist_ok=True)
    os.makedirs(new_methods_conditions_folder, exist_ok=True)

    return (
        user_folder,
        log_folder,
        allure_results_folder,
        new_methods_conditions_folder,
        user_id,
    )


def read_content_from_file(file_path):
    with open(file_path, "r", encoding="utf-8") as file:
        return file.read()


def save_to_pdf(html_content, pdf_name):
    if not PDFKIT_AVAILABLE:
        raise ImportError("pdfkit is not installed. PDF generation is not available.")
    options = {
        "enable-local-file-access": "",
        "encoding": "UTF-8",
    }
    pdfkit.from_file(html_content, pdf_name, options=options)


def save_to_word(html_file, word_file):
    if not DOCX_AVAILABLE:
        raise ImportError(
            "python-docx is not installed. Word document generation is not available."
        )

    with open(html_file, "r", encoding="utf-8") as f:
        html_content = f.read()

    soup = BeautifulSoup(html_content, "html.parser")
    doc = Document()

    for element in soup.find_all():
        if element.name == "p":
            doc.add_paragraph(element.text)
        elif element.name == "h1":
            doc.add_heading(element.text, level=1)
        elif element.name == "h2":
            doc.add_heading(element.text, level=2)
        elif element.name == "ul" or element.name == "ol":
            for li in element.find_all("li"):
                doc.add_paragraph(f"• {li.text}")
        elif element.name == "table":
            table = doc.add_table(rows=1, cols=1)
            for i, tr in enumerate(element.find_all("tr")):
                cells = tr.find_all(["td", "th"])
                if i == 0:
                    table = doc.add_table(rows=1, cols=len(cells))
                    table.style = "Table Grid"
                    hdr_cells = table.rows[0].cells
                    for j, cell in enumerate(cells):
                        hdr_cells[j].text = cell.text.strip()
                else:
                    row = table.add_row().cells
                    for j, cell in enumerate(cells):
                        row[j].text = cell.text.strip()

    doc.save(word_file)


def compare_formulas(user_result, tool_result):
    """Function to compare user-defined formula result with the tool's result"""
    return user_result == tool_result


def make_editable_html(pretty_table, editable_columns):
    html = pretty_table.get_html_string(attributes={"class": "table"})
    soup = BeautifulSoup(html, "html.parser")

    # Get column indices for editable columns
    header_row = soup.find("tr")
    headers = {th.text.strip(): i for i, th in enumerate(header_row.find_all("th"))}

    for row in soup.find_all("tr")[1:]:  # Skip the header row
        cells = row.find_all("td")
        for col in editable_columns:
            if col in headers:
                cell = cells[headers[col]]
                cell["class"] = cell.get("class", []) + ["editable"]
                cell["data-column"] = col

    return str(soup)


def convert_json_to_html(json_file_path, with_title=False):
    """Converts a JSON file to an HTML table representation."""
    try:
        with open(json_file_path, "r") as json_file:
            data = json.load(json_file)

        # Bestimme den Titel basierend auf dem Dateinamen
        base_name = os.path.basename(json_file_path)
        is_method = "method" in base_name
        is_condition = "condition" in base_name

        if is_method:
            title = "Method Redefinitions"
        elif is_condition:
            title = "Condition Redefinitions"
        else:
            title = "New Definitions"  # Fallback-Titel

        # Start the HTML content
        html_content = ""

        # Add title if with_title is True
        if with_title:
            html_content += f'<h2 class="table-title">{title}</h2>\n'

        # Erstelle die Kopfzeile dynamisch
        html_content += """
        <table class="table">
            <thead>
                <tr>
                    <th></th>
                    <th>OID</th>
                    <th>Name</th>
        """

        if is_method:
            html_content += "<th>Type</th>"

        html_content += """
                    <th>Description</th>
                    <th>Formal Expression</th>
                    <th>In Use Status</th>
                </tr>
            </thead>
            <tbody>
        """

        # Füge die Datenzeilen hinzu
        for index, item in enumerate(data, start=1):
            html_content += f"""
                <tr>
                    <td>{index}</td>
                    <td>{item.get("OID", "")}</td>
                    <td>{item.get("Name", "")}</td>
            """

            if is_method:
                html_content += f"<td>{item.get('Type', 'Computation')}</td>"

            html_content += f"""
                    <td>{item.get("Description", "")}</td>
                    <td class="editable" data-column="Formal Expression">{item.get("FormalExpression", "")}</td>
                    <td>{item.get("InUseStatus", "Used")}</td>
                </tr>
            """

        html_content += """
            </tbody>
        </table>
        """

        return html_content
    except Exception as e:
        return str(e)


def handle_log(log_path):
    if not log_path or not os.path.exists(log_path):
        return make_response("Log file not found.", 400)
    return send_file(log_path, as_attachment=True)


def handle_metadataTreeView(svg_path):
    if not svg_path or not os.path.exists(svg_path):
        logging.error(f"SVG file missing: {svg_path}")
        from flask import abort

        abort(404)  # Return 404 instead of redirecting
    response = send_file(
        svg_path,
        as_attachment=True,
        mimetype="image/svg+xml",
        download_name="metadata_tree.svg",
    )
    response.headers["Cache-Control"] = "no-cache"
    return response


def handle_all_above(file_base_path, user_folder):
    # Implement logic to gather all files and offer them as a zip file or similar
    pass  # Implement this based on your requirements


def combine_html_files(html_files, output_file_path):
    """
    Combines multiple HTML contents into a single HTML file.

    Parameters:
        html_files (list): List of paths to HTML files to combine.
        output_file_path (str): Path where the combined HTML file will be saved.

    Returns:
        str: Success message or error message.
    """
    try:
        combined_content_path = os.path.join(output_file_path, "combined_content.html")

        combined_content = ""

        for html_file in html_files:
            with open(html_file, "r", encoding="utf-8") as file:
                combined_content += (
                    file.read() + "\n"
                )  # Adding a newline between contents

        with open(combined_content_path, "w", encoding="utf-8") as output_file:
            output_file.write(combined_content)

        return combined_content_path  # Return the path to the combined HTML file

    except Exception as e:
        return str(e)


def convert_all_json_to_html(directory_path):
    """Converts all JSON files in a directory to HTML and combines them into one HTML file."""
    try:
        html_files = []
        combined_content = ""

        # Durchlaufe alle Dateien im Verzeichnis
        for filename in os.listdir(directory_path):
            if filename.endswith(".json"):
                json_file_path = os.path.join(directory_path, filename)

                # Konvertiere JSON zu HTML
                with_title = True
                html_content = convert_json_to_html(json_file_path, with_title)

                # Speichern des HTML-Inhalts in einer temporären Datei
                temp_html_path = os.path.join(directory_path, f"{filename}.html")
                with open(temp_html_path, "w", encoding="utf-8") as file:
                    file.write(html_content)

                html_files.append(html_content)

        # Kombiniere alle temporären HTML-Dateien in eine endgültige HTML-Datei
        if html_files:
            for html_file in html_files:
                combined_content += html_file + "\n"

            combine_html_files_path = os.path.join(
                directory_path, "combined_files.html"
            )
            with open(combine_html_files_path, "w", encoding="utf-8") as file:
                file.write(combined_content)
            return combine_html_files_path  # Rückgabe des Pfads zur kombinierten Datei
        else:
            return "No JSON files found in the directory."

    except Exception as e:
        return str(e)


def create_dynamic_handler(
    file_type, option_type, user_folder, ODMFileName, log_path, svg_path
):
    # print(f"Received file_type: {file_type}, option_type: {option_type}")
    handlers = {
        "onlyMetadata": lambda: handle_file_with_option(
            user_folder, ODMFileName, "onlyMetadata", file_type
        ),
        "MetaData&TestCases": lambda: handle_file_with_option(
            user_folder, ODMFileName, "MetaData&TestCases", file_type
        ),
        "newDefinition&TestCases": lambda: handle_file_with_option(
            user_folder, ODMFileName, "newDefinition&TestCases", file_type
        ),
        "All above": lambda: handle_file_with_option(
            user_folder, ODMFileName, "All above", file_type
        ),
        "Log report": lambda: handle_log(log_path),
        "metadataTreeView": lambda: handle_metadataTreeView(svg_path),
    }

    return handlers.get(option_type)


def find_latest_file(file_base_path, pattern):
    """Find the latest file matching the pattern in the directory."""
    files = glob.glob(os.path.join(file_base_path, pattern))
    if files:
        files.sort(key=os.path.getmtime, reverse=True)
        return files[0]
    return None


def extract_body_content(html_content):
    """Extract content between <body> and </body> tags from HTML."""
    body_match = re.search(
        r"<body[^>]*>(.*?)</body>", html_content, re.DOTALL | re.IGNORECASE
    )
    if body_match:
        return body_match.group(1)
    return html_content  # Fallback to full content if no body tags


def combine_html_bodies(file_paths, title="Combined Documentation"):
    """Combine multiple HTML files into one valid HTML document by extracting body content."""
    combined_body = ""

    for file_path in file_paths:
        if os.path.exists(file_path):
            with open(file_path, "r", encoding="utf-8") as file:
                content = file.read()
                body_content = extract_body_content(content)
                combined_body += body_content + "\n"

    # Create a single HTML document
    html_template = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title}</title>
    <style>
        body {{
            width: 100vw;
            margin: 0;
            padding: 0;
        }}
        table {{
            max-width: 100%;
            border-collapse: collapse;
        }}
        th, td {{
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
            font-size: 1em;
        }}
        th {{
            font-weight: bold;
        }}
        tr {{
            line-height: 1.5;
        }}
        .table-title {{
            font-size: medium;
            margin-top: 20px;
        }}
    </style>
</head>
<body>
{combined_body}
</body>
</html>"""

    return html_template


def handle_file_with_option(file_base_path, ODMFileName, option_type, file_type):
    try:
        if option_type == "onlyMetadata":
            # Find the latest metadata HTML file
            metadata_file = find_latest_file(file_base_path, "*_metadata.html")
            if not metadata_file:
                return make_response(
                    "No metadata file found. Please upload an ODM file first.", 400
                )

            file_name = os.path.splitext(os.path.basename(metadata_file))[
                0
            ]  # remove .html

        elif option_type == "MetaData&TestCases":
            # Find the latest metadata and test cases files
            metadata_file = find_latest_file(file_base_path, "*_metadata.html")
            test_cases_file = find_latest_file(file_base_path, "test_cases.html")

            if not metadata_file:
                return make_response(
                    "No metadata file found. Please upload an ODM file first.", 400
                )

            combined_content = ""

            # Read Metadata
            with open(metadata_file, "r", encoding="utf-8") as file:
                combined_content += file.read()

            # Read Test Cases if exists
            if test_cases_file:
                with open(test_cases_file, "r", encoding="utf-8") as file:
                    combined_content += file.read()
            else:
                combined_content += "<h2>Test Cases</h2><p>No test cases generated yet. Please generate test cases first.</p>"

            # Save combined file
            combined_path = os.path.join(file_base_path, "MetaData&TestCases.html")
            with open(combined_path, "w", encoding="utf-8") as file:
                file.write(combined_content)

            file_name = "MetaData&TestCases"

        elif option_type == "newDefinition&TestCases":
            newDefinitionTestCases_path = create_html_content(file_base_path)
            if not newDefinitionTestCases_path:
                return make_response(
                    "No new definitions and test cases found. Please recalculate test cases first.",
                    400,
                )
            file_name = "newDefinition&TestCases"

        elif option_type == "All above":
            # Combine all available files into a single valid HTML document
            file_paths = []

            # Metadata
            metadata_file = find_latest_file(file_base_path, "*_metadata.html")
            if metadata_file:
                file_paths.append(metadata_file)

            # Test Cases
            test_cases_file = find_latest_file(file_base_path, "test_cases.html")
            if test_cases_file:
                file_paths.append(test_cases_file)

            # New Definitions & Test Cases (always try to include redefined methods/conditions)
            new_methods_conditions_path = os.path.join(
                file_base_path, "NewMethods&Conditions"
            )
            if os.path.exists(new_methods_conditions_path):
                # Convert JSON files to HTML if they exist
                combined_html_path = convert_all_json_to_html(
                    new_methods_conditions_path
                )
                if combined_html_path and os.path.exists(combined_html_path):
                    file_paths.append(combined_html_path)

            # Also include new test cases if they exist
            new_test_cases_file = find_latest_file(
                file_base_path, "new_test_cases.html"
            )
            if new_test_cases_file:
                file_paths.append(new_test_cases_file)

            if not file_paths:
                return make_response(
                    "No files available for download. Please upload an ODM file and generate content first.",
                    400,
                )

            # Combine into a single HTML document
            all_files_content = combine_html_bodies(
                file_paths, "Complete ODM Documentation"
            )

            all_files_path = os.path.join(file_base_path, "allFiles.html")
            with open(all_files_path, "w", encoding="utf-8") as allFiles:
                allFiles.write(all_files_content)

            file_name = "allFiles"

        else:
            return make_response("Invalid option type selected.", 400)

        # Check if the HTML file exists and has content
        html_file_path = f"{os.path.join(file_base_path, file_name)}.html"
        if not os.path.exists(html_file_path) or os.path.getsize(html_file_path) == 0:
            return make_response("Requested file not found or is empty.", 400)

        if file_type == "html":
            return send_file(html_file_path, as_attachment=True)
        elif file_type == "pdf":
            pdf_name = f"{os.path.join(file_base_path, file_name)}.pdf"
            save_to_pdf(html_file_path, pdf_name)
            return send_file(pdf_name, as_attachment=True)
        elif file_type == "word":
            word_name = f"{os.path.join(file_base_path, file_name)}.docx"
            save_to_word(html_file_path, word_name)
            return send_file(word_name, as_attachment=True)

        return make_response("Invalid file type selected.", 400)
    except Exception as e:
        return make_response(f"Error processing download: {str(e)}", 500)


def create_html_content(file_base_path):
    try:
        new_methods_conditions_path = os.path.join(
            file_base_path, "NewMethods&Conditions"
        )
        new_test_case_path = os.path.join(file_base_path, "new_test_cases.html")

        # Konvertiere alle JSON-Dateien in HTML und kombiniere sie
        combined_html_path = convert_all_json_to_html(new_methods_conditions_path)

        newDefinitionTestCases_html_content = ""

        if os.path.exists(combined_html_path):
            with open(combined_html_path, "r", encoding="utf-8") as combined_file:
                new_def_html_content = combined_file.read()

            if os.path.exists(new_test_case_path):
                with open(new_test_case_path, "r", encoding="utf-8") as file:
                    new_test_cases_content = file.read()

                newDefinitionTestCases_html_content = (
                    new_def_html_content + new_test_cases_content
                )

                newDefinitionTestCases_path = os.path.join(
                    file_base_path, "newDefinition&TestCases.html"
                )

                # Speichere den kombinierten HTML-Inhalt in eine Datei
                with open(
                    newDefinitionTestCases_path, "w", encoding="utf-8"
                ) as newDefinitionTestCases:
                    newDefinitionTestCases.write(newDefinitionTestCases_html_content)

                return newDefinitionTestCases_path

        return None
    except Exception as e:
        return str(e)


def wait_for_server(url, timeout=20):
    import requests

    start_time = time.time()
    while time.time() - start_time < timeout:
        try:
            response = requests.get(url)
            if response.status_code == 200:
                return True
        except Exception:
            time.sleep(1)
    return False


def setup_folder_paths_for_session(user_id, project_id, base_folder):
    """Set up folder paths for user session - works for both authenticated and guest users."""
    from app.session_manager import SessionManager

    if user_id is None:
        # Guest user - use session ID for folder structure
        session_id = session.get("session_id")
        if not session_id:
            import uuid

            session_id = str(uuid.uuid4())
            session["session_id"] = session_id

        # Guest folder structure: data/guest_{session_id}/project_1_default/
        guest_folder = os.path.join(base_folder, f"guest_{session_id}")
        project_folder = os.path.join(guest_folder, "project_1_default")

        # Create directories
        os.makedirs(project_folder, exist_ok=True)

        # Set up subfolders
        log_folder = os.path.join(project_folder, "logs")
        allure_results_folder = os.path.join(project_folder, "allure-results")
        new_methods_conditions_folder = os.path.join(
            project_folder, "NewMethods&Conditions"
        )
        session_data_folder = os.path.join(project_folder, "sessiondata")

        # Create subdirectories
        os.makedirs(log_folder, exist_ok=True)
        os.makedirs(allure_results_folder, exist_ok=True)
        os.makedirs(new_methods_conditions_folder, exist_ok=True)
        os.makedirs(session_data_folder, exist_ok=True)

        # Store paths in SessionManager
        SessionManager.set_session_data("user_folder", project_folder)
        SessionManager.set_session_data("project_folder", project_folder)
        SessionManager.set_session_data("log_folder", log_folder)
        SessionManager.set_session_data("allure_results_folder", allure_results_folder)
        SessionManager.set_session_data(
            "new_methods_conditions_folder", new_methods_conditions_folder
        )
        SessionManager.set_session_data("session_data_folder", session_data_folder)

    else:
        # Authenticated user - this should use get_project_folder_for_db
        # This case should not happen since authenticated users use get_project_folder_for_db directly
        raise ValueError(
            "Authenticated users should use get_project_folder_for_db directly"
        )
