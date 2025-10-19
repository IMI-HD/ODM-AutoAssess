"""
Cleanup utilities for the application
"""

import os
import shutil
import time
import sqlite3
import glob
from app.models import db_manager


def cleanup_orphaned_user_folders():
    """Clean up orphaned user folders and ensure user folders exist for active users."""
    try:
        data_dir = os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data"
        )

        # Get all users from database
        db_path = os.path.join(os.path.dirname(__file__), "app_database.db")
        with sqlite3.connect(db_path) as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT id, username FROM users WHERE is_active = 1")
            all_users = cursor.fetchall()

        # Get all existing user folders
        user_folders = glob.glob(os.path.join(data_dir, "user_*"))
        existing_user_ids = set()

        for user_folder in user_folders:
            folder_name = os.path.basename(user_folder)
            if folder_name.startswith("user_"):
                try:
                    user_id = int(folder_name.split("_")[1])
                    existing_user_ids.add(user_id)
                except (ValueError, IndexError):
                    pass

        # Check each user
        for user_row in all_users:
            user_id = user_row[0]
            user_folder = os.path.join(data_dir, f"user_{user_id}")

            # Get projects for this user
            with sqlite3.connect(db_path) as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT id FROM projects WHERE user_id = ?", (user_id,))
                user_projects = cursor.fetchall()

            if user_projects:
                # User has projects - ensure folder exists and clean up orphaned project folders
                os.makedirs(user_folder, exist_ok=True)

                # Get existing project folders
                existing_project_folders = set()
                if os.path.exists(user_folder):
                    for item in os.listdir(user_folder):
                        item_path = os.path.join(user_folder, item)
                        if os.path.isdir(item_path) and item.startswith("project_"):
                            try:
                                project_id = int(item.split("_")[1])
                                existing_project_folders.add(project_id)
                            except (ValueError, IndexError):
                                pass

                # Clean up orphaned project folders
                for project_id in existing_project_folders:
                    if not any(p[0] == project_id for p in user_projects):
                        item_path = os.path.join(user_folder, f"project_{project_id}")
                        if os.path.exists(item_path):
                            shutil.rmtree(item_path)
                            print(
                                f"Cleaning up orphaned project folder: {item_path} (project {project_id} not in database)"
                            )

                # Also run the database manager's cleanup for this user
                try:
                    db_manager.cleanup_orphan_project_folders(user_id)
                except Exception as e:
                    print(f"Error running database cleanup for user {user_id}: {e}")
            else:
                # User has no projects - clean up folder if it exists
                if os.path.exists(user_folder):
                    shutil.rmtree(user_folder)
                    print(
                        f"Cleaning up orphaned user folder: {user_folder} (user {user_id} has no projects)"
                    )
    except Exception as e:
        print(f"Error during folder management: {e}")


def is_folder_effectively_empty(folder_path):
    """Check if a folder is effectively empty (only contains empty subfolders, logs, or small session files)."""
    try:
        for root, dirs, files in os.walk(folder_path):
            for file in files:
                # Ignore log files entirely, allow small session metadata files
                if "log" not in file.lower():
                    file_path = os.path.join(root, file)
                    try:
                        if os.path.getsize(file_path) > 200:  # Small JSON files are ok
                            return False
                    except OSError:
                        pass
        return True  # Only empty folders, logs, or small non-log files
    except Exception:
        return False


def cleanup_old_guest_folders(days_old=3):
    """Clean up guest folders that haven't been modified in the last X days, or are effectively empty."""
    try:
        data_dir = os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data"
        )
        current_time = time.time()
        max_age_seconds = days_old * 24 * 3600

        cleaned_count = 0
        if os.path.exists(data_dir):
            for item in os.listdir(data_dir):
                if item.startswith("guest_") and os.path.isdir(
                    os.path.join(data_dir, item)
                ):
                    guest_folder = os.path.join(data_dir, item)
                    # Check if folder is effectively empty
                    is_empty = is_folder_effectively_empty(guest_folder)

                    # Check modification time
                    mod_time = os.path.getmtime(guest_folder)
                    age_seconds = current_time - mod_time

                    if is_empty or age_seconds > max_age_seconds:
                        reason = (
                            "effectively empty"
                            if is_empty
                            else f"last modified {time.ctime(mod_time)}"
                        )
                        print(f"Cleaning up guest folder: {guest_folder} ({reason})")
                        shutil.rmtree(guest_folder)
                        cleaned_count += 1

        if cleaned_count > 0:
            print(f"Cleaned up {cleaned_count} guest folders")
    except Exception as e:
        print(f"Error during guest folder cleanup: {e}")


def weekly_cleanup():
    """Run weekly cleanup tasks."""
    print("Running weekly cleanup...")
    cleanup_orphaned_user_folders()
    cleanup_old_guest_folders(days_old=3)
    print("Weekly cleanup completed.")
