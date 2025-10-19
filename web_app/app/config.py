import os
import platform
import json

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "data")
ALLURE_RESULTS_FOLDER = os.path.join(BASE_DIR, "allure-results")
ALLOWED_EXTENSIONS = {"xml"}


class Config:
    """
    Konfigurationsklasse für die Flask-Anwendung.

    Definiert wichtige Einstellungen wie Upload-Verzeichnis, Geheimnis-Schlüssel
    für Sitzungscookies und Sicherheitseinstellungen.

    Attributes:
        UPLOAD_FOLDER (str): Absoluter Pfad zum Upload-Verzeichnis.
        SECRET_KEY (str): Geheimnis-Schlüssel für die Anwendung.
        SESSION_COOKIE_NAME (str): Name des Sitzungscookies.
        SESSION_COOKIE_HTTPONLY (bool): Steuert die HTTPOnly-Eigenschaft des Sitzungscookies.
        SESSION_COOKIE_SAMESITE (str): Samesite-Einstellung für den Sitzungscookie.
        SESSION_COOKIE_SECURE (bool): Gibt an, ob der Sitzungscookie nur über HTTPS übertragen werden soll.
    """

    UPLOAD_FOLDER = UPLOAD_FOLDER
    SECRET_KEY = "IMI_ODM_AUTO_ASSESS_SHORTER_KEY"  # Shorter key
    SESSION_COOKIE_NAME = "odm_sess"  # Shorter name
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"  # Changed from "Strict" for better compatibility
    SESSION_COOKIE_SECURE = False  # Set to True for HTTPS in production

    # ✅ Ensure these Celery settings exist
    if platform.system() == "Windows":
        # On Windows, use localhost to connect to Redis
        CELERY_BROKER_URL = os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/0")
        result_backend = os.getenv("result_backend", "redis://localhost:6379/0")
    else:
        # On Linux (Docker), use the service name for Redis (i.e., "redis")
        CELERY_BROKER_URL = os.getenv("CELERY_BROKER_URL", "redis://redis:6379/0")
        result_backend = os.getenv("result_backend", "redis://redis:6379/0")

    # ✅ Add recommended setting for Celery 6.0+
    broker_connection_retry_on_startup = True
