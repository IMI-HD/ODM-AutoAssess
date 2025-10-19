"""
import os
from metadata_processing.logging_utils import logging

def delete_all_files_in_folder(folder_path):
    for file in os.listdir(folder_path):
        file_path = os.path.join(folder_path, file)
        if os.path.isfile(file_path):
            os.remove(file_path)

"""

'''
import os
from metadata_processing.logging_utils import logging

def delete_all_files_in_folder(folder_path):
    """Löscht alle Dateien im angegebenen Ordner. Überspringt Dateien, die nicht gelöscht werden können."""
    if not os.path.exists(folder_path):
        return
        
    for file in os.listdir(folder_path):
        file_path = os.path.join(folder_path, file)
        try:
            if os.path.isfile(file_path):
                os.remove(file_path)
        except Exception as e:
            # Simply continue on errors and log error
            logging.warning(f"Could not delete {file_path}: {e}")
            continue
            
'''

import os
import shutil
from metadata_processing.logging_utils import logging


def delete_all_files_in_folder(folder_path):
    """Deletes all files in a folder, closes logfile handlers and handles blocked files."""
    if not os.path.exists(folder_path):
        os.makedirs(folder_path, exist_ok=True)
        return

    # Close all logger handlers that might have files open in the target folder
    for handler in logging.getLogger().handlers:
        if isinstance(handler, logging.FileHandler):
            log_path = os.path.abspath(handler.baseFilename)
            if os.path.dirname(log_path) == os.path.abspath(folder_path):
                logging.info(f"Closing handler for: {log_path}")
                handler.close()
                logging.getLogger().removeHandler(handler)

    # Now delete all files
    for filename in os.listdir(folder_path):
        file_path = os.path.join(folder_path, filename)
        try:
            if os.path.isfile(file_path):
                try:
                    os.unlink(file_path)
                except PermissionError:
                    # If the file is still blocked, try with force=True on Windows
                    logging.warning(
                        f"First deletion attempt for {file_path} failed, trying alternative method..."
                    )
                    try:
                        # Alternative method for Windows
                        import win32file
                        import win32con

                        # Set file to "delete on close"
                        win32file.MoveFileEx(
                            file_path, None, win32con.MOVEFILE_DELAY_UNTIL_REBOOT
                        )
                        logging.info(
                            f"File {file_path} marked for deletion on restart."
                        )
                    except ImportError:
                        logging.warning(
                            "win32file not available, file cannot be deleted."
                        )
                    except Exception as e:
                        logging.warning(
                            f"Alternative deletion method for {file_path} failed: {e}"
                        )
            elif os.path.isdir(file_path):
                shutil.rmtree(file_path, ignore_errors=True)
        except Exception as e:
            # Simply continue on deletion errors
            logging.warning(f"Could not delete {file_path}: {e}")
            continue
