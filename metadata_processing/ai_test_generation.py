import os
import json
import logging
from typing import List, Dict, Any, Optional
from dotenv import load_dotenv

try:
    import google.generativeai as genai

    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False
    # logging.warning("Google Generative AI not available. Please install: pip install google-generativeai")


def generate_ai_test_data(
    item_defs: List[Dict], code_lists: Dict, num_cases: int = 1
) -> List[Dict]:
    """
    Generate realistic test data using AI based on item definitions and code lists.

    Args:
        item_defs: List of item definitions from ODM metadata
        code_lists: Dictionary of code lists with their items
        num_cases: Number of test cases to generate

    Returns:
        List of AI-generated test data dictionaries
    """
    if not GENAI_AVAILABLE:
        # logging.warning("Falling back to random generation as AI is not available")
        return []

    # Load API key from environment
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        # logging.warning("GEMINI_API_KEY not found in environment. Falling back to random generation.")
        return []

    try:
        # Initialize the Gemini model - try multiple models
        genai.configure(api_key=api_key)

        models_to_try = [
            "gemma-3-12b-it",
        ]
        model = None

        for model_name in models_to_try:
            try:
                logging.info(f"Trying Gemini model: {model_name}")
                model = genai.GenerativeModel(model_name)
                logging.info(f"Successfully initialized model: {model_name}")
                break
            except Exception as e:
                logging.warning(f"Model {model_name} failed: {e}")
                continue

        if not model:
            logging.error(
                "No working Gemini model found, falling back to random generation"
            )
            return []

        # Prepare the context for AI
        context = _prepare_ai_context(item_defs, code_lists)

        # Generate test cases using AI
        ai_test_cases = _generate_test_cases_with_ai(model, context, num_cases)

        return ai_test_cases

    except Exception as e:
        # logging.error(f"Error in AI test generation: {e}")
        return []


def _prepare_ai_context(item_defs: List[Dict], code_lists: Dict) -> Dict:
    """
    Prepare context information for the AI model based on metadata.
    """
    context = {
        "items": [],
        "code_lists": {},
        "data_types": set(),
        "medical_domain": False,
    }

    # Extract item information for AI
    for item_def in item_defs:
        item_info = {
            "oid": item_def.get("OID", ""),
            "question": item_def.get("Question", ""),
            "data_type": item_def.get("DataType", ""),
            "code_list_ref": item_def.get("CodeListRef"),
            "range_checks": item_def.get("RangeChecks", []),
        }

        # Add available answers for code list items
        if item_info["code_list_ref"]:
            code_list_items = code_lists.get(item_info["code_list_ref"], {}).get(
                "CodeListItems", []
            )
            item_info["available_answers"] = [
                {
                    "coded_value": ci.get("CodedValue", ""),
                    "decode": ci.get("Decode", ""),
                }
                for ci in code_list_items
            ]

        context["items"].append(item_info)
        context["data_types"].add(item_info["data_type"])

    # Convert set to list for JSON serialization
    context["data_types"] = list(context["data_types"])

    # Detect if this might be a medical/clinical domain
    medical_keywords = [
        "patient",
        "medical",
        "clinical",
        "diagnosis",
        "treatment",
        "symptom",
        "vital",
        "blood",
        "pressure",
        "heart",
        "temperature",
    ]
    questions_text = " ".join(
        [item.get("question", "").lower() for item in context["items"]]
    )
    context["medical_domain"] = any(
        keyword in questions_text for keyword in medical_keywords
    )

    return context


def _generate_test_cases_with_ai(model, context: Dict, num_cases: int) -> List[Dict]:
    """
    Use AI to generate realistic test cases based on the context.
    """
    # Create a detailed prompt for the AI
    prompt = _create_ai_prompt(context, num_cases)

    try:
        response = model.generate_content(prompt)
        response_text = response.text.strip()

        # Try to parse JSON response
        try:
            ai_cases = json.loads(response_text)
        except json.JSONDecodeError:
            # Extract JSON array portion if response contains extra text
            start = response_text.find("[")
            end = response_text.rfind("]") + 1
            if start >= 0 and end > start:
                json_block = response_text[start:end]
                ai_cases = json.loads(json_block)
            else:
                # logging.error("Could not extract valid JSON from AI response")
                return []

        # Validate and process the AI response
        validated_cases = _validate_ai_response(ai_cases, context)

        return validated_cases

    except Exception as e:
        # logging.error(f"Error generating AI test cases: {e}")
        return []


