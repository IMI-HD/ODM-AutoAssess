import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


from web_app.app import create_app
import logging
from flask.logging import default_handler

# ✅ Initialize Flask App & Celery
app, celery = create_app()

# app.logger.setLevel(logging.INFO)
app.logger.removeHandler(default_handler)  # Avoid duplicate logs

# Disable Werkzeug HTTP request logging
werkzeug_logger = logging.getLogger("werkzeug")
werkzeug_logger.setLevel(logging.WARNING)

if __name__ == "__main__":
    if os.name == "nt":  # Windows uses Waitress
        from waitress import serve

        logging.info("Running with Waitress (Windows)")
        serve(app, host="0.0.0.0", port=5000, threads=8)
        # app.run(host='0.0.0.0', port=5000, debug=True)
    else:  # Linux/Docker uses Gunicorn
        logging.info("Running with Gunicorn (Linux)")
        from gunicorn.app.wsgiapp import run

        sys.argv = [
            "gunicorn",
            "--timeout",
            "300",
            "-w",
            "8",
            "-b",
            "0.0.0.0:5000",
            "wsgi:app",
        ]
        run()
