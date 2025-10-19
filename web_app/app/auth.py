"""
Authentication utilities for user management.
"""

from functools import wraps
from flask import session, request, jsonify, redirect, url_for
from .models import db_manager
import logging


def login_required(f):
    """Decorator to require user login for protected routes."""

    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Check if user is logged in via session
        user_data = get_current_user()
        if not user_data:
            if request.is_json:
                return jsonify(
                    {"error": "Authentication required", "redirect": "/login"}
                ), 401
            return redirect(url_for("main.index"))

        # Make user data available to the route
        request.current_user = user_data
        return f(*args, **kwargs)

    return decorated_function


def get_current_user():
    """Get the current user from session or database."""
    try:
        logging.info(f"🔍 Checking current user. Session keys: {list(session.keys())}")

        # First check if user is in Flask session
        if "user_id" in session and "username" in session:
            logging.info(
                f"📋 Found user in session: {session['username']} (ID: {session['user_id']})"
            )

            # Validate session token if available
            session_token = session.get("session_token")
            if session_token:
                logging.info(f"🔑 Validating session token: {session_token[:10]}...")
                user_data = db_manager.validate_session(session_token)
                if user_data:
                    logging.info(
                        f"✅ Session token valid for user: {user_data['username']}"
                    )
                    return user_data
                else:
                    logging.warning(
                        "❌ Session token invalid/expired, clearing session"
                    )
                    # Session expired, clear it
                    clear_user_session()
                    return None

            # Fallback to session data (for backward compatibility)
            logging.info("⚠️ No session token, using fallback session data")
            return {
                "id": session["user_id"],
                "username": session["username"],
                "email": session.get("email"),
            }

        logging.info("❌ No user found in session")
        return None

    except Exception as e:
        logging.error(f"❌ Error getting current user: {e}")
        return None


def set_user_session(user_data, remember_me=False):
    """Set user session data."""
    try:
        session["user_id"] = user_data["id"]
        session["username"] = user_data["username"]
        session["email"] = user_data.get("email")

        # Create database session for cross-device persistence
        device_info = request.headers.get("User-Agent", "Unknown")
        expires_hours = (
            24 * 30 if remember_me else 24
        )  # 30 days if remember me, else 24 hours

        session_token = db_manager.create_user_session(
            user_data["id"], device_info, expires_hours
        )
        session["session_token"] = session_token

        # Set session to permanent if remember me is checked
        session.permanent = remember_me

        logging.info(f"User session set for: {user_data['username']}")

    except Exception as e:
        logging.error(f"Error setting user session: {e}")
        raise


def clear_user_session():
    """Clear user session data."""
    try:
        # Logout from database session
        session_token = session.get("session_token")
        if session_token:
            db_manager.logout_user(session_token)

        # Clear Flask session completely to ensure proper logout
        session.clear()

        logging.info("User session cleared successfully")

    except Exception as e:
        logging.error(f"Error clearing user session: {e}")


def get_user_folder_for_db(user_id, base_folder):
    """Get user folder based on database user ID instead of session UUID.
    DEPRECATED: Use get_project_folder_for_db for new implementations.
    """
    import os

    user_folder = os.path.join(base_folder, f"user_{user_id}")
    os.makedirs(user_folder, exist_ok=True)

    log_folder = os.path.join(user_folder, "logs")
    allure_results_folder = os.path.join(user_folder, "allure-results")
    new_methods_conditions_folder = os.path.join(user_folder, "NewMethods&Conditions")

    os.makedirs(log_folder, exist_ok=True)
    os.makedirs(allure_results_folder, exist_ok=True)
    os.makedirs(new_methods_conditions_folder, exist_ok=True)

    return (
        user_folder,
        log_folder,
        allure_results_folder,
        new_methods_conditions_folder,
        user_id,
    )


