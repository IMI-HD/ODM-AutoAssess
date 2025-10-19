"""
Authentication routes for user login, registration, and password recovery.
"""

from flask import (
    Blueprint,
    render_template,
    request,
    jsonify,
    redirect,
    url_for,
    flash,
    session,
)
from .models import db_manager
from .auth import (
    set_user_session,
    clear_user_session,
    get_current_user,
)
import logging

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")

# Pre-defined security questions
SECURITY_QUESTIONS = [
    "What was the name of your first pet?",
    "What city were you born in?",
    "What was your mother's maiden name?",
    "What was the name of your elementary school?",
    "What was your favorite book as a child?",
    "What was the model of your first car?",
    "What street did you grow up on?",
    "What was your favorite teacher's name?",
    "What was your childhood nickname?",
    "What was the name of your best friend in high school?",
]


@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    """User registration route."""
    if request.method == "GET":
        return render_template(
            "auth/register.html", security_questions=SECURITY_QUESTIONS
        )

    try:
        data = request.get_json() if request.is_json else request.form

        username = data.get("username", "").strip()
        password = data.get("password", "")
        confirm_password = data.get("confirm_password", "")
        email = data.get("email", "").strip() or None
        security_question = data.get("security_question", "")
        security_answer = data.get("security_answer", "").strip()

        # Validation
        if not username or len(username) < 3:
            raise ValueError("Username must be at least 3 characters long")

        if not password or len(password) < 6:
            raise ValueError("Password must be at least 6 characters long")

        if password != confirm_password:
            raise ValueError("Passwords do not match")

        if not security_question or security_question not in SECURITY_QUESTIONS:
            raise ValueError("Please select a valid security question")

        if not security_answer or len(security_answer) < 2:
            raise ValueError("Security answer must be at least 2 characters long")

        # Create user
        user_id = db_manager.create_user(
            username=username,
            password=password,
            email=email,
            security_question=security_question,
            security_answer=security_answer,
        )

        if request.is_json:
            return jsonify(
                {
                    "status": "success",
                    "message": "Account created successfully! You can now log in.",
                    "redirect": "/auth/login",
                }
            )
        else:
            flash("Account created successfully! You can now log in.", "success")
            return redirect(url_for("auth.login"))

    except ValueError as e:
        error_msg = str(e)
        if request.is_json:
            return jsonify({"status": "error", "message": error_msg}), 400
        else:
            flash(error_msg, "error")
            return render_template(
                "auth/register.html", security_questions=SECURITY_QUESTIONS
            )

    except Exception as e:
        logging.error(f"Registration error: {e}")
        error_msg = "An error occurred during registration. Please try again."
        if request.is_json:
            return jsonify({"status": "error", "message": error_msg}), 500
        else:
            flash(error_msg, "error")
            return render_template(
                "auth/register.html", security_questions=SECURITY_QUESTIONS
            )


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    """User login route."""
    if request.method == "GET":
        # If user is already logged in, redirect to main page
        if get_current_user():
            return redirect(url_for("main.index"))
        return render_template("auth/login.html")

    try:
        data = request.get_json() if request.is_json else request.form

        username = data.get("username", "").strip()
        password = data.get("password", "")
        remember_me = bool(data.get("remember_me", False))

        if not username or not password:
            raise ValueError("Username and password are required")

        # Authenticate user
        user_data = db_manager.authenticate_user(username, password)
        if not user_data:
            raise ValueError("Invalid username or password")

        # Set user session
        set_user_session(user_data, remember_me)

        # Migrate any existing session data to the user account
        # migrate_session_data_to_user(user_data["id"])  # Removed - user_data table no longer exists

        # Load user's previous data from database
        # load_user_data_to_session(user_data["id"])  # Removed - user_data table no longer exists

        if request.is_json:
            return jsonify(
                {
                    "status": "success",
                    "message": f"Welcome back, {user_data['username']}!",
                    "redirect": "/",
                    "user": {
                        "id": user_data["id"],
                        "username": user_data["username"],
                        "email": user_data.get("email", ""),
                    },
                }
            )
        else:
            flash(f"Welcome back, {user_data['username']}!", "success")
            return redirect(url_for("main.index"))

    except ValueError as e:
        error_msg = str(e)
        if request.is_json:
            return jsonify({"status": "error", "message": error_msg}), 401
        else:
            flash(error_msg, "error")
            return render_template("auth/login.html")

    except Exception as e:
        logging.error(f"Login error: {e}")
        error_msg = "An error occurred during login. Please try again."
        if request.is_json:
            return jsonify({"status": "error", "message": error_msg}), 500
        else:
            flash(error_msg, "error")
            return render_template("auth/login.html")


@auth_bp.route("/logout", methods=["POST"])
def logout():
    """User logout route."""
    try:
        clear_user_session()

        if request.is_json:
            return jsonify(
                {
                    "status": "success",
                    "message": "You have been logged out successfully.",
                    "redirect": "/auth/login",
                }
            )
        else:
            flash("You have been logged out successfully.", "success")
            return redirect(url_for("auth.login"))

    except Exception as e:
        logging.error(f"Logout error: {e}")
        if request.is_json:
            return jsonify({"status": "error", "message": "Logout failed"}), 500
        else:
            flash("Logout failed", "error")
            return redirect(url_for("main.index"))


