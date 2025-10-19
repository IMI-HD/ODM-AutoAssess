#!/usr/bin/env python3
"""
Database browser for exploring the SQLite database contents.
"""

import sqlite3
import os

def browse_database():
    """Browse database contents interactively."""
    db_path = 'web_app/app_database.db'

    if not os.path.exists(db_path):
        print(f"❌ Database file not found: {db_path}")
        return

    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        while True:
            print("\n" + "="*50)
            print("🗄️  ODM AutoAssess Database Browser")
            print("="*50)
            print("1. List all users")
            print("2. Show user sessions")
            print("3. Show user projects")
            print("4. Show user data")
            print("5. Run custom SQL query")
            print("6. Exit")
            print()

            choice = input("Choose an option (1-6): ").strip()

            if choice == "1":
                # List all users
                cursor.execute("SELECT id, username, email FROM users")
                users = cursor.fetchall()
                print("\n👥 All Users:")
                print("-" * 40)
                for user in users:
                    print(f"ID: {user[0]}, Username: {user[1]}, Email: {user[2]}")

            elif choice == "2":
                # Show user sessions
                user_id = input("Enter user ID (or 'all' for all users): ").strip()
                if user_id.lower() == 'all':
                    cursor.execute("SELECT user_id, session_token, created_at, expires_at FROM user_sessions ORDER BY created_at DESC")
                else:
                    cursor.execute("SELECT user_id, session_token, created_at, expires_at FROM user_sessions WHERE user_id = ? ORDER BY created_at DESC", (user_id,))

                sessions = cursor.fetchall()
                print(f"\n🔑 User Sessions ({len(sessions)} found):")
                print("-" * 80)
                for session in sessions:
                    print(f"User ID: {session[0]}, Token: {session[1][:20]}..., Created: {session[2]}, Expires: {session[3]}")

            elif choice == "3":
                # Show user projects
                user_id = input("Enter user ID (or 'all' for all users): ").strip()
                if user_id.lower() == 'all':
                    cursor.execute("SELECT id, user_id, project_name, created_at FROM user_projects ORDER BY created_at DESC")
                else:
                    cursor.execute("SELECT id, user_id, project_name, created_at FROM user_projects WHERE user_id = ? ORDER BY created_at DESC", (user_id,))

                projects = cursor.fetchall()
                print(f"\n📁 User Projects ({len(projects)} found):")
                print("-" * 60)
                for project in projects:
                    print(f"ID: {project[0]}, User ID: {project[1]}, Name: {project[2]}, Created: {project[3]}")

            elif choice == "4":
                # Show user data
                user_id = input("Enter user ID (or 'all' for all users): ").strip()
                if user_id.lower() == 'all':
                    cursor.execute("SELECT id, user_id, project_id, data_key, created_at FROM user_data ORDER BY created_at DESC LIMIT 20")
                else:
                    cursor.execute("SELECT id, user_id, project_id, data_key, created_at FROM user_data WHERE user_id = ? ORDER BY created_at DESC LIMIT 20", (user_id,))

                data_entries = cursor.fetchall()
                print(f"\n💾 User Data ({len(data_entries)} found, showing latest 20):")
                print("-" * 80)
                for data in data_entries:
                    print(f"ID: {data[0]}, User ID: {data[1]}, Project ID: {data[2]}, Key: {data[3]}, Created: {data[4]}")

            elif choice == "5":
                # Custom SQL query
                print("⚠️  Warning: Be careful with custom SQL queries!")
                query = input("Enter SQL query: ").strip()
                if query.lower().startswith(('select', 'pragma')):
                    try:
                        cursor.execute(query)
                        results = cursor.fetchall()
                        print(f"\n📊 Query Results ({len(results)} rows):")
                        for row in results:
                            print(row)
                    except Exception as e:
                        print(f"❌ Query error: {e}")
                else:
                    print("❌ Only SELECT and PRAGMA queries are allowed for safety.")

            elif choice == "6":
                print("👋 Goodbye!")
                break

            else:
                print("❌ Invalid choice. Please select 1-6.")

        conn.close()

    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    browse_database()