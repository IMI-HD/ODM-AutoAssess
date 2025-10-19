#!/usr/bin/env python3
"""
Simple script to connect to the SQLite database and show admin login.
"""

import sqlite3
import os

def connect_to_db():
    """Connect to the database and show admin user info."""
    db_path = 'web_app/app_database.db'

    if not os.path.exists(db_path):
        print(f"❌ Database file not found: {db_path}")
        return

    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        # Show all tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = cursor.fetchall()
        print("📊 Database Tables:")
        for table in tables:
            print(f"  - {table[0]}")

        # Check for admin user
        cursor.execute("SELECT id, username, email FROM users WHERE username LIKE '%admin%'")
        admin_users = cursor.fetchall()

        if admin_users:
            print("\n👤 Admin Users Found:")
            for user in admin_users:
                print(f"  ID: {user[0]}, Username: {user[1]}, Email: {user[2]}")
            print("\nℹ️  To login as admin, use the credentials you set during setup_database.py")
            print("   If you forgot them, check your setup logs or reset using security question")
        else:
            print("\n❌ No admin users found. Run 'python setup_database.py' to create one.")

        # Show user count
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        print(f"\n👥 Total Users: {user_count}")

        conn.close()

    except Exception as e:
        print(f"❌ Error connecting to database: {e}")

if __name__ == "__main__":
    connect_to_db()