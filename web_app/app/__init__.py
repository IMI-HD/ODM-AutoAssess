import sys
import os

sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from flask import Flask
from datetime import timedelta
import os
# from app.main import main  # Import the 'main' Blueprint


def create_app():
    app = Flask(
        __name__,
        static_folder=os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "static")
        ),
        template_folder=os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "templates")
        ),
    )

    # Add Celery configuration from environment variables
    app.config["CELERY_BROKER_URL"] = os.getenv(
        "CELERY_BROKER_URL", "redis://localhost:6379/0"
    )
    app.config["result_backend"] = os.getenv(
        "result_backend", "redis://localhost:6379/0"
    )
    app.config["broker_connection_retry_on_startup"] = True  # Celery 6.0+ setting

    # Load configuration
    from app.config import Config

    app.config.from_object(Config)

    # Configure session for permanent sessions
    app.permanent_session_lifetime = timedelta(days=30)

    # Initialize database
    from app.models import db_manager

    db_manager.init_database()

    # ✅ Create Celery Here (Not in wsgi.py)
    from app.celery_config import make_celery

    celery = make_celery(app)

    # ✅ Import Blueprints after Celery
    from app.main import main
    from app.auth_routes import auth_bp

    app.register_blueprint(main)
    app.register_blueprint(auth_bp)

    # Initialize APScheduler
    from flask_apscheduler import APScheduler

    scheduler = APScheduler()
    scheduler.init_app(app)
    scheduler.start()

    # Schedule weekly cleanup
    from app.cleanup import weekly_cleanup

    scheduler.add_job(
        func=weekly_cleanup,
        trigger="interval",
        weeks=1,
        id="weekly_cleanup",
        name="Weekly cleanup of user and guest folders",
    )

    # Add session handling for guest users
    @app.before_request
    def before_request():
        from flask import session
        import uuid

        if "session_id" not in session:
            session["session_id"] = str(uuid.uuid4())
            session.permanent = True

    return app, celery
