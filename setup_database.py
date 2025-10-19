#!/usr/bin/env python3
"""
Database initialization and application startup script.
"""

import os
import sys
import getpass
import secrets
import string

# Add the web_app directory to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "web_app"))

from app.models import db_manager


def generate_secure_password(length=12):
    """Generate a secure random password."""
    characters = string.ascii_letters + string.digits + "!@#$%^&*"
    return "".join(secrets.choice(characters) for i in range(length))


def get_admin_credentials():
    """Get admin credentials from environment variables or prompt user."""
    # Check for environment variables first
    admin_user = os.getenv("ADMIN_USERNAME")
    admin_pass = os.getenv("ADMIN_PASSWORD")
    security_question = os.getenv(
        "ADMIN_SECURITY_QUESTION", "What was the name of your first pet?"
    )
    security_answer = os.getenv("ADMIN_SECURITY_ANSWER")

    if admin_user and admin_pass and security_answer:
        print("✅ Using admin credentials from environment variables")
        return admin_user, admin_pass, security_question, security_answer

    # If not set, prompt user for credentials
    print("\n🔐 Setting up admin user credentials...")
    print(
        "You can set these via environment variables (ADMIN_USERNAME, ADMIN_PASSWORD, etc.)"
    )
    print("or enter them interactively below.\n")

    if not admin_user:
        admin_user = input("Admin username [admin]: ").strip() or "admin"

    if not admin_pass:
        generate_random = input("Generate random password? (y/n) [y]: ").strip().lower()
        if generate_random in ("", "y", "yes"):
            admin_pass = generate_secure_password()
            print(f"Generated secure password: {admin_pass}")
            print("⚠️  Save this password securely!")
        else:
            while True:
                admin_pass = getpass.getpass("Admin password: ")
                confirm_pass = getpass.getpass("Confirm password: ")
                if admin_pass == confirm_pass:
                    break
                print("❌ Passwords don't match. Try again.")

    if not security_answer:
        security_answer = (
            getpass.getpass("Security answer for password recovery [fluffy]: ").strip()
            or "fluffy"
        )

    return admin_user, admin_pass, security_question, security_answer


def init_database():
    """Initialize the database with default settings."""
    print("Initializing database...")
    try:
        db_manager.init_database()
        print("✅ Database initialized successfully!")

        # Get admin credentials securely
        admin_user, admin_pass, security_question, security_answer = (
            get_admin_credentials()
        )

        # Create admin user if none exists
        try:
            existing_admin = db_manager.authenticate_user(admin_user, admin_pass)
            if not existing_admin:
                print(f"Creating admin user '{admin_user}'...")
                db_manager.create_user(
                    username=admin_user,
                    password=admin_pass,
                    email=f"{admin_user}@example.com",
                    security_question=security_question,
                    security_answer=security_answer,
                )
                print("✅ Admin user created successfully!")
                print(f"   Username: {admin_user}")
                print(f"   Password: {'*' * len(admin_pass)} (hidden for security)")
                print(f"   Security Question: {security_question}")
                print("   ⚠️  Please save these credentials securely!")
                print("   ⚠️  Change the password after first login!")
            else:
                print(f"ℹ️  Admin user '{admin_user}' already exists")
        except Exception as e:
            print(f"⚠️  Could not create admin user: {e}")

    except Exception as e:
        print(f"❌ Database initialization failed: {e}")
        return False

    return True


def main():
    """Main function to initialize database and start the application."""
    print("ODM AutoAssess - Database Setup")
    print("=" * 40)

    # Initialize database
    if not init_database():
        sys.exit(1)

    print("\n" + "=" * 40)
    print("Database setup complete!")
    print("You can now start the application using:")
    print("  python web_app/wsgi.py")
    print("or")
    print("  python web_app/run.py")
    print("=" * 40)


if __name__ == "__main__":
    main()
