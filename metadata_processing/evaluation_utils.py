import math
import statistics  # Neuer Import
from metadata_processing.logging_utils import logging
from metadata_processing.globals import keywords_and_operators

def evaluate_expression(expr):
    try:
        logging.info(f"evaluate expression: {expr}")

        if expr.isdigit() or expr.isalpha():
            return expr
        
        # Spezialbehandlung für statistics.* Funktionen
        # Wenn die Expression statistics-Funktionen enthält, evaluiere sie direkt
        if 'statistics.' in expr:
            # Erstelle einen sicheren namespace für eval
            safe_namespace = {
                'math': math,
                'statistics': statistics,
                '__builtins__': {},
                'None': None,
                'undefined': None
            }
            result = eval(expr, safe_namespace)
            logging.info(f"expression_result: {result}")
            return result
        
        # Existierender Code für andere Expressions...
        # Find the innermost parentheses and evaluate their content
        start = expr.rfind('(')  # Find the last opening parenthesis
        end = expr.find(')', start)  # Find the closing parenthesis corresponding to the last opening parenthesis
        
        if start != -1 and end != -1:  # If parentheses were found
            inner_expr = expr[start + 1:end]  # Extract the content between the parentheses
            result_inner = math_eval(inner_expr)  # Recursive call for the inner expression
            expr = expr[:start] + str(result_inner) + expr[end + 1:]  # Replace the inner expression with the result

        elif start == -1 and end == -1:
            result = math_eval(expr)
            logging.info(f"expression_result: {result}")
            return result

        # Recursive call for the remaining expression
        return evaluate_expression(expr)
    except Exception as e:
        logging.error(f"Error evaluating calculation expressions. Check formula syntax! {e}", exc_info=True)
        return None

def math_eval(expr):
    global keywords_and_operators
    try:
        if ' in ' in expr or ' not in ' in expr:
            expr = modify_in_operands(expr)

        # Check if the expression contains numbers
        contains_numbers = any(char.isdigit() for char in expr)

        if not contains_numbers:
            # If the expression does not contain numbers, treat the operands as strings
            operands = expr.split("==")
            operands = [operand.strip() for operand in operands]
            operands = [f"'{operand}'" if operand.strip() != "and" else operand.strip() for operand in operands]
            expr = " == ".join(operands)
        
        answer1 = None
        answer2 = None
        if_condition = False
        

        if '?' in expr and ':' in expr:
            if_condition = True
            index_if = expr.find('?')
            index_else = expr.find(':')

            if index_if == -1 or index_else == -1:
                return None, None

            answer1 = expr[index_if + 1:index_else].strip()
            answer2 = expr[index_else + 1:].strip()
            expr = expr[:index_if].strip()

            if answer1.isalpha() and answer1 not in keywords_and_operators:
                answer1 = f'"{answer1}"'
            if answer2.isalpha() and answer2 not in keywords_and_operators:
                answer2 = f'"{answer2}"'

        # Erstelle einen sicheren namespace für eval
        safe_namespace = {
            'math': math,
            'statistics': statistics,
            '__builtins__': {},  # Sicherheit: keine built-ins
            'None': None,
            'undefined': None
        }
        
        result = eval(expr, safe_namespace)

        if if_condition:
            if result is True or bool(result) is True:
                result = answer1
            elif result is False or bool(result) is False:
                result = answer2
        
        result = int(result) if isinstance(result, bool) else (round(result, 2) if isinstance(result, float) else result)

        if '?' in str(result) and ':' in str(result):
            return math_eval(result)
        
        else:
            return result

    except Exception as e:
        # Handle exceptions here, you can ##print an error message or log the exception
        logging.error(f"Error in calculation, check formula syntax!: {e}", exc_info=True)
        return None

def modify_in_operands(expression):

    # Find the indices of "in", "?", and ":"
    index_in = expression.find(' in ')
    index_not_in = expression.find(' not in ')

    if index_in != -1:
        index_operator = index_in + 1
        operator = 'in'
    elif index_not_in != -1:
        index_operator = index_not_in + 1 
        operator = 'not in'
    else:
        return None, None

    index_question_mark = expression.find('?')
    index_colon = expression.find(':')

    before_operator = expression[:index_operator].strip()
    operands_part = expression[index_operator + len(operator):index_question_mark].strip()
    operands_list= [operand.strip() for operand in operands_part if operand.strip()]
    converted_operands = []
    for operand in operands_list:
        try:
            converted_operands.append(int(operand))
        except ValueError:
            try:
                converted_operands.append(float(operand))
            except ValueError:
                converted_operands.append(operand)
    true_part = expression[index_question_mark + 1:index_colon].strip()
    false_part = expression[index_colon + 1:].strip()

    expression = f"{before_operator} in {converted_operands} ? {true_part} : {false_part}" 

    return expression