@auth_bp.route("/forgot-password", methods=["GET", "POST"])
def forgot_password():
    """Forgot password route - step 1: enter username."""
    if request.method == "GET":
        return render_template("auth/forgot_password.html")

    try:
        data = request.get_json() if request.is_json else request.form
        username = data.get("username", "").strip()

        if not username:
            raise ValueError("Username is required")

        # Get security question for user
        security_question = db_manager.get_security_question(username)
        if not security_question:
            # Don't reveal whether username exists or not
            raise ValueError(
                "If this username exists, you will see the security question."
            )

        if request.is_json:
            return jsonify(
                {
                    "status": "success",
                    "security_question": security_question,
                    "username": username,
                }
            )
        else:
            session["reset_username"] = username
            return render_template(
                "auth/security_question.html",
                security_question=security_question,
                username=username,
            )

    except ValueError as e:
        error_msg = str(e)
        if request.is_json:
            return jsonify({"status": "error", "message": error_msg}), 400
        else:
            flash(error_msg, "error")
            return render_template("auth/forgot_password.html")

    except Exception as e:
        logging.error(f"Forgot password error: {e}")
        error_msg = "An error occurred. Please try again."
        if request.is_json:
            return jsonify({"status": "error", "message": error_msg}), 500
        else:
            flash(error_msg, "error")
            return render_template("auth/forgot_password.html")


@auth_bp.route("/reset-password", methods=["GET", "POST"])
def reset_password():
    """Reset password route - step 2: answer security question and set new password."""
    if request.method == "GET":
        username = request.args.get("username") or session.get("reset_username")
        if not username:
            flash("Invalid reset request.", "error")
            return redirect(url_for("auth.forgot_password"))

        security_question = db_manager.get_security_question(username)
        if not security_question:
            flash("Invalid reset request.", "error")
            return redirect(url_for("auth.forgot_password"))

        return render_template(
            "auth/reset_password.html",
            security_question=security_question,
            username=username,
        )

    try:
        data = request.get_json() if request.is_json else request.form

        username = data.get("username", "").strip()
        security_answer = data.get("security_answer", "").strip()
        new_password = data.get("new_password", "")
        confirm_password = data.get("confirm_password", "")

        if not all([username, security_answer, new_password, confirm_password]):
            raise ValueError("All fields are required")

        if new_password != confirm_password:
            raise ValueError("Passwords do not match")

        if len(new_password) < 6:
            raise ValueError("Password must be at least 6 characters long")

        # Reset password using security question
        success = db_manager.reset_password_with_security_question(
            username, security_answer, new_password
        )

        if not success:
            raise ValueError("Incorrect security answer")

        # Clear reset session
        session.pop("reset_username", None)

        if request.is_json:
            return jsonify(
                {
                    "status": "success",
                    "message": "Password reset successfully! You can now log in with your new password.",
                    "redirect": "/auth/login",
                }
            )
        else:
            flash(
                "Password reset successfully! You can now log in with your new password.",
                "success",
            )
            return redirect(url_for("auth.login"))

    except ValueError as e:
        error_msg = str(e)
        username = data.get("username", "") if "data" in locals() else ""

        if request.is_json:
            return jsonify({"status": "error", "message": error_msg}), 400
        else:
            flash(error_msg, "error")
            if username:
                security_question = db_manager.get_security_question(username)
                return render_template(
                    "auth/reset_password.html",
                    security_question=security_question,
                    username=username,
                )
            return redirect(url_for("auth.forgot_password"))

    except Exception as e:
        logging.error(f"Reset password error: {e}")
        error_msg = "An error occurred. Please try again."
        if request.is_json:
            return jsonify({"status": "error", "message": error_msg}), 500
        else:
            flash(error_msg, "error")
            return redirect(url_for("auth.forgot_password"))


@auth_bp.route("/profile", methods=["GET"])
def profile():
    """User profile route."""
    user_data = get_current_user()
    if not user_data:
        return redirect(url_for("auth.login"))

    # Get user projects
    projects = db_manager.get_user_projects(user_data["id"])

    return render_template("auth/profile.html", user=user_data, projects=projects)


@auth_bp.route("/check-auth", methods=["GET"])
def check_auth():
    """Check if user is authenticated (for AJAX requests)."""
    user_data = get_current_user()
    if user_data:
        return jsonify(
            {
                "authenticated": True,
                "username": user_data["username"],
                "user_id": user_data["id"],
            }
        )
    else:
        return jsonify({"authenticated": False, "redirect": "/auth/login"}), 401


@auth_bp.route("/clear-all-data", methods=["POST"])
def clear_all_data():
    """Clear all user data (projects and associated files)."""
    user_data = get_current_user()
    if not user_data:
        return jsonify({"status": "error", "message": "Not authenticated"}), 401

    try:
        # Delete all user projects and associated data
        success = db_manager.clear_all_user_data(user_data["id"])

        if success:
            # Also clear session data
            clear_user_session()

            return jsonify(
                {"status": "success", "message": "All user data cleared successfully"}
            )
        else:
            return jsonify(
                {"status": "error", "message": "Failed to clear user data"}
            ), 500

    except Exception as e:
        logging.error(f"Error clearing user data: {str(e)}")
        return jsonify(
            {"status": "error", "message": "An error occurred while clearing data"}
        ), 500
