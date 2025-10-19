import re
import math
import statistics  # Neue Import-Zeile
from metadata_processing.logging_utils import logging
from metadata_processing.evaluation_utils import evaluate_expression


def recalculate_method_value(Condition_method_def, test_case):
    results = {}
    expression_string = ""
    try:
        expression_parts = Condition_method_def.get("FormalExpression", "")
        if not expression_parts:
            logging.info(f"Error: {'Empty calculation expression!!'}")
            return None

        expression_OID = Condition_method_def.get("OID")
        logging.info(f"{expression_OID}_expression: {expression_parts}")

        item_values = extract_item_values(test_case)
        logging.info(f"Extracted item values: {item_values}")

        expression_string = replace_items(expression_parts, item_values)
        expression_string = convert_conditional_expression(expression_string)

        if expression_string is None:
            logging.error("convert_conditional_expression returned None")
            return None

        is_condition = (
            "ConditionDef" in str(Condition_method_def)
            or Condition_method_def.get("Type") == "Condition"
            or expression_OID.startswith("C.")
        )

        local_namespace = {
            "math": math,
            "statistics": statistics,
            "all": all,
            "any": any,
            "result": None,  # IMMER result verwenden
        }

        # KORRIGIERT: Behandle bereits vorhandene Zuweisungen
        if expression_string.strip().startswith("condition_result"):
            # Ersetze condition_result mit result
            expression_string = expression_string.replace("condition_result", "result")
        elif expression_string.strip().startswith("method_result"):
            # Ersetze method_result mit result
            expression_string = expression_string.replace("method_result", "result")
        elif not expression_string.strip().startswith("result"):
            # Nur wenn noch keine Zuweisung vorhanden ist
            expression_string = f"result = {expression_string}"

        exec(expression_string, local_namespace, local_namespace)
        result = local_namespace.get("result")

        logging.info(f"Result of the expression: {result}")

        if isinstance(result, float):
            result = round(result, 2)

        return result

    except Exception as e:
        logging.error(
            f"{Condition_method_def.get('OID', 'Unknown')}_expression: {expression_parts},\n"
            f"operand_values: {expression_string}\n"
            f"Error in calculating the method or conditional value: {e}",
            exc_info=True,
        )
        return None


def convert_conditional_expression(expression):
    try:
        if expression is None:
            logging.error("Expression is None in convert_conditional_expression")
            return None

        logging.info(f"Converting conditional expression: {expression}")

        # NEU: Bessere isSet-Behandlung für bereits ersetzte Werte
        if "isSet" in expression:

            def evaluate_isSet(match):
                try:
                    content = match.group(1).strip()
                    # Wenn es bereits ein Wert ist (Zahl), prüfe ob es None ist
                    if content == "None":
                        return "0"  # False
                    elif content.replace(".", "").replace("-", "").isdigit():
                        return "1"  # True - Wert ist vorhanden
                    else:
                        # Für andere Fälle (sollte nicht auftreten nach replace_items)
                        return "0"
                except Exception as e:
                    logging.error(f"Error evaluating isSet: {e}")
                    return "0"

            expression = re.sub(r"isSet\s*\((.*?)\)", evaluate_isSet, expression)

        # Convert operators to Python
        if "!" in expression:
            expression = expression.replace("!", "not ")
        if "AND" in expression:
            expression = expression.replace("AND", "and")
        if "OR" in expression:
            expression = expression.replace("OR", "or")
        if "^" in expression:
            expression = expression.replace("^", "**")

        # NEU: Convert ternary operator korrekt
        if "?" in expression and ":" in expression:
            try:
                # Finde die Position von ? und :
                question_pos = expression.find("?")
                colon_pos = expression.find(":", question_pos)

                if question_pos != -1 and colon_pos != -1:
                    condition = expression[:question_pos].strip()
                    value1 = expression[question_pos + 1 : colon_pos].strip()
                    value2 = expression[colon_pos + 1 :].strip()

                    # Entferne äußere Klammern wenn vorhanden
                    if condition.startswith("(") and condition.endswith(")"):
                        condition = condition[1:-1]
                    if value2.endswith(")"):
                        value2 = value2[:-1]

                    # Python if-else Syntax
                    expression = f"{value1} if ({condition}) else {value2}"

            except Exception as e:
                logging.error(f"Error converting ternary operator: {e}")

        logging.info(f"Converted expression: {expression}")
        return expression

    except Exception as e:
        logging.error(
            f"Error in converting the calculation expression: {e}", exc_info=True
        )
        return None


