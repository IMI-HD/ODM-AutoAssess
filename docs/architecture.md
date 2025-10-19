# Application Architecture

This document describes the structure of the Flask application, including its organization, purpose of each component, and how different parts interact.

---

## Project Structure

```
ODM-AutoAssess/
├── web_app/                 # Main Flask application
│   ├── app/                 # Application core
│   │   ├── __init__.py      # Flask app initialization & blueprint registration
│   │   ├── config.py        # Application configuration
│   │   ├── main/            # Main blueprint
│   │   │   ├── __init__.py  # Blueprint definition
│   │   │   └── routes.py    # Route definitions
│   │   ├── auth_routes.py   # Authentication routes
│   │   ├── models.py        # Database models & management
│   │   ├── session_manager.py # Session handling
│   │   └── cleanup.py       # Automated cleanup utilities
│   ├── static/              # Static assets (CSS, JS, images)
│   ├── templates/           # Jinja2 HTML templates
│   ├── run.py               # Development server entry point
│   └── wsgi.py              # Production WSGI entry point
├── data/                    # User data storage
├── metadata_processing/     # Test generation & processing
├── selenium_tests/          # Automated test suites
├── docs/                    # Documentation
├── docker-compose.yml       # Docker orchestration
├── Dockerfile               # Container definition
└── requirements.txt         # Python dependencies
```

---

## Component Descriptions

### **1. `web_app/` (Main Application Directory)**
- Contains the entire Flask application including configurations, blueprints, static files, and templates.

### **2. `app/` (Application Core)**
- The core Flask application logic resides here.
- **Key files:**
  - `__init__.py`: Initializes Flask app, loads configurations, registers blueprints, sets up APScheduler
  - `config.py`: Stores configuration settings and environment variables
  - `main/routes.py`: Primary application routes and API endpoints
  - `auth_routes.py`: User authentication and session management
  - `models.py`: Database schema and user/project data management
  - `session_manager.py`: Efficient session data storage and retrieval
  - `cleanup.py`: Automated cleanup of orphaned folders and old sessions

### **3. Blueprints Architecture**
- **Main Blueprint** (`main/`): Core application functionality
- **Auth Blueprint** (`auth_routes.py`): User authentication features
- **Why Blueprints?**
  - **Modularity**: Separates different app concerns (auth, main features)
  - **Reusability**: Blueprints can be reused across projects
  - **Maintainability**: Easier to manage and scale large applications
  - **Collaboration**: Teams can work on different blueprints independently

### **4. `static/` (Static Assets)**
- Stores frontend assets: CSS, JavaScript, images
- Served directly by Flask's static file handler

### **5. `templates/` (HTML Templates)**
- Contains Jinja2 templates for dynamic HTML rendering
- Supports template inheritance and macros

### **6. Entry Points**
- **`run.py`**: Development server with cleanup initialization
- **`wsgi.py`**: Production WSGI server for Gunicorn/Waitress

---

## Data Flow

1. **Request Handling**: `wsgi.py`/`run.py` → `create_app()` → Blueprint routing
2. **Static Files**: Direct serving from `static/` directory
3. **Dynamic Content**: Route handlers render templates from `templates/`
4. **Data Storage**: User data stored in `data/` directory with database metadata
5. **Background Tasks**: APScheduler handles weekly cleanup operations

---

## Key Design Patterns

- **Blueprint Pattern**: Modular route organization
- **Factory Pattern**: `create_app()` for app initialization
- **Manager Pattern**: `SessionManager` and database managers
- **Repository Pattern**: Data access abstraction in models
- **Scheduler Pattern**: Automated maintenance tasks

This architecture provides a scalable, maintainable foundation for the ODM AutoAssess application.