def get_project_folder_for_db(user_id, project_id, base_folder, project_name=None):
    """Get project-specific folder structure for authenticated users with multiple projects.

    User folder structure:
    data/user_{user_id}/
    └── project_{project_id}_{project_name}/
        ├── logs/ (common)
        ├── allure_results/ (common)
        ├── NewMethods&Conditions/ (common)
        └── sessiondata/ (common)
    """
    import os

    # Get project name if not provided
    if project_name is None:
        try:
            projects = db_manager.get_user_projects(user_id)
            project = next(
                (p for p in projects if str(p["id"]) == str(project_id)), None
            )
            project_name = (
                project["project_name"] if project else f"project_{project_id}"
            )
        except Exception:
            project_name = f"project_{project_id}"

    # Sanitize project name for folder creation
    safe_project_name = "".join(
        c for c in project_name if c.isalnum() or c in (" ", "-", "_")
    ).rstrip()
    safe_project_name = safe_project_name.replace(" ", "_")

    # User folder path
    user_folder = os.path.join(base_folder, f"user_{user_id}")

    # Use project_{project_id}_{safe_project_name} as folder name
    desired_project_folder = os.path.join(
        user_folder, f"project_{project_id}_{safe_project_name}"
    )

    # Check if the desired folder exists
    if os.path.exists(desired_project_folder):
        project_folder = desired_project_folder

        # Clean up any old empty folders with the same project_id but different names
        import glob

        project_pattern = os.path.join(user_folder, f"project_{project_id}_*")
        existing_folders = glob.glob(project_pattern)

        for old_folder in existing_folders:
            if old_folder != desired_project_folder and os.path.isdir(old_folder):
                # Check if the folder is empty (no data files, only empty subfolders)
                try:
                    has_data = False
                    for root, dirs, files in os.walk(old_folder):
                        for file in files:
                            if not (
                                file.startswith(".")
                                or file.endswith(".log")
                                or "temp" in file.lower()
                            ):
                                has_data = True
                                break
                        if has_data:
                            break

                    if not has_data:
                        # Remove empty old folder
                        import shutil

                        shutil.rmtree(old_folder)
                        logging.info(f"Removed empty old project folder: {old_folder}")
                except Exception as e:
                    logging.warning(
                        f"Could not check/remove old folder {old_folder}: {e}"
                    )

    else:
        # Check for existing folders with this project_id (any naming scheme)
        import glob

        project_pattern = os.path.join(user_folder, f"project_{project_id}*")
        existing_folders = glob.glob(project_pattern)

        if existing_folders:
            # Use the first existing folder
            old_folder = existing_folders[0]
            if old_folder != desired_project_folder:
                # Rename the existing folder to match the desired naming scheme
                try:
                    import shutil

                    shutil.move(old_folder, desired_project_folder)
                    logging.info(
                        f"Renamed project folder from {old_folder} to {desired_project_folder}"
                    )
                    project_folder = desired_project_folder
                except Exception as e:
                    logging.warning(
                        f"Could not rename folder {old_folder} to {desired_project_folder}: {e}"
                    )
                    # Fall back to using the old folder
                    project_folder = old_folder
            else:
                project_folder = desired_project_folder
        else:
            # Create new folder with desired naming scheme
            os.makedirs(desired_project_folder, exist_ok=True)
            project_folder = desired_project_folder

    # Check if common folders exist, create them if this is the first time
    log_folder = os.path.join(project_folder, "logs")
    allure_results_folder = os.path.join(project_folder, "allure_results")
    new_methods_conditions_folder = os.path.join(
        project_folder, "NewMethods&Conditions"
    )
    session_data_folder = os.path.join(project_folder, "sessiondata")

    # Create common folders if they don't exist
    if not os.path.exists(log_folder):
        db_manager.setup_user_common_folders(user_id, project_id, project_name)

    return (
        project_folder,  # project-specific folder
        log_folder,  # project-level common folders
        allure_results_folder,
        new_methods_conditions_folder,
        session_data_folder,
        user_id,
        project_id,
    )


def cleanup_old_project_folders(base_folder):
    """Clean up old empty project folders that use the old naming scheme.

    This function can be called to clean up folders created before the project name
    was included in folder names.
    """
    import os
    import shutil
    import logging

    try:
        # Find all user folders
        if not os.path.exists(base_folder):
            return

        for item in os.listdir(base_folder):
            user_folder = os.path.join(base_folder, item)
            if not os.path.isdir(user_folder) or not item.startswith("user_"):
                continue

            # Find all project folders in this user folder
            for project_item in os.listdir(user_folder):
                project_folder = os.path.join(user_folder, project_item)
                if not os.path.isdir(project_folder) or not project_item.startswith(
                    "project_"
                ):
                    continue

                # Check if this is an old-style folder (just project_{id} without name)
                if (
                    "_" not in project_item[8:]
                ):  # Check if there's no underscore after "project_"
                    # This is an old-style folder, check if it's empty
                    try:
                        has_data = False
                        for root, dirs, files in os.walk(project_folder):
                            for file in files:
                                if not (
                                    file.startswith(".")
                                    or file.endswith(".log")
                                    or "temp" in file.lower()
                                ):
                                    has_data = True
                                    break
                            if has_data:
                                break

                        if not has_data:
                            # Remove empty old folder
                            shutil.rmtree(project_folder)
                            logging.info(
                                f"Cleaned up empty old project folder: {project_folder}"
                            )
                    except Exception as e:
                        logging.warning(
                            f"Could not check/remove old folder {project_folder}: {e}"
                        )

    except Exception as e:
        logging.error(f"Error during cleanup of old project folders: {e}")
