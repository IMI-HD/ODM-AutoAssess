import sys

sys.path.append(".")

from app.models import db_manager
import logging

# Set up logging to show DEBUG messages
logging.basicConfig(level=logging.DEBUG, format="%(levelname)s: %(message)s")

print("=== DEBUGGING METADATA JSON FILE PATHS ===\n")

# Try to get projects for user 1 (common case)
try:
    projects = db_manager.get_user_projects(1)
    print(f"Found {len(projects)} projects for user 1:")
    for project in projects:
        print(f"\n--- Project ID: {project['id']}, Name: {project['project_name']} ---")
        try:
            print(f"Calling get_project_session_data for project {project['id']}...")
            session_data = db_manager.get_project_session_data(project["id"])
            print(f"✓ Successfully loaded session data for project {project['id']}")
        except Exception as e:
            print(f"✗ Error loading session data for project {project['id']}: {e}")
except Exception as e:
    print(f"Error getting projects for user 1: {e}")

# Also try user 2 if it exists
try:
    projects = db_manager.get_user_projects(2)
    if projects:
        print(f"\nFound {len(projects)} projects for user 2:")
        for project in projects:
            print(
                f"\n--- Project ID: {project['id']}, Name: {project['project_name']} ---"
            )
            try:
                print(
                    f"Calling get_project_session_data for project {project['id']}..."
                )
                session_data = db_manager.get_project_session_data(project["id"])
                print(f"✓ Successfully loaded session data for project {project['id']}")
            except Exception as e:
                print(f"✗ Error loading session data for project {project['id']}: {e}")
except Exception:
    pass

print("\n=== DEBUG COMPLETE ===")
