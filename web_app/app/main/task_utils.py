# import os
# import time
# import logging
# import sys
# import signal
# import subprocess  # subprocess is still needed for executing system commands
# from subprocess import Popen
# from app.celery_config import celery  # ✅ Correct: Import the already initialized celery

# STATUS_FOLDER = "/tmp/test_status"
# os.makedirs(STATUS_FOLDER, exist_ok=True)

# def stop_user_tasks(user_id):
#     """Kill a celery process based on user_id"""
#     try:
#         is_windows = sys.platform == "win32"
#         celery_pids = []

#         if is_windows:
#             # For Windows, use tasklist and taskkill
#             ps_command = f'tasklist /FI "USERNAME eq {user_id}"'
#             ps_output = subprocess.check_output(ps_command, shell=True, text=True)
#             # Check for Celery processes in the output
#             for line in ps_output.splitlines():
#                 if 'celery' in line:
#                     pid = line.split()[1]  # PID is usually the second column
#                     celery_pids.append(pid)
#         else:
#             # For Linux/macOS, use ps command
#             ps_command = f"ps -u {user_id} -o pid,comm"
#             ps_output = subprocess.check_output(ps_command, shell=True, text=True)
#             # Check for Celery processes in the output
#             for line in ps_output.splitlines():
#                 if 'celery' in line:
#                     pid = line.split()[0]  # PID is the first column
#                     celery_pids.append(pid)

#         # Kill the Celery processes
#         for pid in celery_pids:
#             logging.info(f"Killing Celery process with PID {pid}")
#             if is_windows:
#                 # For Windows, use taskkill to terminate the process
#                 kill_command = f"taskkill /PID {pid} /F"
#                 subprocess.check_call(kill_command, shell=True)
#             else:
#                 # For Unix-based systems, use SIGTERM to terminate the process
#                 os.kill(int(pid), signal.SIGTERM)

#         if not celery_pids:
#             logging.warning(f"No Celery processes found for user {user_id}")

#     except Exception as e:
#         logging.error(f"Error killing Celery process for user {user_id}: {e}")

