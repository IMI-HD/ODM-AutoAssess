import random
from metadata_processing.logging_utils import logging

def get_range_from_checks(range_checks, data_type):
    try:
        # Extract the minimum and maximum values from the range_checks function
        min_value = float('-inf')
        max_value = float('inf')

        for check in range_checks:
            comparator = check.get('Comparator', '')
            check_value = float(check.get('CheckValue', 0))

            if comparator == 'GE' and check_value > min_value:
                min_value = check_value
            elif comparator == 'LE' and check_value < max_value:
                max_value = check_value
            elif comparator == 'GT' and check_value >= min_value:
                min_value = check_value
            elif comparator == 'LT' and check_value <= max_value:
                max_value = check_value

        if data_type == 'integer':
            return int(min_value), int(max_value)
        elif data_type == 'float':
            return min_value, max_value
        else:
            raise ValueError("Unsupported data type. Please use 'integer' or 'float'.")
        
    except Exception as e:
        # Handle exceptions here, you can #print an error message or log the exception
        logging.error(f"Error executing the program: {e}", exc_info=True)
        return None

def generate_random_number(data_type='float', range_checks=None):
    try:
        if data_type == 'integer':
            generator_func = generate_random_integer
        elif data_type == 'float':
            generator_func = generate_random_float
        else:
            raise ValueError("Unsupported data type. Please use 'integer' or 'float'.")

        if range_checks:
            # If range_checks is provided, use it
            min_range, max_range = get_range_from_checks(range_checks, data_type)
            random_answer = generator_func(min_range, max_range)

        else:
            # If range_checks is not provided, use the default range
            random_answer = generator_func(-1000, 1000)

        return random_answer
    except Exception as e:
        # Handle exceptions here, you can #print an error message or log the exception
        logging.error(f"Error executing the program: {e}", exc_info=True)
        return None

def generate_random_integer(min_value, max_value):
    try:
        return random.randint(min_value, max_value)
    except Exception as e:
        # Handle exceptions here, you can #print an error message or log the exception
        logging.error(f"Error executing the program: {e}", exc_info=True)
        return None
    
def generate_random_float(min_value, max_value, decimal_places=2):
    try:
        return round(random.uniform(min_value, max_value), decimal_places)
    except Exception as e:
        # Handle exceptions here, you can #print an error message or log the exception
        logging.error(f"Error executing the program: {e}", exc_info=True)
        return None