def _create_ai_prompt(context: Dict, num_cases: int) -> str:
    """
    Create a detailed prompt for the AI model.
    """
    domain_context = ""
    if context["medical_domain"]:
        domain_context = """
This appears to be a medical/clinical data collection form. Please generate realistic clinical values that would be appropriate for patient care scenarios.
"""

    # Prepare items description
    items_description = []
    for item in context["items"]:
        item_desc = (
            f"- {item['oid']}: '{item['question']}' (DataType: {item['data_type']})"
        )

        if item.get("available_answers"):
            answers = [
                f"'{ans['decode']}' (coded as '{ans['coded_value']}')"
                for ans in item["available_answers"]
            ]
            item_desc += f" - Available answers: {', '.join(answers)}"
        elif item["data_type"] == "integer" and item.get("range_checks"):
            ranges = [
                f"{rc.get('SoftHard', 'range')}: {rc.get('CheckValue', 'N/A')}"
                for rc in item["range_checks"]
            ]
            item_desc += f" - Range constraints: {', '.join(ranges)}"

        items_description.append(item_desc)

    prompt = f"""
Generate {num_cases} realistic test cases for a data collection form as a JSON array.
{domain_context}

The form contains the following items:
{chr(10).join(items_description)}

Requirements:
1. Generate exactly {num_cases} test case(s) as a JSON array
2. Each test case should be an object with keys matching the item OIDs
3. For items with available answers, use only the provided coded values
4. For numeric fields, use realistic values within any specified ranges
5. For text fields, provide meaningful and realistic text (avoid random characters)
6. For date fields, use ISO format (YYYY-MM-DD) with realistic dates
7. For boolean fields, use true/false values
8. Make the test data realistic and internally consistent
9. If this is medical data, ensure clinical plausibility

Example structure:
[
  {{
    "ITEM_OID_1": "coded_value_or_realistic_value",
    "ITEM_OID_2": "another_value",
    ...
  }},
  ...
]

Generate the JSON array now:
"""

    return prompt


def _validate_ai_response(ai_cases: List[Dict], context: Dict) -> List[Dict]:
    """
    Validate and clean up the AI response to ensure it matches expected format.
    """
    validated_cases = []
    item_oids = [item["oid"] for item in context["items"]]

    for case_idx, case in enumerate(ai_cases):
        if not isinstance(case, dict):
            # logging.warning(f"Skipping invalid case {case_idx}: not a dictionary")
            continue

        validated_case = {}

        # Validate each item in the case
        for item in context["items"]:
            oid = item["oid"]

            if oid in case:
                value = case[oid]
                validated_value = _validate_item_value(value, item)
                validated_case[oid] = validated_value
            else:
                # Generate a fallback value if AI didn't provide one
                validated_case[oid] = _generate_fallback_value(item)

        validated_cases.append(validated_case)

    return validated_cases


def _validate_item_value(value: Any, item_context: Dict) -> Any:
    """
    Validate and convert a single item value based on its context.
    """
    data_type = item_context.get("data_type", "text")

    # For code list items, validate against available answers
    if item_context.get("available_answers"):
        valid_codes = [ans["coded_value"] for ans in item_context["available_answers"]]
        if str(value) in valid_codes:
            return str(value)
        else:
            # Return first valid code as fallback
            return valid_codes[0] if valid_codes else str(value)

    # Type-specific validation
    if data_type == "integer":
        try:
            return int(float(str(value)))  # Handle "42.0" -> 42
        except (ValueError, TypeError):
            return 0
    elif data_type == "float":
        try:
            return float(str(value))
        except (ValueError, TypeError):
            return 0.0
    elif data_type == "boolean":
        if isinstance(value, bool):
            return value
        elif str(value).lower() in ["true", "1", "yes"]:
            return True
        elif str(value).lower() in ["false", "0", "no"]:
            return False
        else:
            return False
    elif data_type == "date":
        # Basic date format validation (AI should provide ISO format)
        value_str = str(value)
        if len(value_str) >= 10 and "-" in value_str:
            return value_str[:10]  # Take first 10 characters (YYYY-MM-DD)
        else:
            return "2024-01-01"  # Fallback date
    else:  # text and others
        return str(value)


def _generate_fallback_value(item_context: Dict) -> Any:
    """
    Generate a fallback value when AI doesn't provide one for an item.
    """
    data_type = item_context.get("data_type", "text")

    if item_context.get("available_answers"):
        return item_context["available_answers"][0]["coded_value"]
    elif data_type == "integer":
        return 1
    elif data_type == "float":
        return 1.0
    elif data_type == "boolean":
        return False
    elif data_type == "date":
        return "2024-01-01"
    else:
        return "Sample text"
