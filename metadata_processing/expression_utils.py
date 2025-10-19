import re
import math
import statistics
from metadata_processing.logging_utils import logging
from metadata_processing.evaluation_utils import evaluate_expression
from metadata_processing.globals import keywords_and_operators

print("*** EXPRESSION_UTILS LOADED - NEW VERSION ***")  # Debug-Zeile

def calculate_method_value(Condition_method_def, test_case):
    global keywords_and_operators
    try:
        # KORRIGIERT: Besserer Regex für Python-Expressions mit Item1, Item2, etc.
        expression_parts = re.findall(r'Item\d+|result|[a-zA-Z_]\w*|[+\-*/=()<>=:?!&|,\[\]]|\d+(?:\.\d+)?|"[^"]*"|\'[^\']*\'|\s+', Condition_method_def.get('FormalExpression', ''))
        
        if not expression_parts:
            logging.info(f"Error: {'Empty calculation expression!!'}")
            return None
            
        expression_OID = Condition_method_def.get('OID')
        
        # KORRIGIERT: Bessere Token-Verarbeitung für Python-Syntax
        merged_parts = []
        
        for part in expression_parts:
            # Überspringe Leerzeichen
            if part.isspace():
                continue
            # Behandle spezielle Zeichen als separate Tokens
            if part in ['(', ')', '[', ']', ',', '+', '-', '*', '/', '=', '>', '<', '!', '?', ':']:
                merged_parts.append(part)
            # Behandle Wörter und Zahlen
            elif part.strip():
                merged_parts.append(part.strip())

        logging.info(f"{expression_OID}_expression: {merged_parts}")

        # NEU: Direkte Weiterleitung an new_expression_utils
        # Erstelle temporäre Method-Definition für recalculate_method_value
        temp_method_def = {
            'OID': expression_OID,
            'FormalExpression': Condition_method_def.get('FormalExpression', '')
        }
        
        from metadata_processing.new_expression_utils import recalculate_method_value
        result = recalculate_method_value(temp_method_def, test_case)
        return result
    
    except Exception as e:
        logging.error(
            f"{Condition_method_def.get('OID', 'Unknown')}_expression error: {e}",
            exc_info=True
        )
        return None

def convert_conditional_expression(expression):
    # Remove spaces from the expression
    try:
        if 'allItemsSet' in expression:
            expression = allItemsSet(expression)

        if 'isSet' in expression:            
            def evaluate_isSet(match):
                value = int(match.group(1))  # Extract the value from the parentheses
                return str(int(value is not None))  # Convert to True or False

            # Replace isSet expressions with True or False depending on the value in the parentheses
            expression = re.sub(r'isSet\s*\((.*?)\)', lambda match: evaluate_isSet(match), expression)

        if '! (' in expression or '!(' in expression:
            # Replace '!' within parentheses with 'not'
            expression = expression.replace('! (', 'not (') 
        if 'AND' in expression or '&&' in expression:
            expression = expression.replace("AND", "and")
        if '&&' in expression:
            expression = expression.replace("&&", "and")
        if 'OR' in expression or '||' in expression:
            expression = expression.replace("OR", "or")
        if '||' in expression:
            expression = expression.replace("||", "or")
        if '^' in expression:
            expression = expression.replace("^", "**")

        return expression
    except Exception as e:
        # Error handling and logging of errors
        logging.error(f"Error in converting the calculation expression: {e}", exc_info=True)

def allItemsSet(expression):
    def allItems(items):
        return '0' if 'None' in items or 'undefined' in items else '1'
    
    def replaceAllItems(match):
        items = match.group(1).split()
        return allItems(items)
    
    return re.sub(r'allItemsSet\s*\((.*?)\)', replaceAllItems, expression)
