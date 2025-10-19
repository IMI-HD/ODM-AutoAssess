import sys
import os
import logging

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# Add the root project directory to sys.path
# sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from app.main.tasks import run_selenium_tests

from app import create_app  # ✅ Import create_app to initialize Flask & Celery

app, celery = create_app()  # ✅ Get Celery instance from create_app()

# In worker.py vor dem Start des Workers
os.environ["PATH"] = "C:\\Program Files\\nodejs;" + os.environ["PATH"]

if __name__ == "__main__":
    pool_type = "solo" if sys.platform == "win32" else "threads"  # "prefork"
    logging.info(f"Starting Celery with pool: {pool_type}")
    celery.worker_main(
        ["worker", "--pool=" + pool_type, "--concurrency=10", "--loglevel=info"]
    )
