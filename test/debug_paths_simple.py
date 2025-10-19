import sys
import os

sys.path.append(".")

from app.models import db_manager

print("=== METADATA JSON FILE PATHS FOR ALL PROJECTS ===\n")

# Get all projects for all users
all_projects = []

# Check users 1 and 2
for user_id in [1, 2]:
    try:
        projects = db_manager.get_user_projects(user_id)
        for project in projects:
            all_projects.append((user_id, project))
    except:
        pass

print(f"Found {len(all_projects)} total projects:\n")

for user_id, project in all_projects:
    project_id = project["id"]
    project_name = project["project_name"]

    print(f"Project ID: {project_id}, Name: '{project_name}', User: {user_id}")

    # Get project folder path
    try:
        project_info = db_manager.get_user_project_by_id(project_id)
        if project_info:
            from app.auth import get_project_folder_for_db

            base_folder = os.path.join(
                os.path.dirname(db_manager.db_path), "..", "data"
            )
            project_folder, _, _, _, _, _, _ = get_project_folder_for_db(
                user_id, project_id, base_folder, project_name
            )

            # Resolve the path to absolute
            project_folder_abs = os.path.abspath(project_folder)
            print(f"  Project folder: {project_folder}")
            print(f"  Absolute path: {project_folder_abs}")
            print(f"  Directory exists: {os.path.exists(project_folder_abs)}")

            # List all metadata JSON files
            json_fields = [
                "item_defs",
                "code_lists",
                "method_defs",
                "condition_defs",
                "odm_info",
                "study_events",
                "forms",
                "item_group_defs",
                "measurement_units",
                "stats",
            ]

            print("  Expected metadata JSON files:")
            for field in json_fields:
                file_path = os.path.join(project_folder_abs, f"{field}.json")
                exists = os.path.exists(file_path)
                status = "✓ EXISTS" if exists else "✗ MISSING"
                print(f"    {field}.json: {file_path} ({status})")

            # Also show all actual JSON files in the directory
            print("  All JSON files in directory:")
            if os.path.exists(project_folder_abs):
                all_files = os.listdir(project_folder_abs)
                json_files = [f for f in all_files if f.endswith(".json")]
                for json_file in sorted(json_files):
                    file_path = os.path.join(project_folder_abs, json_file)
                    print(f"    {json_file}: {file_path} (EXISTS)")
            else:
                print("    Directory does not exist!")

            # List HTML files
            html_mappings = {
                "metadata_html": "metadata.html",
                "testCases_html": "test_cases.html",
                "table_item_defs_html": "table_item_defs.html",
                "table_method_defs_html": "table_method_defs.html",
                "table_condition_defs_html": "table_condition_defs.html",
            }

            print("  Expected HTML files:")
            for session_key, filename in html_mappings.items():
                file_path = os.path.join(project_folder_abs, filename)
                exists = os.path.exists(file_path)
                status = "✓ EXISTS" if exists else "✗ MISSING"
                print(f"    {filename}: {file_path} ({status})")

            # Also show all actual HTML files in the directory
            print("  All HTML files in directory:")
            if os.path.exists(project_folder_abs):
                all_files = os.listdir(project_folder_abs)
                html_files = [f for f in all_files if f.endswith(".html")]
                for html_file in sorted(html_files):
                    file_path = os.path.join(project_folder_abs, html_file)
                    print(f"    {html_file}: {file_path} (EXISTS)")
            else:
                print("    Directory does not exist!")

    except Exception as e:
        print(f"  Error getting project info: {e}")

    print()

print("=== DEBUG COMPLETE ===")
