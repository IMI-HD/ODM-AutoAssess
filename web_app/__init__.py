import sys
import os
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from flask import Flask
#from app.main import main  # Import the 'main' Blueprint

def create_app():
    app = Flask(
        __name__,
        static_folder=os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'static')),
        template_folder=os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'templates'))
    )

    # Add Celery configuration from environment variables
    app.config["CELERY_BROKER_URL"] = os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/0")
    app.config["result_backend"] = os.getenv("result_backend", "redis://localhost:6379/0")
    app.config["broker_connection_retry_on_startup"] = True  # Celery 6.0+ setting
    
    # Konfiguration laden
    from app.config import Config
    app.config.from_object(Config)

    # ✅ Create Celery Here (Not in wsgi.py)
    from app.celery_config import make_celery
    celery = make_celery(app) 

    # ✅ Import Blueprint after Celery
    from app.main import main  
    app.register_blueprint(main)

    return app, celery

