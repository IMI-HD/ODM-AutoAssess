#!/usr/bin/env python3
"""
Test script for the new project-based folder structure for registered users.
Tests database operations, folder creation, and data persistence.
"""

import os
import sys
import json
import tempfile
import shutil
from datetime import datetime

# Add the web_app directory to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "web_app"))

from app.models import db_manager
from app.auth import get_project_folder_for_db, get_user_folder_for_db
from app.session_manager import SessionManager


def test_database_schema():
    """Test that the database schema is correct."""
    print("🧪 Testing database schema...")

    try:
        # Check if we can get user projects (should work even with empty DB)
        projects = db_manager.get_user_projects(999)  # Non-existent user
        assert isinstance(projects, list), "get_user_projects should return a list"
        print("✅ Database schema is correct")
        return True
    except Exception as e:
        print(f"❌ Database schema test failed: {e}")
        return False


def test_project_creation():
    """Test creating a new project."""
    print("🧪 Testing project creation...")

    try:
        # Create a test user first
        test_username = f"test_user_{int(datetime.now().timestamp())}"
        test_email = f"{test_username}@test.com"
        test_password = "test_password_123"
        test_security_question = "What is your favorite color?"
        test_security_answer = "blue"

        user_id = db_manager.create_user(
            test_username,
            test_password,
            test_email,
            test_security_question,
            test_security_answer,
        )
        assert user_id is not None, "User creation should return a valid user_id"
        print(f"✅ Created test user with ID: {user_id}")

        # Create a test project
        project_name = f"Test Project {int(datetime.now().timestamp())}"
        project_id = db_manager.create_project(user_id, project_name)
        assert project_id is not None, (
            "Project creation should return a valid project_id"
        )
        print(f"✅ Created test project with ID: {project_id}")

        # Verify project was created
        projects = db_manager.get_user_projects(user_id)
        assert len(projects) > 0, "User should have at least one project"
        assert projects[0]["project_name"] == project_name, "Project name should match"
        print(f"✅ Project verification successful: {projects[0]}")

        return user_id, project_id

    except Exception as e:
        print(f"❌ Project creation test failed: {e}")
        return None, None


def test_project_folder_creation(user_id, project_id):
    """Test creating project-specific folders."""
    print("🧪 Testing project folder creation...")

    try:
        # Use the project's data directory instead of temp directory
        test_base_dir = os.path.join(os.path.dirname(__file__), "data")

        # Test project folder creation
        (
            project_folder,
            log_folder,
            allure_results_folder,
            new_test_cases_folder,
            session_data_folder,
            returned_user_id,
            returned_project_id,
        ) = get_project_folder_for_db(
            user_id, project_id, test_base_dir, "Test Project"
        )

        # Verify folder structure - common folders at project level
        user_folder = os.path.join(test_base_dir, f"user_{user_id}")
        assert os.path.exists(user_folder), f"User folder should exist: {user_folder}"

        # Common folders should be at project level
        project_log_folder = os.path.join(project_folder, "logs")
        project_allure_results_folder = os.path.join(project_folder, "allure_results")
        project_new_test_cases_folder = os.path.join(
            project_folder, "NewMethods&Conditions"
        )
        project_session_data_folder = os.path.join(project_folder, "sessiondata")

        assert os.path.exists(project_log_folder), (
            f"Project log folder should exist: {project_log_folder}"
        )
        assert os.path.exists(project_allure_results_folder), (
            f"Project allure results folder should exist: {project_allure_results_folder}"
        )
        assert os.path.exists(project_new_test_cases_folder), (
            f"Project new test cases folder should exist: {project_new_test_cases_folder}"
        )
        assert os.path.exists(project_session_data_folder), (
            f"Project session data folder should exist: {project_session_data_folder}"
        )

        # Project folder should exist
        assert os.path.exists(project_folder), (
            f"Project folder should exist: {project_folder}"
        )

        # Verify returned paths match expectations
        assert log_folder == project_log_folder, (
            f"Log folder should be project-level: {project_log_folder}"
        )
        assert allure_results_folder == project_allure_results_folder, (
            f"Allure results folder should be project-level: {project_allure_results_folder}"
        )
        assert new_test_cases_folder == project_new_test_cases_folder, (
            f"New test cases folder should be project-level: {project_new_test_cases_folder}"
        )
        assert session_data_folder == project_session_data_folder, (
            f"Session data folder should be project-level: {project_session_data_folder}"
        )

        # Verify folder paths
        expected_project_folder = os.path.join(
            test_base_dir, f"user_{user_id}", f"project_{project_id}_Test_Project"
        )
        assert project_folder == expected_project_folder, (
            f"Project folder path should be: {expected_project_folder}"
        )

        print(f"✅ Project folder structure created: {project_folder}")
        print(f"User folder: {user_folder}")
        print(
            f"   └── project_{project_id}_Test_Project/: {os.path.exists(project_folder)}"
        )
        print(f"       ├── logs/: {os.path.exists(project_log_folder)}")
        print(
            f"       ├── allure_results/: {os.path.exists(project_allure_results_folder)}"
        )
        print(
            f"       ├── NewMethods&Conditions/: {os.path.exists(project_new_test_cases_folder)}"
        )
        print(f"       └── sessiondata/: {os.path.exists(project_session_data_folder)}")

        return True

    except Exception as e:
        print(f"❌ Project folder creation test failed: {e}")
        return False


