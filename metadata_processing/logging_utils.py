import os
import logging


def initialize_logging(log_folder, FileName="log_file"):
    if log_folder is None:
        raise ValueError("log_folder must be specified")

    os.makedirs(log_folder, exist_ok=True)

    # delete_all_files_in_folder(log_folder)

    logfile = os.path.join(log_folder, f"{FileName}.log")

    # Get the root logger
    logger = logging.getLogger()
    logger.setLevel(logging.INFO)

    # Remove existing FileHandlers to avoid duplicate logs
    for handler in logger.handlers[:]:
        if isinstance(handler, logging.FileHandler):
            # Close the handler explicitly
            handler.close()

        logger.removeHandler(handler)

    # Set FileHandler for logging
    file_handler = logging.FileHandler(logfile, mode="a", encoding="utf-8")
    file_handler.setLevel(logging.INFO)

    # Optionally add StreamHandler for console output
    # console_handler = logging.StreamHandler()
    # console_handler.setLevel(logging.INFO)

    # Define log format
    formatter = logging.Formatter("%(asctime)s - %(levelname)s - %(message)s")
    file_handler.setFormatter(formatter)
    # console_handler.setFormatter(formatter)

    # Add handlers to logger
    logger.addHandler(file_handler)
    # logger.addHandler(console_handler)

    # print(f"Logging is saved in: {logfile}")  # Debug output
    return logger


# LOGGER
