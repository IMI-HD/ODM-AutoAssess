#!/usr/bin/env python3
"""
Simple test for authentication feedback
"""

import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "web_app")))

from web_app.app.models import DatabaseManager


def test_auth():
    db = DatabaseManager()

    # Test with invalid credentials
    result = db.authenticate_user("nonexistent_user", "wrong_password")
    print(f"Authentication result for invalid user: {result}")

    # Test with empty credentials
    result = db.authenticate_user("", "")
    print(f"Authentication result for empty credentials: {result}")


if __name__ == "__main__":
    test_auth()
