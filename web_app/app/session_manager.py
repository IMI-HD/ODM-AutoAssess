"""
Session Management Utility
Handles efficient session data storage to avoid cookie size limits
"""

import os
import json
import logging
import tempfile
from flask import session
from typing import Any, Optional


class SessionManager:
    """Manages session data efficiently by storing minimal data in cookies and rest in files"""

    @staticmethod
    def get_session_file_path(session_id: str, key: str) -> str:
        """Generate file path for session data - use project folder if available, otherwise temp dir"""
        # Check if we have a session_data_folder (preferred for project-specific storage)
        session_data_folder = session.get("session_data_folder")
        if session_data_folder and os.path.exists(session_data_folder):
            return os.path.join(session_data_folder, f"{key}.json")

        # Fallback to temp directory (for guest users or when no project is set)
        temp_dir = tempfile.gettempdir()
        session_dir = os.path.join(temp_dir, "odm_sessions", session_id)
        os.makedirs(session_dir, exist_ok=True)
        return os.path.join(session_dir, f"{key}.json")

    @staticmethod
    def set_session_data(key: str, value: Any):
        """Store data in session - use files for large data, session for small data"""
        # Ensure session is marked as permanent
        session.permanent = True

        session_id = session.get("session_id")
        if not session_id:
            import uuid

            session_id = str(uuid.uuid4())
            session["session_id"] = session_id

        # Store small essential data directly in session
        if key in [
            "user_id",
            "username",
            "session_id",
            "is_authenticated",
            "user_folder",
            "project_folder",
            "log_folder",
            "allure_results_folder",
            "new_test_cases_folder",
            "session_data_folder",
        ]:
            session[key] = value
        else:
            # Store larger data in files
            file_path = SessionManager.get_session_file_path(session_id, key)
            try:
                with open(file_path, "w", encoding="utf-8") as f:
                    json.dump(value, f, ensure_ascii=False, indent=2)
                # Store only a reference in session
                session[f"{key}_ref"] = file_path
            except Exception as e:
                logging.warning(f"Could not store session data for {key}: {e}")
                # Fallback to session storage for small data
                if isinstance(value, str) and len(str(value)) < 1000:
                    session[key] = value

    @staticmethod
    def get_session_data(key: str, default: Any = None) -> Any:
        """Retrieve data from session or file storage"""
        # Check if it's stored directly in session
        if key in session:
            return session[key]

        # Check if there's a file reference
        ref_key = f"{key}_ref"
        if ref_key in session:
            file_path = session[ref_key]
            if os.path.exists(file_path):
                try:
                    with open(file_path, "r", encoding="utf-8") as f:
                        return json.load(f)
                except Exception as e:
                    logging.warning(f"Could not load session data for {key}: {e}")

        return default

    @staticmethod
    def remove_session_data(key: str):
        """Remove data from session and file storage"""
        # Remove from session
        session.pop(key, None)

        # Remove file reference and file
        ref_key = f"{key}_ref"
        if ref_key in session:
            file_path = session.pop(ref_key)
            if os.path.exists(file_path):
                try:
                    os.remove(file_path)
                except Exception as e:
                    logging.warning(f"Could not remove session file for {key}: {e}")

    @staticmethod
    def restore_guest_session_data(user_folder: str):
        """Restore session data references from guest user or project folder"""
        # First try project folder sessiondata (new structure)
        project_folder = session.get("project_folder")
        if project_folder:
            session_data_dir = os.path.join(project_folder, "sessiondata")
            if os.path.exists(session_data_dir):
                # Look for session data files and restore references
                for filename in os.listdir(session_data_dir):
                    if filename.endswith(".json"):
                        key = filename[:-5]  # Remove .json extension
                        file_path = os.path.join(session_data_dir, filename)
                        # Set the reference in session
                        session[f"{key}_ref"] = file_path
                        # print(
                        #     f"DEBUG: Restored session data reference for {key}: {file_path}"
                        # )
                return

        # Fallback to user folder session_data (old structure)
        session_data_dir = os.path.join(user_folder, "session_data")
        if os.path.exists(session_data_dir):
            # Look for session data files and restore references
            for filename in os.listdir(session_data_dir):
                if filename.endswith(".json"):
                    key = filename[:-5]  # Remove .json extension
                    file_path = os.path.join(session_data_dir, filename)
                    # Set the reference in session
                    session[f"{key}_ref"] = file_path
                    # print(
                    #     f"DEBUG: Restored session data reference for {key}: {file_path}"
                    # )

    @staticmethod
    def clear_session_data():
        """Clear all session data including files"""
        session_id = session.get("session_id")
        if session_id:
            # Remove session files
            temp_dir = tempfile.gettempdir()
            session_dir = os.path.join(temp_dir, "odm_sessions", session_id)
            if os.path.exists(session_dir):
                try:
                    import shutil

                    shutil.rmtree(session_dir)
                except Exception as e:
                    logging.warning(f"Could not clear session directory: {e}")

        # Clear session
        session.clear()

    @staticmethod
    def cleanup_old_sessions(max_age_hours: int = 24):
        """Clean up old session files"""
        import time

        temp_dir = tempfile.gettempdir()
        sessions_dir = os.path.join(temp_dir, "odm_sessions")

        if not os.path.exists(sessions_dir):
            return

        current_time = time.time()
        max_age_seconds = max_age_hours * 3600

        try:
            for session_id in os.listdir(sessions_dir):
                session_path = os.path.join(sessions_dir, session_id)
                if os.path.isdir(session_path):
                    # Check if directory is old
                    dir_age = current_time - os.path.getctime(session_path)
                    if dir_age > max_age_seconds:
                        import shutil

                        shutil.rmtree(session_path)
                        logging.info(f"Cleaned up old session: {session_id}")
        except Exception as e:
            logging.error(f"Error during session cleanup: {e}")
