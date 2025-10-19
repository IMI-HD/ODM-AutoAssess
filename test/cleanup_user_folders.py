#!/usr/bin/env python3
"""
Script to manually clean up user folders in the file system.
Run this if you need to reset user folders after deleting projects.
"""

import os
import shutil
import sys


def cleanup_user_folders(data_dir, user_ids=None):
    """Clean up user folders from the file system.

    Args:
        data_dir: Path to the data directory
        user_ids: List of user IDs to clean up, or None for all user folders
    """
    if not os.path.exists(data_dir):
        print(f"Data directory not found: {data_dir}")
        return

    cleaned_count = 0

    if user_ids:
        # Clean specific user folders
        for user_id in user_ids:
            user_folder = os.path.join(data_dir, f"user_{user_id}")
            if os.path.exists(user_folder):
                print(f"Deleting user folder: {user_folder}")
                shutil.rmtree(user_folder)
                cleaned_count += 1
            else:
                print(f"User folder not found: {user_folder}")
    else:
        # Clean all user folders
        for item in os.listdir(data_dir):
            if item.startswith("user_") and os.path.isdir(os.path.join(data_dir, item)):
                user_folder = os.path.join(data_dir, item)
                print(f"Deleting user folder: {user_folder}")
                shutil.rmtree(user_folder)
                cleaned_count += 1

    print(f"Cleaned up {cleaned_count} user folders")


if __name__ == "__main__":
    # Get the data directory (assuming script is run from project root)
    script_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(script_dir, "data")

    if len(sys.argv) > 1:
        # Clean specific user IDs
        user_ids = [int(uid) for uid in sys.argv[1:]]
        cleanup_user_folders(data_dir, user_ids)
    else:
        # Ask for confirmation before cleaning all
        response = input(
            "This will delete ALL user folders in the data directory. Continue? (yes/no): "
        )
        if response.lower() == "yes":
            cleanup_user_folders(data_dir)
        else:
            print("Operation cancelled")
