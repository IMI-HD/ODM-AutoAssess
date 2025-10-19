import re
import math
import statistics
from metadata_processing.logging_utils import logging

keywords_and_operators = {"undefined", "isSet", "itemSet", "allItemsSet","countItemsSet", "meanOfItemsSet", "calcOfItemsSet","if", "else", "or",
                            '!', '!=', '>=', '<=', '>', '<', '&&', '||', '+', '-', '*', '/', '**',  "OR", "AND", "not", "not in", "in", 
                            '%', '<<', '>>', '&', '|', '^', '~', '==', '!=', '<>', '?','in', 'not in', "and", '(', ')', '=', 'is', 'is not',
                            # Häufig verwendete numerische Konstanten
                            "0", "1", "2", "3", "4", "5", "10", "25", "100"}