def test_project_data_storage(user_id, project_id):
    """Test storing and retrieving project data."""
    print("🧪 Testing project data storage...")

    try:
        # Test data
        test_data = {
            "metadata_path": "/test/path/metadata.html",
            "test_cases": ["test1", "test2", "test3"],
            "settings": {"language": "de", "theme": "dark"},
        }

        # Store project data
        for key, value in test_data.items():
            try:
                db_manager.save_project_data(project_id, key, value)
                success = True
            except Exception as e:
                print(f"Failed to save {key}: {e}")
                success = False
            assert success, f"Failed to save project data for key: {key}"

        print("✅ Project data stored successfully")

        # Retrieve project data
        retrieved_data = db_manager.get_project_data(project_id)
        assert retrieved_data is not None, "Project data should exist"

        # Verify data integrity
        for key, expected_value in test_data.items():
            assert key in retrieved_data, f"Key {key} should exist in retrieved data"
            retrieved_value = retrieved_data[key]

            # Handle different data types
            if isinstance(expected_value, (dict, list)):
                if isinstance(retrieved_value, str):
                    retrieved_value = json.loads(retrieved_value)
                assert retrieved_value == expected_value, (
                    f"Data for {key} should match: expected {expected_value}, got {retrieved_value}"
                )
            else:
                assert retrieved_value == expected_value, (
                    f"Data for {key} should match: expected {expected_value}, got {retrieved_value}"
                )

        print("✅ Project data retrieved and verified successfully")
        print(f"   Retrieved keys: {list(retrieved_data.keys())}")

        return True

    except Exception as e:
        print(f"❌ Project data storage test failed: {e}")
        return False


