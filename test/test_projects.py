import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), "web_app"))

from app.models import db_manager

# Test project creation and retrieval
print("Checking all users and their projects...")

# Get all users
users = db_manager.get_all_users()
print(f"Found {len(users)} users:")
for user in users:
    user_id = user["id"]
    projects = db_manager.get_user_projects(user_id)
    print(
        f"  User {user_id} ({user.get('username', 'no username')}): {len(projects)} projects"
    )
    for p in projects:
        print(f"    - {p['id']}: {p['project_name']}")
        data = db_manager.get_project_data(p["id"])
        print(f"      Data keys: {list(data.keys())}")
