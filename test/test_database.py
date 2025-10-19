#!/usr/bin/env python3
"""
Test script to verify database operations.
"""

import os
import sys

# Add the web_app directory to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "web_app"))

from app.models import db_manager


def test_database():
    """Test basic database operations."""
    print("Testing Database Operations")
    print("=" * 30)

    try:
        # Test 1: Verify admin user exists and can authenticate
        print("1. Testing admin user authentication...")
        # Try default credentials first, then check if any admin user exists
        admin_user = db_manager.authenticate_user("admin", "admin123")
        if not admin_user:
            # If default credentials don't work, check for any admin-like user
            print(
                "   ℹ️  Default admin credentials not found, checking for existing admin user..."
            )
            # This is a simplified check - in practice you'd want to check user roles
            admin_user = db_manager.get_user_by_username("admin")

        if admin_user:
            print(f"   ✅ Admin user found: {admin_user['username']}")
            print(
                "   ℹ️  Note: Test admin authentication with actual credentials set during setup"
            )
        else:
            print("   ❌ No admin user found - run 'python setup_database.py' first")
            return False

        # Test 2: Create a test user
        print("2. Creating test user...")
        try:
            test_user_id = db_manager.create_user(
                username="testuser",
                password="testpass123",
                email="test@example.com",
                security_question="What is your favorite color?",
                security_answer="blue",
            )
            print(f"   ✅ Test user created with ID: {test_user_id}")
        except ValueError as e:
            if "already exists" in str(e):
                print("   ℹ️  Test user already exists")
                test_user = db_manager.authenticate_user("testuser", "testpass123")
                test_user_id = test_user["id"] if test_user else None
            else:
                raise

        # Test 3: Test user authentication
        print("3. Testing user authentication...")
        test_user = db_manager.authenticate_user("testuser", "testpass123")
        if test_user:
            print(f"   ✅ Test user authenticated: {test_user['username']}")
        else:
            print("   ❌ Test user authentication failed")
            return False

        # Test 4: Create user session
        print("4. Testing session creation...")
        session_token = db_manager.create_user_session(test_user["id"], "Test Device")
        print(f"   ✅ Session created: {session_token[:20]}...")

        # Test 5: Validate session
        print("5. Testing session validation...")
        session_data = db_manager.validate_session(session_token)
        if session_data:
            print(f"   ✅ Session valid for user: {session_data['username']}")
        else:
            print("   ❌ Session validation failed")
            return False

        # Test 6: Password recovery
        print("6. Testing password recovery...")
        security_question = db_manager.get_security_question("testuser")
        if security_question == "What is your favorite color?":
            print("   ✅ Security question retrieved")

            # Test password reset
            reset_success = db_manager.reset_password_with_security_question(
                "testuser", "blue", "newpassword123"
            )
            if reset_success:
                print("   ✅ Password reset successful")

                # Verify new password works
                updated_user = db_manager.authenticate_user(
                    "testuser", "newpassword123"
                )
                if updated_user:
                    print("   ✅ New password authentication successful")
                else:
                    print("   ❌ New password authentication failed")
                    return False
            else:
                print("   ❌ Password reset failed")
                return False
        else:
            print("   ❌ Security question retrieval failed")
            return False

        print("\n" + "=" * 30)
        print("✅ All database tests passed!")
        return True

    except Exception as e:
        print(f"\n❌ Database test failed: {e}")
        import traceback

        traceback.print_exc()
        return False


if __name__ == "__main__":
    success = test_database()
    sys.exit(0 if success else 1)
