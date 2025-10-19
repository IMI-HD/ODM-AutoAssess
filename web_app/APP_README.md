**Flask Application Structure Documentation**

### **Overview**
This document describes the structure of the Flask application, including its organization, purpose of each component, and how different parts interact.

---

### **Project Structure**
```
DQM/
│── web_app/
│   │── app/
│   │   │── __init__.py   # Initializes the Flask app and registers blueprints
│   │   │── config.py     # Configuration settings for the application
│   │   │── main/         # Contains the main blueprint
│   │   │   │── __init__.py  # Defines the 'main' blueprint
│   │   │   │── routes.py     # Route definitions for the main blueprint
│   │── static/        # Contains static files (CSS, JS, images)
│   │── templates/     # Stores HTML templates
│   │── run.py         # Entry point to start the application
```

---

### **Component Descriptions**

#### **1. `web_app/` (Main Application Directory)**
- This directory contains the entire Flask application, including configurations, blueprints, static files, and templates.

#### **2. `app/` (Application Code Directory)**
- The core Flask application logic resides here.
- It contains:
  - `__init__.py`: Initializes the Flask app, loads configurations, and registers blueprints.
  - `config.py`: Stores configuration settings.
  - `main/`: Contains the primary blueprint handling routes.

#### **3. `main/` (Blueprint for Routes)**
- Organizes route definitions separately from the main app initialization.
- Includes:
  - `__init__.py`: Registers the blueprint.
  - `routes.py`: Defines the HTTP routes and associated logic.

#### **Why Use Blueprints?**
- **Modularity**: Helps separate different parts of the application logically (e.g., authentication, API, user views).
- **Reusability**: Blueprints allow sections of the app to be easily reused across multiple projects.
- **Maintainability**: Keeping route definitions separate makes it easier to manage and scale the application.
- **Collaboration**: Different teams can work on independent blueprints without interfering with the core application.

#### **4. `static/` (Static Files)**
- Stores frontend assets like CSS, JavaScript, and images.
- These files are served directly by Flask.

#### **5. `templates/` (HTML Templates)**
- Contains Jinja2 templates for rendering dynamic HTML pages.

#### **6. `run.py` (Application Entry Point)**
- Starts the Flask application.
- Ensures the app runs in the correct environment.

---

### **How Everything Works Together**
1. `run.py` calls `create_app()` from `app/__init__.py`.
2. `create_app()` initializes Flask and registers the `main` blueprint.
3. `main/routes.py` defines the application routes.
4. When a request is made:
   - If it's for a **static file**, Flask serves it from `web_app/static/`.
   - If it's for an **HTML page**, Flask renders a template from `web_app/templates/`.

