#!/usr/bin/env python3
"""
ODM-AutoAssess - Automated ODM Validation Platform
Copyright (c) 2025 Heidelberg University Medical Informatics - ODM-AutoAssess Team

MIT License - see LICENSE file for details
"""

import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.cleanup import cleanup_orphaned_user_folders
from app import create_app
import logging
from flask.logging import default_handler

app, celery = create_app()
app.logger.setLevel(logging.INFO)
app.logger.removeHandler(default_handler)

# Disable Werkzeug HTTP request logging
werkzeug_logger = logging.getLogger("werkzeug")
werkzeug_logger.setLevel(logging.WARNING)

if __name__ == "__main__":
    # Clean up orphaned user folders on startup
    cleanup_orphaned_user_folders()

    app.run(host="0.0.0.0", port=5000, debug=False)
