"""
Database models for user management and data storage.
"""

import sqlite3
import hashlib
import os
import uuid
import json
import shutil
from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List
import logging


class DatabaseManager:
    """Manages all database operations for the application."""

    def __init__(self, db_path: str = None):
        if db_path is None:
            # Default database path in the web_app directory
            db_path = os.path.join(os.path.dirname(__file__), "..", "app_database.db")
        self.db_path = os.path.abspath(db_path)
        self.init_database()

    def init_database(self):
        """Initialize the database with required tables."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()

                # Users table
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS users (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        username TEXT UNIQUE NOT NULL,
                        email TEXT UNIQUE,
                        password_hash TEXT NOT NULL,
                        security_question TEXT NOT NULL,
                        security_answer_hash TEXT NOT NULL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        last_login TIMESTAMP,
                        is_active BOOLEAN DEFAULT 1
                    )
                """)

                # User sessions table
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS user_sessions (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id INTEGER NOT NULL,
                        session_token TEXT UNIQUE NOT NULL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        expires_at TIMESTAMP NOT NULL,
                        is_active BOOLEAN DEFAULT 1,
                        device_info TEXT,
                        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
                    )
                """)

                # User projects table - simplified to only store metadata
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS user_projects (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id INTEGER NOT NULL,
                        project_name TEXT NOT NULL,
                        odm_filename TEXT,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        is_active BOOLEAN DEFAULT 1,
                        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
                    )
                """)

                conn.commit()
                logging.info("Database initialized successfully")

        except Exception as e:
            logging.error(f"Error initializing database: {e}")
            raise

    @staticmethod
    def hash_password(password: str) -> str:
        """Hash a password using SHA-256."""
        return hashlib.sha256(password.encode()).hexdigest()

    @staticmethod
    def verify_password(password: str, hashed: str) -> bool:
        """Verify a password against its hash."""
        return hashlib.sha256(password.encode()).hexdigest() == hashed

    def create_user(
        self,
        username: str,
        password: str,
        email: str = None,
        security_question: str = None,
        security_answer: str = None,
    ) -> Optional[int]:
        """Create a new user account."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()

                # Check if username already exists
                cursor.execute("SELECT id FROM users WHERE username = ?", (username,))
                if cursor.fetchone():
                    raise ValueError("Username already exists")

                # Check if email already exists (if provided)
                if email:
                    cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
                    if cursor.fetchone():
                        raise ValueError("Email already exists")

                password_hash = self.hash_password(password)
                security_answer_hash = (
                    self.hash_password(security_answer) if security_answer else None
                )

                cursor.execute(
                    """
                    INSERT INTO users (username, email, password_hash, security_question, security_answer_hash)
                    VALUES (?, ?, ?, ?, ?)
                """,
                    (
                        username,
                        email,
                        password_hash,
                        security_question,
                        security_answer_hash,
                    ),
                )

                user_id = cursor.lastrowid
                conn.commit()

                # Create user folder
                self.create_user_folder(user_id)

                logging.info(f"User created successfully: {username}")
                return user_id

        except Exception as e:
            logging.error(f"Error creating user: {e}")
            raise

    def authenticate_user(
        self, username: str, password: str
    ) -> Optional[Dict[str, Any]]:
        """Authenticate a user and return user data."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """
                    SELECT id, username, email, password_hash, is_active
                    FROM users WHERE username = ? AND is_active = 1
                """,
                    (username,),
                )

                user = cursor.fetchone()
                if not user:
                    return None

                user_id, username, email, password_hash, is_active = user

                if self.verify_password(password, password_hash):
                    # Update last login
                    cursor.execute(
                        """
                        UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?
                    """,
                        (user_id,),
                    )
                    conn.commit()

                    return {
                        "id": user_id,
                        "username": username,
                        "email": email,
                        "is_active": is_active,
                    }

                return None

        except Exception as e:
            logging.error(f"Error authenticating user: {e}")
            return None

    def create_user_session(
        self, user_id: int, device_info: str = None, expires_hours: int = 24
    ) -> str:
        """Create a new user session and return session token."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()

                session_token = str(uuid.uuid4())
                expires_at = datetime.now() + timedelta(hours=expires_hours)

                cursor.execute(
                    """
                    INSERT INTO user_sessions (user_id, session_token, expires_at, device_info)
                    VALUES (?, ?, ?, ?)
                """,
                    (user_id, session_token, expires_at, device_info),
                )

                conn.commit()
                return session_token

        except Exception as e:
            logging.error(f"Error creating user session: {e}")
            raise

    def validate_session(self, session_token: str) -> Optional[Dict[str, Any]]:
        """Validate a session token and return user data."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """
                    SELECT u.id, u.username, u.email, s.expires_at
                    FROM users u
                    JOIN user_sessions s ON u.id = s.user_id
                    WHERE s.session_token = ? AND s.is_active = 1 AND u.is_active = 1
                """,
                    (session_token,),
                )

                result = cursor.fetchone()
                if not result:
                    return None

                user_id, username, email, expires_at = result
                expires_at = datetime.fromisoformat(expires_at)

                if expires_at <= datetime.now():
                    # Session expired, deactivate it
                    cursor.execute(
                        """
                        UPDATE user_sessions SET is_active = 0 WHERE session_token = ?
                    """,
                        (session_token,),
                    )
                    conn.commit()
                    return None

                return {
                    "id": user_id,
                    "username": username,
                    "email": email,
                    "session_token": session_token,
                }

        except Exception as e:
            logging.error(f"Error validating session: {e}")
            return None

    def logout_user(self, session_token: str) -> bool:
        """Logout a user by deactivating their session."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """
                    UPDATE user_sessions SET is_active = 0 WHERE session_token = ?
                """,
                    (session_token,),
                )
                conn.commit()
                return cursor.rowcount > 0

        except Exception as e:
            logging.error(f"Error logging out user: {e}")
            return False

    def reset_password_with_security_question(
        self, username: str, security_answer: str, new_password: str
    ) -> bool:
        """Reset password using security question."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()

                cursor.execute(
                    """
                    SELECT security_answer_hash FROM users WHERE username = ? AND is_active = 1
                """,
                    (username,),
                )

                result = cursor.fetchone()
                if not result:
                    return False

                security_answer_hash = result[0]

                if self.verify_password(security_answer, security_answer_hash):
                    new_password_hash = self.hash_password(new_password)
                    cursor.execute(
                        """
                        UPDATE users SET password_hash = ? WHERE username = ?
                    """,
                        (new_password_hash, username),
                    )
                    conn.commit()
                    return True

                return False

        except Exception as e:
            logging.error(f"Error resetting password: {e}")
            return False

    def get_security_question(self, username: str) -> Optional[str]:
        """Get the security question for a user."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """
                    SELECT security_question FROM users WHERE username = ? AND is_active = 1
                """,
                    (username,),
                )

                result = cursor.fetchone()
                return result[0] if result else None

        except Exception as e:
            logging.error(f"Error getting security question: {e}")
            return None

    # Project management methods
    def create_project(
        self, user_id: int, project_name: str, odm_filename: str = None
    ) -> int:
        """Create a new project for a user."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()

                # Check if project name already exists for this user
                cursor.execute(
                    """
                    SELECT id FROM user_projects 
                    WHERE user_id = ? AND project_name = ? AND is_active = 1
                """,
                    (user_id, project_name),
                )

                if cursor.fetchone():
                    raise ValueError(f"Project name '{project_name}' already exists")

                cursor.execute(
                    """
                    INSERT INTO user_projects (user_id, project_name, odm_filename)
                    VALUES (?, ?, ?)
                """,
                    (user_id, project_name, odm_filename),
                )

                project_id = cursor.lastrowid
                conn.commit()
                return project_id

        except Exception as e:
            logging.error(f"Error creating project: {e}")
            raise

    def get_user_projects(self, user_id: int) -> List[Dict[str, Any]]:
        """Get all projects for a user."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """
                    SELECT id, project_name, odm_filename, created_at, updated_at
                    FROM user_projects
                    WHERE user_id = ? AND is_active = 1
                    ORDER BY created_at DESC
                """,
                    (user_id,),
                )

                projects = []
                for row in cursor.fetchall():
                    project = {
                        "id": row[0],
                        "project_name": row[1],
                        "odm_filename": row[2],
                        "created_at": row[3],
                        "updated_at": row[4],
                        "user_id": user_id,  # Add user_id for folder path construction
                    }
                    projects.append(project)

                return projects

        except Exception as e:
            logging.error(f"Error getting user projects: {e}")
            return []

    def get_user_project_by_id(self, project_id: int) -> Optional[Dict[str, Any]]:
        """Get a specific project by ID."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """
                    SELECT id, user_id, project_name, odm_filename, created_at, updated_at
                    FROM user_projects
                    WHERE id = ? AND is_active = 1
                """,
                    (project_id,),
                )

                row = cursor.fetchone()
                if row:
                    return {
                        "id": row[0],
                        "user_id": row[1],
                        "project_name": row[2],
                        "odm_filename": row[3],
                        "created_at": row[4],
                        "updated_at": row[5],
                    }

                return None

        except Exception as e:
            logging.error(f"Error getting user project by ID: {e}")
            return None

    def update_project_name(self, project_id: int, new_name: str) -> bool:
        """Update the name of a project."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()

                # Check if another project with the same name exists for this user
                cursor.execute(
                    """
                    SELECT id FROM user_projects 
                    WHERE user_id = (SELECT user_id FROM user_projects WHERE id = ?) 
                    AND project_name = ? AND id != ? AND is_active = 1
                    """,
                    (project_id, new_name, project_id),
                )

                if cursor.fetchone():
                    raise ValueError(f"Project name '{new_name}' already exists")

                # Update the project name
                cursor.execute(
                    """
                    UPDATE user_projects SET project_name = ?, updated_at = CURRENT_TIMESTAMP 
                    WHERE id = ? AND is_active = 1
                    """,
                    (new_name, project_id),
                )

                if cursor.rowcount == 0:
                    raise ValueError(f"Project {project_id} not found")

                conn.commit()
                return True

        except Exception as e:
            logging.error(f"Error updating project name: {e}")
            raise

    def save_project_session_data(self, project_id: int, session_data: Dict[str, Any]):
        """Save session data as JSON files in the project folder."""
        try:
            # Get project information to determine folder path
            project_info = self.get_user_project_by_id(project_id)
            if not project_info:
                raise ValueError(f"Project {project_id} not found")

            # Determine project folder path
            from app.auth import get_project_folder_for_db

            user_id = project_info["user_id"]
            project_name = project_info["project_name"]
            base_folder = os.path.join(os.path.dirname(__file__), "..", "..", "data")

            project_folder, _, _, _, _, _, _ = get_project_folder_for_db(
                user_id, project_id, base_folder, project_name
            )

            # Ensure project folder exists
            os.makedirs(project_folder, exist_ok=True)

            # Save JSON data to files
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
                "svg_path",
            ]

            for field in json_fields:
                if field in session_data and session_data[field] is not None:
                    file_path = os.path.join(project_folder, f"{field}.json")
                    try:
                        with open(file_path, "w", encoding="utf-8") as f:
                            json.dump(
                                session_data[field], f, indent=2, ensure_ascii=False
                            )
                        logging.info(f"Saved {field} to {file_path}")
                    except Exception as e:
                        logging.warning(f"Could not save {field} to {file_path}: {e}")

            # Save HTML content to files
            html_mappings = {
                "metadata_html": "metadata.html",
                "testCases_html": "test_cases.html",
                "table_item_defs_html": "table_item_defs.html",
                "table_method_defs_html": "table_method_defs.html",
                "table_condition_defs_html": "table_condition_defs.html",
            }

            for session_key, filename in html_mappings.items():
                if session_key in session_data and session_data[session_key]:
                    file_path = os.path.join(project_folder, filename)
                    try:
                        with open(file_path, "w", encoding="utf-8") as f:
                            f.write(session_data[session_key])
                        logging.info(f"Saved {filename} to {file_path}")
                    except Exception as e:
                        logging.warning(
                            f"Could not save {filename} to {file_path}: {e}"
                        )

            # Update the project's updated_at timestamp
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "UPDATE user_projects SET updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                    (project_id,),
                )
                conn.commit()

        except Exception as e:
            logging.error(f"Error saving project session data: {e}")
            raise

    def get_project_session_data(self, project_id: int) -> Dict[str, Any]:
        """Retrieve session data from JSON files in the project folder."""
        try:
            # Get project information to determine folder path
            project_info = self.get_user_project_by_id(project_id)
            if not project_info:
                raise ValueError(f"Project {project_id} not found")

            # Determine project folder path
            from app.auth import get_project_folder_for_db

            user_id = project_info["user_id"]
            project_name = project_info["project_name"]
            base_folder = os.path.join(os.path.dirname(__file__), "..", "..", "data")

            project_folder, _, _, _, _, _, _ = get_project_folder_for_db(
                user_id, project_id, base_folder, project_name
            )

            # Debug: Print project folder path
            # logging.info(
            #     f"DEBUG: Project folder path for project {project_id}: {project_folder}"
            # )

            session_data = {}

            # Load JSON data from files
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

            for field in json_fields:
                file_path = os.path.join(project_folder, f"{field}.json")
                # Debug: Print each metadata JSON file path
                # logging.info(
                #     f"DEBUG: Checking metadata JSON file: {file_path} (exists: {os.path.exists(file_path)})"
                # )
                if os.path.exists(file_path):
                    try:
                        with open(file_path, "r", encoding="utf-8") as f:
                            session_data[field] = json.load(f)
                        logging.info(f"Loaded {field} from {file_path}")
                    except Exception as e:
                        logging.warning(f"Could not load {field} from {file_path}: {e}")
                        session_data[field] = None
                else:
                    session_data[field] = None

            # Load HTML content from files
            html_mappings = {
                "metadata_html": "metadata.html",
                "testCases_html": "test_cases.html",
                "table_item_defs_html": "table_item_defs.html",
                "table_method_defs_html": "table_method_defs.html",
                "table_condition_defs_html": "table_condition_defs.html",
            }

            for session_key, filename in html_mappings.items():
                file_path = os.path.join(project_folder, filename)
                # Debug: Print each HTML file path
                # logging.info(
                #     f"DEBUG: Checking HTML file: {file_path} (exists: {os.path.exists(file_path)})"
                # )
                if os.path.exists(file_path):
                    try:
                        with open(file_path, "r", encoding="utf-8") as f:
                            session_data[session_key] = f.read()
                        logging.info(f"Loaded {filename} to {file_path}")
                    except Exception as e:
                        logging.warning(
                            f"Could not load {filename} from {file_path}: {e}"
                        )
                        session_data[session_key] = None
                else:
                    session_data[session_key] = None

            return session_data

        except Exception as e:
            logging.error(f"Error retrieving project session data: {e}")
            raise

    def get_project_data(self, project_id: int, data_key: str = None) -> Any:
        """Retrieve project data from files. If data_key is None, returns all session data.
        If data_key is provided, returns specific data for that key."""
        try:
            # Get project information to determine folder path
            project_info = self.get_user_project_by_id(project_id)
            if not project_info:
                raise ValueError(f"Project {project_id} not found")

            # Determine project folder path
            from app.auth import get_project_folder_for_db

            user_id = project_info["user_id"]
            project_name = project_info["project_name"]
            base_folder = os.path.join(os.path.dirname(__file__), "..", "..", "data")

            project_folder, _, _, _, _, _, _ = get_project_folder_for_db(
                user_id, project_id, base_folder, project_name
            )

            # If no data_key specified, return all session data
            if data_key is None:
                return self.get_project_session_data(project_id)

            # Handle specific data keys
            if data_key == "svg_content":
                # Load SVG content
                svg_file = os.path.join(project_folder, "test_output.svg")
                if os.path.exists(svg_file):
                    with open(svg_file, "r", encoding="utf-8") as f:
                        return f.read()
                return None

            # Handle JSON data keys
            json_file_map = {
                "item_defs": "item_defs.json",
                "code_lists": "code_lists.json",
                "method_defs": "method_defs.json",
                "condition_defs": "condition_defs.json",
                "odm_info": "odm_info.json",
                "study_events": "study_events.json",
                "forms": "forms.json",
                "item_group_defs": "item_group_defs.json",
                "measurement_units": "measurement_units.json",
                "stats": "stats.json",
                "complete_metadata": "complete_metadata.json",
                "test_cases_json": "test_cases.json",
                "svg_path": "svg_path.json",
            }

            if data_key in json_file_map:
                json_file = os.path.join(project_folder, json_file_map[data_key])
                if os.path.exists(json_file):
                    with open(json_file, "r", encoding="utf-8") as f:
                        return json.load(f)
                return None

            # Handle HTML data keys
            html_file_map = {
                "metadata_html": "metadata.html",
                "testCases_html": "test_cases.html",
                "table_item_defs_html": "table_item_defs.html",
                "table_method_defs_html": "table_method_defs.html",
                "table_condition_defs_html": "table_condition_defs.html",
            }

            if data_key in html_file_map:
                html_file = os.path.join(project_folder, html_file_map[data_key])
                if os.path.exists(html_file):
                    with open(html_file, "r", encoding="utf-8") as f:
                        return f.read()
                return None

            # Data key not found
            return None

        except Exception as e:
            logging.error(f"Error retrieving project data for key '{data_key}': {e}")
            return None

    def clear_all_user_data(self, user_id: int) -> bool:
        """Clear all data for a user (projects and associated files)."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()

                # Get all project IDs for this user (for logging)
                cursor.execute(
                    "SELECT COUNT(*) FROM user_projects WHERE user_id = ?",
                    (user_id,),
                )
                project_count = cursor.fetchone()[0]

                # Delete all user projects
                cursor.execute(
                    "DELETE FROM user_projects WHERE user_id = ?", (user_id,)
                )

                # Don't delete user sessions to keep the user logged in
                # cursor.execute(
                #     "DELETE FROM user_sessions WHERE user_id = ?", (user_id,)
                # )

                conn.commit()

                logging.info(f"Deleted {project_count} projects for user {user_id}")

                # Delete all project folders from file system
                user_folder = os.path.join(
                    os.path.dirname(__file__), "..", "..", "data", f"user_{user_id}"
                )
                if os.path.exists(user_folder):
                    for item in os.listdir(user_folder):
                        item_path = os.path.join(user_folder, item)
                        if item.startswith("project_") and os.path.isdir(item_path):
                            try:
                                shutil.rmtree(item_path)
                                logging.info(f"Deleted project folder: {item_path}")
                            except Exception as e:
                                logging.error(
                                    f"Error deleting project folder {item_path}: {e}"
                                )
                    logging.info(f"All project folders deleted for user {user_id}")
                else:
                    logging.info(f"User folder not found: {user_folder}")

                logging.info(f"Successfully cleared all data for user {user_id}")
                return True

        except Exception as e:
            logging.error(f"Error clearing user data: {e}")
            return False

    def create_user_folder(self, user_id: int) -> bool:
        """Create the user folder structure. Initially empty."""
        try:
            data_dir = os.path.join(os.path.dirname(__file__), "..", "..", "data")
            user_folder = os.path.join(data_dir, f"user_{user_id}")
            os.makedirs(user_folder, exist_ok=True)
            logging.info(f"User folder created: {user_folder}")
            return True
        except Exception as e:
            logging.error(f"Error creating user folder: {e}")
            return False

    def setup_user_common_folders(
        self, user_id: int, project_id: int, project_name: str = None
    ) -> bool:
        """Set up common folders for user within a specific project folder."""
        try:
            data_dir = os.path.join(os.path.dirname(__file__), "..", "..", "data")
            user_folder = os.path.join(data_dir, f"user_{user_id}")

            # Get project name if not provided
            if project_name is None:
                try:
                    projects = self.get_user_projects(user_id)
                    project = next((p for p in projects if p["id"] == project_id), None)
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

            # Use project_{project_id}_{safe_project_name} as folder name (same as get_project_folder_for_db)
            project_folder = os.path.join(
                user_folder, f"project_{project_id}_{safe_project_name}"
            )

            # Create common folders inside project folder
            log_folder = os.path.join(project_folder, "logs")
            allure_results_folder = os.path.join(project_folder, "allure_results")
            new_methods_conditions_folder = os.path.join(
                project_folder, "NewMethods&Conditions"
            )
            session_data_folder = os.path.join(project_folder, "sessiondata")

            os.makedirs(log_folder, exist_ok=True)
            os.makedirs(allure_results_folder, exist_ok=True)
            os.makedirs(new_methods_conditions_folder, exist_ok=True)
            os.makedirs(session_data_folder, exist_ok=True)

            logging.info(
                f"Common folders created for project {project_id} of user {user_id}"
            )
            return True
        except Exception as e:
            logging.error(f"Error setting up common folders: {e}")
            return False

    def delete_project_folder(
        self, user_id: int, project_id: int, project_name: str = None
    ) -> bool:
        """Delete a specific project folder from the file system."""
        try:
            data_dir = os.path.join(os.path.dirname(__file__), "..", "..", "data")
            user_folder = os.path.join(data_dir, f"user_{user_id}")

            if not os.path.exists(user_folder):
                logging.warning(f"User folder not found: {user_folder}")
                return True  # Not an error if user folder doesn't exist

            # Find all folders that match the project_id pattern for this user
            # This handles cases where project names changed or folders were created with different names
            deleted_any = False
            for item in os.listdir(user_folder):
                if item.startswith(f"project_{project_id}_") and os.path.isdir(
                    os.path.join(user_folder, item)
                ):
                    project_folder = os.path.join(user_folder, item)
                    try:
                        shutil.rmtree(project_folder)
                        logging.info(f"Project folder deleted: {project_folder}")
                        deleted_any = True
                    except Exception as e:
                        logging.error(
                            f"Error deleting project folder {project_folder}: {e}"
                        )

            # Also try the expected folder name for backward compatibility
            if project_name:
                # Sanitize project name for folder
                safe_project_name = "".join(
                    c for c in project_name if c.isalnum() or c in (" ", "-", "_")
                ).rstrip()
                safe_project_name = safe_project_name.replace(" ", "_")

                expected_folder = os.path.join(
                    user_folder, f"project_{project_id}_{safe_project_name}"
                )
                if os.path.exists(expected_folder):
                    try:
                        shutil.rmtree(expected_folder)
                        logging.info(
                            f"Expected project folder deleted: {expected_folder}"
                        )
                        deleted_any = True
                    except Exception as e:
                        logging.error(
                            f"Error deleting expected project folder {expected_folder}: {e}"
                        )

            if deleted_any:
                return True
            else:
                logging.warning(
                    f"No project folders found for project {project_id} of user {user_id}"
                )
                return True  # Not an error if no folders exist

        except Exception as e:
            logging.error(f"Error deleting project folder: {e}")
            return False

    def cleanup_orphan_project_folders(self, user_id: int) -> None:
        """Clean up project folders that don't correspond to existing database entries."""
        try:
            data_dir = os.path.join(os.path.dirname(__file__), "..", "..", "data")
            user_folder = os.path.join(data_dir, f"user_{user_id}")

            if not os.path.exists(user_folder):
                return

            # Get all existing project IDs for this user
            existing_projects = self.get_user_projects(user_id)
            existing_project_ids = {str(p["id"]) for p in existing_projects}

            # Scan for project folders
            for item in os.listdir(user_folder):
                if item.startswith("project_") and os.path.isdir(
                    os.path.join(user_folder, item)
                ):
                    # Extract project_id from folder name (project_{id}_...)
                    parts = item.split("_")
                    if len(parts) >= 2:
                        try:
                            project_id = int(parts[1])
                            if str(project_id) not in existing_project_ids:
                                # Orphan folder found
                                project_folder = os.path.join(user_folder, item)

                                # Check if it's empty (no data files)
                                has_data = False
                                data_files = []
                                for root, dirs, files in os.walk(project_folder):
                                    for file in files:
                                        if not (
                                            file.startswith(".")
                                            or file.endswith(".log")
                                            or "temp" in file.lower()
                                        ):
                                            has_data = True
                                            data_files.append(os.path.join(root, file))

                                if not has_data:
                                    # Safe to delete empty orphan folder
                                    shutil.rmtree(project_folder)
                                    logging.info(
                                        f"Cleaned up empty orphan project folder: {project_folder}"
                                    )
                                else:
                                    # Delete orphan folder with data - log the data files being removed
                                    logging.warning(
                                        f"Deleting orphan project folder with data: {project_folder}. "
                                        f"Data files: {data_files}"
                                    )
                                    shutil.rmtree(project_folder)
                                    logging.info(
                                        f"Cleaned up orphan project folder with data: {project_folder}"
                                    )
                        except ValueError:
                            # Invalid project_id in folder name
                            pass

        except Exception as e:
            logging.error(
                f"Error cleaning up orphan project folders for user {user_id}: {e}"
            )


# Global database manager instance
db_manager = DatabaseManager()
