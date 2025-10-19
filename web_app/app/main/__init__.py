from flask import Blueprint

# Create a Blueprint object
main = Blueprint(
    "main",
    __name__,
)

# Import routes and handlers
from app.main import routes
