# AI Conversation Report Generator

This test script generates a comprehensive report of the LLM conversation during AI-powered test case generation for ODM (Operational Data Model) forms.

## Purpose

The script captures the complete input/output conversation between the system and the Large Language Model (LLM) used to generate realistic test data for clinical/medical forms. This is useful for:

- Debugging AI generation issues
- Understanding LLM behavior and responses
- Auditing AI-generated test data
- Performance analysis
- Quality assurance of AI outputs

## Features

- **Full Conversation Logging**: Captures all interactions with the LLM including prompts, responses, and processing steps
- **Detailed Metadata**: Includes project information, item definitions, and code lists used
- **JSON Report**: Saves a comprehensive JSON report with timestamps and full conversation details
- **Human-Readable Summary**: Generates a formatted text summary of the conversation
- **Test Case Output**: Saves the generated test cases separately
- **Error Handling**: Gracefully handles API failures and parsing errors

## Usage

### Prerequisites

1. Python virtual environment activated
2. Required packages installed (`pip install -r requirements.txt`)
3. `GEMINI_API_KEY` environment variable set

### Running the Script

```bash
# Activate virtual environment
& E:/Git-Repos/ODM-AutoAssess/.venv/Scripts/Activate.ps1

# Run the test script
cd metadata_processing
python test_ai_conversation_report.py
```

### Configuration

The script is currently configured to use:
- **Project Path**: `E:\Git-Repos\ODM-AutoAssess\data\guest_ca6a1562-dc6e-4b18-96f4-3273b8969e6c\project_1_default`
- **Number of Test Cases**: 3
- **LLM Model**: gemma-3-12b-it

To modify these settings, edit the `main()` function in `test_ai_conversation_report.py`.

## Output Files

The script generates two output files:

1. **`ai_conversation_report_YYYYMMDD_HHMMSS.json`**: Detailed JSON report containing:
   - Report metadata (timestamp, duration, project info)
   - Project metadata (item counts, code list counts)
   - Complete conversation log with all LLM interactions

2. **`generated_test_cases_YYYYMMDD_HHMMSS.json`**: The actual AI-generated test cases

## Report Structure

The conversation report includes the following entry types:

- **context_preparation**: AI context setup with item definitions and code lists
- **model_initialization**: LLM model loading and initialization
- **prompt_creation**: Prompt generation details
- **llm_input**: Full prompt sent to the LLM
- **llm_output**: Raw response from the LLM
- **json_parsing**: JSON extraction from LLM response
- **validation**: Test case validation results
- **error**: Any errors encountered during the process

## Example Output

```
================================================================================
AI TEST CASE GENERATION CONVERSATION REPORT
================================================================================

Generated at: 2025-10-23T18:36:28.501236
Project: E:\Git-Repos\ODM-AutoAssess\data\guest_ca6a1562-dc6e-4b18-96f4-3273b8969e6c\project_1_default
Duration: 5.47 seconds
Conversation entries: 7

Item definitions: 28
Code lists: 4

CONVERSATION SUMMARY:
----------------------------------------
 1. [2025-10-23T18:36:23.035842] AI Context Preparation
 2. [2025-10-23T18:36:23.036406] Model Initialization: gemma-3-12b-it
 3. [2025-10-23T18:36:23.036505] AI Prompt Created
 4. [2025-10-23T18:36:23.036559] Prompt Sent to LLM
    Prompt length: 4698 characters
 5. [2025-10-23T18:36:28.500668] Raw LLM Response
    Response length: 1939 characters
 6. [2025-10-23T18:36:28.500876] JSON Extracted from Response
    Parsed cases: 3
 7. [2025-10-23T18:36:28.501049] Response Validation Complete
    Validated cases: 3
================================================================================
```

## Dependencies

- `google-generativeai`: For LLM interactions
- `python-dotenv`: For environment variable loading
- Standard library modules: `os`, `json`, `logging`, `datetime`, `pathlib`, `typing`