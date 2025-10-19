#!/usr/bin/env python3
"""
Admin login script for the SQLite database.
"""

import sqlite3
import hashlib
import getpass
import os

def hash_password(password):
    """Hash password using SHA-256 (same as the app)."""
    return hashlib.sha256(password.encode()).hexdigest()

def login_as_admin():
    """Attempt to login as admin user."""
    db_path = 'web_app/app_database.db'

    if not os.path.exists(db_path):
        print(f"❌ Database file not found: {db_path}")
        return

    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        # Get admin user details
        cursor.execute("SELECT id, username, password_hash, email, security_question FROM users WHERE username = 'admin'")
        admin_user = cursor.fetchone()

        if not admin_user:
            print("❌ Admin user not found in database.")
            print("   Run 'python setup_database.py' to create an admin user.")
            return

        user_id, username, stored_hash, email, security_question = admin_user

        print(f"🔐 Admin Login for: {username}")
        print(f"📧 Email: {email}")
        print()

        # Try to authenticate
        password = getpass.getpass("Enter admin password: ")
        password_hash = hash_password(password)

        if password_hash == stored_hash:
            print("✅ Login successful!")
            print(f"   Welcome, {username}!")
            print(f"   User ID: {user_id}")

            # Show additional info
            cursor.execute("SELECT COUNT(*) FROM user_sessions WHERE user_id = ?", (user_id,))
            session_count = cursor.fetchone()[0]
            print(f"   Active Sessions: {session_count}")

            cursor.execute("SELECT COUNT(*) FROM user_projects WHERE user_id = ?", (user_id,))
            project_count = cursor.fetchone()[0]
            print(f"   Projects: {project_count}")

        else:
            print("❌ Invalid password.")
            print()
            print("🔑 Password Recovery Options:")
            print(f"   Security Question: {security_question}")
            answer = input("   Your answer: ").strip().lower()

            # Check security answer (case insensitive)
            cursor.execute("SELECT security_answer FROM users WHERE id = ?", (user_id,))
            correct_answer = cursor.fetchone()[0].lower()

            if answer == correct_answer:
                print("✅ Security answer correct!")
                new_password = getpass.getpass("   Enter new password: ")
                confirm_password = getpass.getpass("   Confirm new password: ")

                if new_password == confirm_password:
                    new_hash = hash_password(new_password)
                    cursor.execute("UPDATE users SET password_hash = ? WHERE id = ?", (new_hash, user_id))
                    conn.commit()
                    print("✅ Password updated successfully!")
                    print("   You can now login with your new password.")
                else:
                    print("❌ Passwords don't match.")
            else:
                print("❌ Incorrect security answer.")

        conn.close()

    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    login_as_admin()