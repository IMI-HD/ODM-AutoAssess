#!/usr/bin/env python3
"""
Test script to generate a full report of the LLM conversation (input/output)
for AI test case generation.

This script loads metadata from a project directory and generates test cases
using AI, while capturing and reporting the complete conversation with the LLM.
"""

import os
import json
import logging
from datetime import datetime
from typing import Dict, List, Any
from pathlib import Path

# Import the AI test generation module
from ai_test_generation import (
    _prepare_ai_context,
    _create_ai_prompt,
    _validate_ai_response
)

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class AIConversationReporter:
    """
    Class to capture and report LLM conversations during test case generation.
    """

    def __init__(self, project_path: str):
        self.project_path = Path(project_path)
        self.conversation_log = []
        self.metadata = {}
        self.start_time = datetime.now()

    def load_project_metadata(self) -> bool:
        """
        Load item definitions and code lists from the project directory.

        Returns:
            bool: True if metadata loaded successfully, False otherwise
        """
        try:
            # Load item definitions
            item_defs_path = self.project_path / "item_defs.json"
            with open(item_defs_path, 'r', encoding='utf-8') as f:
                self.metadata['item_defs'] = json.load(f)

            # Load code lists
            code_lists_path = self.project_path / "code_lists.json"
            with open(code_lists_path, 'r', encoding='utf-8') as f:
                self.metadata['code_lists'] = json.load(f)

            logger.info(f"Loaded {len(self.metadata['item_defs'])} item definitions")
            logger.info(f"Loaded {len(self.metadata['code_lists'])} code lists")

            return True

        except FileNotFoundError as e:
            logger.error(f"Required metadata file not found: {e}")
            return False
        except json.JSONDecodeError as e:
            logger.error(f"Error parsing JSON metadata: {e}")
            return False
        except Exception as e:
            logger.error(f"Unexpected error loading metadata: {e}")
            return False

    def generate_test_cases_with_conversation_capture(self, num_cases: int = 3) -> List[Dict]:
        """
        Generate test cases while capturing the LLM conversation.

        Args:
            num_cases: Number of test cases to generate

        Returns:
            List of generated test cases
        """
        if not self.metadata:
            logger.error("Metadata not loaded. Call load_project_metadata() first.")
            return []

        # Prepare AI context
        context = _prepare_ai_context(self.metadata['item_defs'], self.metadata['code_lists'])

        # Log context preparation
        self._log_conversation_entry(
            "context_preparation",
            "AI Context Preparation",
            {
                "num_items": len(context['items']),
                "data_types": context['data_types'],
                "medical_domain": context['medical_domain'],
                "code_lists_count": len(self.metadata['code_lists'])
            }
        )

        # Import here to avoid circular imports and to patch the model
        try:
            import google.generativeai as genai
            from dotenv import load_dotenv

            # Load environment
            load_dotenv()
            api_key = os.getenv("GEMINI_API_KEY")

            if not api_key:
                self._log_conversation_entry(
                    "error",
                    "API Key Missing",
                    {"error": "GEMINI_API_KEY not found in environment"}
                )
                return []

            genai.configure(api_key=api_key)

            # Try models
            models_to_try = ["gemma-3-12b-it"]
            model = None

            for model_name in models_to_try:
                try:
                    logger.info(f"Trying Gemini model: {model_name}")
                    model = genai.GenerativeModel(model_name)
                    self._log_conversation_entry(
                        "model_initialization",
                        f"Model Initialization: {model_name}",
                        {"model_name": model_name, "status": "success"}
                    )
                    break
                except Exception as e:
                    self._log_conversation_entry(
                        "model_initialization",
                        f"Model Initialization Failed: {model_name}",
                        {"model_name": model_name, "error": str(e), "status": "failed"}
                    )
                    continue

            if not model:
                self._log_conversation_entry(
                    "error",
                    "No Working Model Found",
                    {"error": "All models failed to initialize"}
                )
                return []

            # Create prompt
            prompt = _create_ai_prompt(context, num_cases)

            self._log_conversation_entry(
                "prompt_creation",
                "AI Prompt Created",
                {
                    "prompt_length": len(prompt),
                    "num_cases_requested": num_cases,
                    "context_items": len(context['items'])
                }
            )

            # Log the actual prompt
            self._log_conversation_entry(
                "llm_input",
                "Prompt Sent to LLM",
                {"prompt": prompt}
            )

            # Generate content
            try:
                response = model.generate_content(prompt)
                response_text = response.text.strip()

                self._log_conversation_entry(
                    "llm_output",
                    "Raw LLM Response",
                    {
                        "response_length": len(response_text),
                        "response_preview": response_text[:500] + "..." if len(response_text) > 500 else response_text
                    }
                )

                # Parse JSON response
                try:
                    ai_cases = json.loads(response_text)
                    self._log_conversation_entry(
                        "json_parsing",
                        "JSON Parsing Success",
                        {"parsed_cases_count": len(ai_cases) if isinstance(ai_cases, list) else "not_a_list"}
                    )
                except json.JSONDecodeError:
                    # Try to extract JSON
                    start = response_text.find("[")
                    end = response_text.rfind("]") + 1
                    if start >= 0 and end > start:
                        json_block = response_text[start:end]
                        ai_cases = json.loads(json_block)
                        self._log_conversation_entry(
                            "json_parsing",
                            "JSON Extracted from Response",
                            {
                                "extraction_success": True,
                                "json_block_length": len(json_block),
                                "parsed_cases_count": len(ai_cases) if isinstance(ai_cases, list) else "not_a_list"
                            }
                        )
                    else:
                        self._log_conversation_entry(
                            "json_parsing",
                            "JSON Parsing Failed",
                            {"error": "Could not extract valid JSON from response"}
                        )
                        return []

                # Validate response
                validated_cases = _validate_ai_response(ai_cases, context)

                self._log_conversation_entry(
                    "validation",
                    "Response Validation Complete",
                    {
                        "original_cases": len(ai_cases) if isinstance(ai_cases, list) else 0,
                        "validated_cases": len(validated_cases),
                        "validation_success": len(validated_cases) > 0
                    }
                )

                return validated_cases

            except Exception as e:
                self._log_conversation_entry(
                    "error",
                    "LLM Generation Error",
                    {"error": str(e)}
                )
                return []

        except ImportError:
            self._log_conversation_entry(
                "error",
                "Import Error",
                {"error": "Google Generative AI not available"}
            )
            return []

    def _log_conversation_entry(self, entry_type: str, title: str, data: Any):
        """
        Log a conversation entry.

        Args:
            entry_type: Type of entry (context_preparation, llm_input, llm_output, etc.)
            title: Human-readable title
            data: The data to log
        """
        entry = {
            "timestamp": datetime.now().isoformat(),
            "type": entry_type,
            "title": title,
            "data": data
        }
        self.conversation_log.append(entry)
        logger.info(f"Logged conversation entry: {title}")

    def generate_report(self, output_path: str = None) -> str:
        """
        Generate a comprehensive report of the LLM conversation.

        Args:
            output_path: Path to save the report (optional)

        Returns:
            The report as a string
        """
        if not output_path:
            timestamp = self.start_time.strftime("%Y%m%d_%H%M%S")
            output_path = f"ai_conversation_report_{timestamp}.json"

        # Prepare report data
        report_data = {
            "report_metadata": {
                "generated_at": datetime.now().isoformat(),
                "project_path": str(self.project_path),
                "total_conversation_entries": len(self.conversation_log),
                "execution_duration_seconds": (datetime.now() - self.start_time).total_seconds()
            },
            "project_metadata": {
                "item_defs_count": len(self.metadata.get('item_defs', [])),
                "code_lists_count": len(self.metadata.get('code_lists', []))
            },
            "conversation_log": self.conversation_log
        }

        # Save to file
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(report_data, f, indent=2, ensure_ascii=False)

        logger.info(f"Report saved to: {output_path}")

        # Generate human-readable summary
        summary = self._generate_human_readable_summary(report_data)

        return summary

    def _generate_human_readable_summary(self, report_data: Dict) -> str:
        """
        Generate a human-readable summary of the conversation.

        Args:
            report_data: The full report data

        Returns:
            Human-readable summary string
        """
        summary_lines = []
        summary_lines.append("=" * 80)
        summary_lines.append("AI TEST CASE GENERATION CONVERSATION REPORT")
        summary_lines.append("=" * 80)
        summary_lines.append("")

        # Report metadata
        meta = report_data["report_metadata"]
        summary_lines.append(f"Generated at: {meta['generated_at']}")
        summary_lines.append(f"Project: {meta['project_path']}")
        summary_lines.append(f"Duration: {meta['execution_duration_seconds']:.2f} seconds")
        summary_lines.append(f"Conversation entries: {meta['total_conversation_entries']}")
        summary_lines.append("")

        # Project metadata
        proj = report_data["project_metadata"]
        summary_lines.append(f"Item definitions: {proj['item_defs_count']}")
        summary_lines.append(f"Code lists: {proj['code_lists_count']}")
        summary_lines.append("")

        # Conversation summary
        summary_lines.append("CONVERSATION SUMMARY:")
        summary_lines.append("-" * 40)

        for i, entry in enumerate(report_data["conversation_log"], 1):
            summary_lines.append(f"{i:2d}. [{entry['timestamp']}] {entry['title']}")

            # Add key details based on entry type
            if entry['type'] == 'llm_input':
                prompt = entry['data']['prompt']
                summary_lines.append(f"    Prompt length: {len(prompt)} characters")
                summary_lines.append(f"    Prompt preview: {prompt[:200]}...")
            elif entry['type'] == 'llm_output':
                response = entry['data']['response_preview']
                summary_lines.append(f"    Response length: {entry['data']['response_length']} characters")
                summary_lines.append(f"    Response preview: {response[:200]}...")
            elif entry['type'] == 'json_parsing':
                if 'parsed_cases_count' in entry['data']:
                    summary_lines.append(f"    Parsed cases: {entry['data']['parsed_cases_count']}")
            elif entry['type'] == 'validation':
                summary_lines.append(f"    Validated cases: {entry['data']['validated_cases']}")

            summary_lines.append("")

        summary_lines.append("=" * 80)

        return "\n".join(summary_lines)


def main():
    """
    Main function to run the AI conversation report generation.
    """
    # Configuration
    project_path = r"E:\Git-Repos\ODM-AutoAssess\data\guest_ca6a1562-dc6e-4b18-96f4-3273b8969e6c\project_1_default"
    num_test_cases = 3

    # Initialize reporter
    reporter = AIConversationReporter(project_path)

    # Load metadata
    if not reporter.load_project_metadata():
        logger.error("Failed to load project metadata. Exiting.")
        return

    # Generate test cases with conversation capture
    logger.info(f"Generating {num_test_cases} test cases...")
    test_cases = reporter.generate_test_cases_with_conversation_capture(num_test_cases)

    logger.info(f"Generated {len(test_cases)} test cases")

    # Generate and display report
    summary = reporter.generate_report()

    print("\n" + summary)

    # Also save test cases
    if test_cases:
        test_cases_path = f"generated_test_cases_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        with open(test_cases_path, 'w', encoding='utf-8') as f:
            json.dump(test_cases, f, indent=2, ensure_ascii=False)
        logger.info(f"Test cases saved to: {test_cases_path}")


if __name__ == "__main__":
    main()