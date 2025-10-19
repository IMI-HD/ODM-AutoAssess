import json
import sys
import os
from bs4 import BeautifulSoup

# Add the directory to `PYTHONPATH`
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from metadata_processing.new_expression_utils import recalculate_method_value
from metadata_processing.html_utils import save_test_cases_to_html
from metadata_processing.logging_utils import initialize_logging

# import logging
# from metadata_processing.expression_utils import recalculate_method_value


def recalculate_test_cases_logic(method_defs, condition_defs, item_defs, user_folder):
    log_folder = os.path.join(user_folder, "logs")
    logging = initialize_logging(log_folder)
    test_cases = []

    try:
        # Lade ursprüngliche Testfälle
        test_cases_file_path = os.path.join(user_folder, "test_cases.json")
        with open(test_cases_file_path, "r", encoding="utf-8") as file:
            original_test_cases = json.load(file)

        if not original_test_cases:
            logging.error("No original test cases found!")
            return []

        for test_case_index, original_test_case in enumerate(original_test_cases):
            test_case = []
            logging.info(
                f"......................... Recalculated Testcase {test_case_index + 1} ..............................."
            )

            original_items = original_test_case.get("items", [])

            # NEU: Erstelle korrekte Item-Namen basierend auf Index
            for index, original_item in enumerate(original_items):
                item_name = f"Item{index + 1}"  # Item1, Item2, Item3, etc.
                item_oid = original_item.get("ItemOID")
                item_expression_oid = original_item.get("FormalExpressionOID", "None")

                logging.info(f"Creating item: {item_name} for OID: {item_oid}")

                # Finde entsprechende Method/Condition OIDs aus item_defs
                method_oid = "None"
                condition_oid = "None"
                group_condition_oid = "None"
                form_condition_oid = "None"

                # Suche in item_defs nach passenden OIDs
                for item_def in item_defs:
                    if item_def.get("OID") == item_oid:
                        method_oid = item_def.get("MethodOID", "None")
                        condition_oid = item_def.get("ConditionOID", "None")
                        group_condition_oid = item_def.get("GroupConditionOID", "None")
                        form_condition_oid = item_def.get("FormConditionOID", "None")
                        break

                test_item = {
                    "Item": item_name,  # KORRIGIERT: Item1, Item2, etc.
                    "ItemOID": item_oid,
                    "FormalExpressionOID": item_expression_oid,
                    "QuestionText": original_item.get("QuestionText", "-"),
                    "Answers-Text": original_item.get("Answers-Text", "-"),
                    "DataType": original_item.get("DataType", "-"),
                    "CodedValue": original_item.get("CodedValue", "-"),
                    "CodeList": original_item.get("CodeList", "-"),
                    "MethodOID": method_oid,
                    "ConditionOID": condition_oid,
                    "GroupConditionOID": group_condition_oid,
                    "FormConditionOID": form_condition_oid,
                }

                test_case.append(test_item)

            # NEU: Verarbeite Methods NACH dem alle Items erstellt wurden
            items_with_method_oid = [
                item for item in test_case if item.get("MethodOID") != "None"
            ]

            for test_item in items_with_method_oid:
                method_oid = test_item.get("MethodOID")
                for method_def in method_defs:
                    if method_def["OID"] == method_oid:
                        try:
                            logging.info(
                                f"Calculating method {method_oid} for item {test_item['Item']}"
                            )
                            result = recalculate_method_value(method_def, test_case)
                            if result is not None:
                                test_item["Answers-Text"] = str(result)
                                test_item["CodedValue"] = result
                                logging.info(
                                    f"Method result for {test_item['Item']}: {result}"
                                )
                            else:
                                test_item["Answers-Text"] = (
                                    "Insufficient calculation! Please check your definition."
                                )
                                test_item["CodedValue"] = (
                                    "Insufficient calculation! Please check your definition."
                                )
                        except Exception as e:
                            logging.error(
                                f"Method calculation error for {test_item['Item']}: {e}"
                            )
                            test_item["Answers-Text"] = f"Calculation error: {e}"
                            test_item["CodedValue"] = f"Calculation error: {e}"
                        break

            # NEU: Verarbeite Conditions AUCH
            items_with_conditions = [
                item
                for item in test_case
                if item.get("ConditionOID") != "None"
                or item.get("GroupConditionOID") != "None"
                or item.get("FormConditionOID") != "None"
            ]

            for test_item in items_with_conditions:
                condition_oid = test_item.get("ConditionOID")
                if (
                    condition_oid
                    and condition_oid != "None"
                    and not condition_oid.endswith(" Condition is met")
                    and not condition_oid.endswith(" Condition is not met")
                ):
                    # Finde die passende Condition-Definition
                    for condition_def in condition_defs:
                        if condition_def["OID"] == condition_oid:
                            try:
                                logging.info(
                                    f"Calculating condition {condition_oid} for item {test_item['Item']}"
                                )
                                result = recalculate_method_value(
                                    condition_def, test_case
                                )

                                if result is True:
                                    test_item["ConditionOID"] = (
                                        f"{condition_oid} Condition is met"
                                    )
                                elif result is False:
                                    test_item["ConditionOID"] = (
                                        f"{condition_oid} Condition is not met"
                                    )
                                else:
                                    test_item["ConditionOID"] = (
                                        f"{condition_oid} Condition can not be calculated"
                                    )

                                logging.info(
                                    f"Condition result for {test_item['Item']}: {result}"
                                )
                            except Exception as e:
                                logging.error(
                                    f"Condition calculation error for {test_item['Item']}: {e}"
                                )
                                test_item["ConditionOID"] = (
                                    f"{condition_oid} Condition can not be calculated"
                                )
                            break

            test_cases.append(test_case)

        file_name = "new_test_cases.html"
        save_test_cases_to_html(file_name, test_cases, user_folder)

        # NEU: Speichere auch als JSON für Debugging
        json_file_path = os.path.join(user_folder, "recalculated_test_cases.json")
        with open(json_file_path, "w", encoding="utf-8") as f:
            json.dump(test_cases, f, indent=2, ensure_ascii=False)

        logging.info(f"Recalculated {len(test_cases)} test cases successfully")
        return test_cases

    except Exception as e:
        logging.error(f"Error in recalculation: {e}", exc_info=True)
        return []


def parse_html_to_item_defs(html_content):
    soup = BeautifulSoup(html_content, "html.parser")
    tables = soup.find_all("table")

    test_cases = []

    for table in tables:
        headers = [th.text.strip() for th in table.find("thead").find_all("th")]
        rows = table.find("tbody").find_all("tr")

        test_case = []

        for row in rows:
            cells = row.find_all("td")
            item_def = {headers[i]: cells[i].text.strip() for i in range(len(cells))}
            test_case.append(item_def)

        test_cases.append(test_case)

    return test_cases
