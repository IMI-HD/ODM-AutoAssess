import os
import time
import logging
import sys
from subprocess import Popen
from app.celery_config import celery
from flask import session

STATUS_FOLDER = "/tmp/test_status"
os.makedirs(STATUS_FOLDER, exist_ok=True)


@celery.task(bind=True, acks_late=True)
def run_selenium_tests(
    self,
    project_dir,
    user_id,
    user_folder,
    log_folder,
    allure_results_folder,
    selected_language="de",
):
    logging.info(
        f"🚀 run_selenium_tests() started for Task ID: {user_id} with language: {selected_language}"
    )

    status_file = os.path.join(STATUS_FOLDER, f"status_{user_id}.txt")
    os.environ["FILE_PATH"] = user_folder
    os.environ["SELECTED_LANGUAGE"] = (
        selected_language  # Sprache als Umgebungsvariable setzen
    )

    logging.info(f"FILE_PATH set to: {user_folder}")
    odm_file_path = os.path.join(user_folder, "uploaded_ODM_file.xml")
    if os.path.exists(odm_file_path):
        logging.info(f"ODM file exists at: {odm_file_path}")
    else:
        logging.error(f"ODM file NOT found at: {odm_file_path}")

    is_windows = sys.platform == "win32"
    command = ["npx", "--no-install", "jest"]
    command.append("--runInBand")  # Always run in band for Selenium tests

    log_file_path = os.path.join(log_folder, "selenium_tests.log")

    try:
        # Update status
        with open(status_file, "w") as f:
            f.write("running")

        with open(log_file_path, "w", encoding="utf-8") as log_file:
            process = Popen(
                command,
                cwd=project_dir,
                shell=is_windows,
                stdout=log_file,
                stderr=log_file,
                start_new_session=True,
            )

        if process.pid is None:
            logging.error(f"❌ Process failed to start! Task ID: {user_id}")
            return "failed"

        # logging.info(f"✅ Process started for Task ID: {user_id}")

        # Wait for completion
        while process.poll() is None:
            time.sleep(5)
            self.update_state(state="PROGRESS")

        with open(status_file, "w") as f:
            f.write("completed")

        logging.info(f"✅ Test completed! Task ID: {user_id}")
        return "completed"

    except Exception as e:
        logging.error(
            f"❌ Error in run_selenium_tests() for Task ID {user_id}: {str(e)}"
        )
        return "failed"
