import os
from metadata_processing.logging_utils import logging
from metadata_processing.pretty_table_utils import (
    create_pretty_table,
    add_data_to_table,
)


def save_test_cases_to_html(file_name, test_cases, user_folder):
    fields_test_case = [
        "FormalExpressionOID",
        "QuestionText",
        "Answers-Text",
        "DataType",
        "CodedValue",
        "CodeList",
        "MethodOID",
        "ConditionOID",
        "GroupConditionOID",
        "FormConditionOID",
    ]
    try:
        testCasesFilePath = os.path.join(user_folder, file_name)
        with open(testCasesFilePath, "w", encoding="utf-8") as file:
            file.write("""
                <html>
                <head>
                    <style>
                        table {
                            width: 100%;
                            max-width: 100%;                     
                            font-size: small;
                            border-radius: 10px; /* Added border-radius for the table */
                            overflow: hidden;
                            box-shadow: 0 0 10px rgba(0, 0, 0, 0.15);
                            background: #fff;
                        }

                        th, td {
                            padding: 5px;
                            text-align: left;
                            border-radius: 0px; /* Added border-radius for table cells */
                        }

                        .table-title {
                            font-size: medium;
                            margin-top: 20px;
                            text-align: left;
                        }
                    </style>
                    <title>ODM test cases</title>
                </head>
                <body>
            """)

            # Schreiben Sie den HTML-Code für jede Tabelle
            for i, test_case in enumerate(test_cases, start=1):
                # Überprüfen Sie, ob test_case ein Dictionary ist
                # Falls kein Dict → Fallback verwenden
                if not isinstance(test_case, dict):
                    test_case = _extract_items_from_test_case(test_case, i)

                if isinstance(test_case, dict):
                    table_name = f"Test Case {test_case.get('test_case_id', i)}"
                    items = test_case.get(
                        "items", []
                    )  # Verwende leere Liste als Fallback

                    table_test_case = create_pretty_table(fields_test_case, table_name)
                    # Spaltennamen anpassen
                    table_test_case.field_names[
                        table_test_case.field_names.index("FormalExpressionOID")
                    ] = "Item Root OID"
                    table_test_case.field_names[
                        table_test_case.field_names.index("QuestionText")
                    ] = "Question Text"
                    table_test_case.field_names[
                        table_test_case.field_names.index("MethodOID")
                    ] = "Method OID"
                    table_test_case.field_names[
                        table_test_case.field_names.index("ConditionOID")
                    ] = "Item Condition OID"
                    table_test_case.field_names[
                        table_test_case.field_names.index("GroupConditionOID")
                    ] = "Group Condition OID"
                    table_test_case.field_names[
                        table_test_case.field_names.index("FormConditionOID")
                    ] = "Form Condition OID"
                    table_test_case.field_names[
                        table_test_case.field_names.index("Answers-Text")
                    ] = "Answers Text"
                    table_test_case.field_names[
                        table_test_case.field_names.index("DataType")
                    ] = "Data Type"
                    table_test_case.field_names[
                        table_test_case.field_names.index("CodedValue")
                    ] = "Coded Value"
                    table_test_case.field_names[
                        table_test_case.field_names.index("CodeList")
                    ] = "Code List"

                    # Daten zur Tabelle hinzufügen
                    add_data_to_table(table_test_case, fields_test_case, items)

                    file.write(f"<h2 class='table-title'>{table_name}</h2>")
                    file.write(table_test_case.get_html_string())
                    file.write("<br>")
                else:
                    # logging.warning(f"Test case {i} ist kein Dictionary")
                    continue

            file.write("""
                </body>
                </html>
            """)

        # logging.info(f"HTML-Datei erfolgreich erstellt: {testCasesFilePath}")

    except Exception as e:
        logging.error(f"Error saving test case tables: {e}", exc_info=True)


def _extract_items_from_test_case(test_case, i):
    """
    Wandelt ein nicht-Dict test_case (z. B. Liste) in die erwartete Struktur um.
    Gibt immer ein Dict mit 'test_case_id' und 'items' zurück.
    """
    if isinstance(test_case, list):
        return {"test_case_id": i, "items": test_case}
    return {"test_case_id": i, "items": []}