def test_session_manager_with_projects(user_id, project_id):
    """Test SessionManager with project-based folders."""
    print("🧪 Testing SessionManager with project folders...")

    try:
        # Create a temporary directory for testing
        test_base_dir = tempfile.mkdtemp(prefix="odm_session_test_")

        # Create project folder structure
        (
            project_folder,
            log_folder,
            allure_results_folder,
            new_methods_conditions_folder,
            session_data_folder,
            _,
            _,
        ) = get_project_folder_for_db(
            user_id, project_id, test_base_dir, "Session Test"
        )

        # Test storing session data (this will create files in session_data folder)
        test_session_data = {
            "metadata_path": "/project/metadata.html",
            "ODMFileName": "test_file",
            "selected_language": "en",
        }

        # Clear any existing session data and set our test values
        # Clear session data by setting minimal required values
        test_session_values = {
            "session_data_folder": session_data_folder,
            "session_id": "test_session_123",
        }

        # Mock the session by temporarily replacing the session module
        from unittest.mock import patch, MagicMock

        mock_session = MagicMock()
        mock_session.__contains__ = lambda self, key: key in test_session_values
        mock_session.__setitem__ = MagicMock()
        mock_session.__getitem__ = MagicMock(
            side_effect=lambda key: test_session_values.get(key, None)
        )
        mock_session.get = MagicMock(
            side_effect=lambda key, default=None: test_session_values.get(key, default)
        )
        mock_session.permanent = True

        with patch("app.session_manager.session", mock_session):
            # Ensure the session data folder exists
            os.makedirs(session_data_folder, exist_ok=True)
            for key, value in test_session_data.items():
                SessionManager.set_session_data(key, value)

            # Verify files were created in session_data folder
            session_files = os.listdir(session_data_folder)
            expected_files = [f"{key}.json" for key in test_session_data.keys()]
            for expected_file in expected_files:
                assert expected_file in session_files, (
                    f"Session file {expected_file} should exist"
                )

            print("✅ Session data files created in project session_data folder")
            print(f"   Session files: {session_files}")

        # Cleanup
        shutil.rmtree(test_base_dir)

        return True

    except Exception as e:
        print(f"❌ SessionManager test failed: {e}")
        return False


def test_backward_compatibility():
    """Test that old user folder structure still works."""
    print("🧪 Testing backward compatibility...")

    try:
        # Create a temporary directory for testing
        test_base_dir = tempfile.mkdtemp(prefix="odm_compat_test_")

        # Test old user folder function
        (
            user_folder,
            log_folder,
            allure_results_folder,
            new_methods_conditions_folder,
            returned_user_id,
        ) = get_user_folder_for_db(123, test_base_dir)

        # Verify folder structure
        assert os.path.exists(user_folder), f"User folder should exist: {user_folder}"
        assert os.path.exists(log_folder), f"Log folder should exist: {log_folder}"
        assert os.path.exists(allure_results_folder), (
            f"Allure results folder should exist: {allure_results_folder}"
        )
        assert os.path.exists(new_methods_conditions_folder), (
            f"New methods folder should exist: {new_methods_conditions_folder}"
        )

        # Verify folder paths
        expected_user_folder = os.path.join(test_base_dir, "user_123")
        assert user_folder == expected_user_folder, (
            f"User folder path should be: {expected_user_folder}"
        )

        print("✅ Backward compatibility maintained - old user folder structure works")
        print(f"   User folder: {user_folder}")

        # Cleanup
        shutil.rmtree(test_base_dir)

        return True

    except Exception as e:
        print(f"❌ Backward compatibility test failed: {e}")
        return False


def main():
    """Run all tests."""
    print(
        "🚀 Starting comprehensive test of project-based structure for registered users"
    )
    print("=" * 80)

    # Initialize database
    print("📊 Initializing database...")
    db_manager.init_database()

    test_results = []

    # Run tests
    test_results.append(("Database Schema", test_database_schema()))
    user_id, project_id = test_project_creation()
    test_results.append(
        ("Project Creation", user_id is not None and project_id is not None)
    )

    if user_id and project_id:
        test_results.append(
            (
                "Project Folder Creation",
                test_project_folder_creation(user_id, project_id),
            )
        )
        test_results.append(
            ("Project Data Storage", test_project_data_storage(user_id, project_id))
        )
        test_results.append(
            (
                "SessionManager Integration",
                test_session_manager_with_projects(user_id, project_id),
            )
        )

    test_results.append(("Backward Compatibility", test_backward_compatibility()))

    # Summary
    print("\n" + "=" * 80)
    print("📋 TEST RESULTS SUMMARY")
    print("=" * 80)

    passed = 0
    total = len(test_results)

    for test_name, result in test_results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{status}: {test_name}")
        if result:
            passed += 1

    print(f"\n🎯 Overall: {passed}/{total} tests passed")

    if passed == total:
        print("🎉 All tests passed! Project-based structure is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Please check the implementation.")
        return 1


if __name__ == "__main__":
    exit(main())