def allItemsSet(expression):
    def allItems(items):
        return "0" if "None" in items or "undefined" in items else "1"

    def replaceAllItems(match):
        items = match.group(1).split()
        return allItems(items)

    return re.sub(r"isItemSet\s*\((.*?)\)", replaceAllItems, expression)


def extract_item_values(test_case):
    item_values = {}

    logging.info(f"Processing test case with {len(test_case)} items")  # NEU: Debug-Info

    for item in test_case:
        Item = item.get("Item")
        logging.info(f"Processing item: {Item}")  # NEU: Debug-Info
        value = item.get("CodedValue", None)
        logging.info(f"Extracted value for {Item}: {value}")  # NEU: Debug-Info

        if value is None or value == "" or value == "-":
            # If the value is None, empty, or dash, store as None
            item_values[Item] = None
        else:
            try:
                # Try to treat the value as an int or float (if passed as a string)
                if isinstance(value, str):
                    # Remove leading zeros for valid numeric conversion
                    value_stripped = value.lstrip("0") or "0"
                    # Check if the string represents an integer
                    if value_stripped.isdigit():
                        num_value = int(value_stripped)
                    else:
                        # Check if the string represents a float (but not an int)
                        if (
                            "." in value_stripped
                            and value_stripped.replace(".", "", 1).isdigit()
                        ):
                            num_value = float(value_stripped)
                        else:
                            raise ValueError
                else:
                    num_value = value
                item_values[Item] = num_value  # Number remains unchanged
                logging.info(f"Converted value for {Item}: {num_value}")
            except ValueError:
                # If the conversion fails, the value remains a string
                item_values[Item] = value  # String remains a string

    return item_values


def replace_items(expression, item_values):
    """
    Replaces the items (e.g. Item1, Item2) with numeric values or strings.
    Also replaces ODM-format references (F.X-IG.Y-I.Z) with Item values.
    """
    logging.info(f"Replacing items in expression: {expression}")
    logging.info(f"Available item values: {item_values}")

    # NEU: Erstelle Mapping von ODM-Referenzen zu Item-Namen
    odm_to_item_mapping = {}

    # Durchsuche item_values nach Item1, Item2, etc. und erstelle Reverse-Mapping
    for item_name, value in item_values.items():
        if item_name and item_name.startswith("Item"):
            # Extrahiere Nummer aus ItemX
            try:
                item_number = int(item_name.replace("Item", ""))
                # Erstelle mögliche ODM-Referenzen für dieses Item
                # Format: F.1-IG.1-I.X
                odm_ref = f"F.1-IG.1-I.{item_number}"
                odm_to_item_mapping[odm_ref] = item_name

                # Auch kurze Referenzen: I.X
                short_ref = f"I.{item_number}"
                odm_to_item_mapping[short_ref] = item_name

            except ValueError:
                continue

    logging.info(f"ODM to Item mapping: {odm_to_item_mapping}")

    # Erst ODM-Referenzen durch Item-Namen ersetzen
    for odm_ref, item_name in odm_to_item_mapping.items():
        if item_name in item_values:
            value = item_values[item_name]
            # Escape ODM-Referenz für Regex (wegen Punkten und Bindestrichen)
            escaped_odm = re.escape(odm_ref)
            pattern = r"\b{}\b".format(escaped_odm)

            if value is None:
                expression = re.sub(pattern, "None", expression)
            elif isinstance(value, (int, float)):
                expression = re.sub(pattern, str(value), expression)
            elif isinstance(value, str):
                expression = re.sub(pattern, f'"{value}"', expression)

    # Dann normale Item1, Item2, etc. ersetzen
    for item, value in item_values.items():
        if item is None or item == "" or not item.startswith("Item"):
            continue

        try:
            pattern = r"\b{}\b".format(re.escape(str(item)))

            if value is None:
                expression = re.sub(pattern, "None", expression)
            elif isinstance(value, int):
                expression = re.sub(pattern, str(int(value)), expression)
            elif isinstance(value, float):
                expression = re.sub(pattern, str(float(value)), expression)
            elif isinstance(value, str):
                expression = re.sub(pattern, f'"{value}"', expression)
            else:
                logging.warning(f"Unknown data type for item {item}: {type(value)}")
                expression = re.sub(pattern, f'"{str(value)}"', expression)

        except Exception as e:
            logging.error(f"Error replacing item {item} with value {value}: {e}")
            continue

    logging.info(f"Expression after replacement: {expression}")
    return expression
