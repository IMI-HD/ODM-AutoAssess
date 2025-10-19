#!/usr/bin/env python3
"""
Test script to check Gemini AI API connection
"""

import os
import sys
from dotenv import load_dotenv

# Add the project root to Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    import google.generativeai as genai

    GENAI_AVAILABLE = True
    print("✅ Google Generative AI library is available")
except ImportError as e:
    GENAI_AVAILABLE = False
    print(f"❌ Google Generative AI library not available: {e}")
    print("   Please install: pip install google-generativeai")
    sys.exit(1)


def list_available_models():
    """List all available Gemini models"""
    print("\n🔍 Listing available Gemini models...")

    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        print("❌ GEMINI_API_KEY not found")
        return

    try:
        genai.configure(api_key=api_key)
        models = genai.list_models()

        print("📋 Available models:")
        for model in models:
            if "generateContent" in model.supported_generation_methods:
                print(f"   ✅ {model.name} - {model.description[:50]}...")

    except Exception as e:
        print(f"❌ Failed to list models: {e}")


def test_api_connection():
    """Test the Gemini API connection"""
    print("\n🔍 Testing Gemini API connection...")

    # Load environment variables
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        print("❌ GEMINI_API_KEY not found in environment variables")
        print("   Please set the GEMINI_API_KEY in your .env file or environment")
        return False

    # Mask the API key for display
    masked_key = api_key[:8] + "..." + api_key[-4:] if len(api_key) > 12 else api_key
    print(f"✅ Found GEMINI_API_KEY: {masked_key}")

    try:
        # Configure the API
        genai.configure(api_key=api_key)
        print("✅ API key configured successfully")

        # Initialize the model - try multiple model names
        models_to_try = [
            "gemma-3-12b-it",
        ]
        model = None

        for model_name in models_to_try:
            try:
                print(f"🔄 Trying model: {model_name}")
                model = genai.GenerativeModel(model_name)
                print(f"✅ Model '{model_name}' initialized successfully")
                break
            except Exception as e:
                print(f"❌ Model '{model_name}' failed: {e}")
                continue

        if not model:
            print("❌ No working Gemini model found")
            return False

        # Test with a simple prompt
        print("\n🧪 Testing API with a simple prompt...")
        response = model.generate_content(
            "Hello! Please respond with just 'API connection successful' if you can read this."
        )

        if response and response.text:
            print("✅ API response received:")
            print(f"   Response: {response.text.strip()}")
            return True
        else:
            print("❌ No response received from API")
            return False

    except Exception as e:
        print(f"❌ API connection failed: {e}")
        return False


def test_ai_test_generation():
    """Test the AI test generation function"""
    print("\n🔍 Testing AI test generation function...")

    try:
        from metadata_processing.ai_test_generation import generate_ai_test_data

        # Create minimal test data
        test_item_defs = [
            {
                "OID": "TEST_ITEM_1",
                "Name": "Test Item 1",
                "DataType": "text",
                "QuestionText": "What is your name?",
            }
        ]

        test_code_lists = {
            "TEST_CL_1": {
                "OID": "TEST_CL_1",
                "Name": "Yes/No",
                "CodeListItems": [
                    {"CodedValue": "1", "Decode": "Yes"},
                    {"CodedValue": "2", "Decode": "No"},
                ],
            }
        }

        print("🧪 Testing with minimal test data...")
        result = generate_ai_test_data(test_item_defs, test_code_lists, 1)

        if result and len(result) > 0:
            print("✅ AI test generation successful!")
            print(f"   Generated {len(result)} test case(s)")
            print(f"   Sample result: {result[0] if result else 'None'}")
            return True
        else:
            print("❌ AI test generation returned empty result")
            print("   This might be expected if API key is invalid or rate limited")
            return False

    except Exception as e:
        print(f"❌ AI test generation function failed: {e}")
        return False


if __name__ == "__main__":
    print("🚀 Testing AI API Connection for ODM-AutoAssess")
    print("=" * 50)

    # Test 0: List available models
    list_available_models()

    # Test 1: Basic API connection
    api_ok = test_api_connection()

    # Test 2: AI test generation function
    ai_ok = test_ai_test_generation()

    print("\n" + "=" * 50)
    print("📊 Test Results:")
    print(f"   API Connection: {'✅ PASS' if api_ok else '❌ FAIL'}")
    print(f"   AI Generation:  {'✅ PASS' if ai_ok else '❌ FAIL'}")

    if api_ok and ai_ok:
        print("\n🎉 All tests passed! AI functionality is working correctly.")
        sys.exit(0)
    else:
        print(
            "\n⚠️  Some tests failed. Please check your API key and network connection."
        )
        sys.exit(1)
