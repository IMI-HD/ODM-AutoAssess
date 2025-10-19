# Project Setup Guide

This document provides step-by-step instructions to clone the repository, set up the required virtual environment, and install all necessary dependencies to run the project. Follow the instructions carefully to ensure a smooth setup.

---

## 🚀 Clone the Git Repository

Start by cloning the project repository to your local machine:

```bash
git clone <repository-url>
cd <project-directory>
```

Replace `<repository-url>` with the actual URL of the Git repository, e.g., `https://github.com/username/project.git`.

---

## 🐍 Set Up a Python Virtual Environment (Recommended)

To avoid conflicts with global Python packages, create a virtual environment within the project directory:

```bash
# For Unix/macOS:
python3 -m venv .venv
source .venv/bin/activate

# For Windows:
python -m venv .venv
.venv\Scripts\activate
```

Once activated, the virtual environment will isolate the Python dependencies for this project.

---

## 📦 Install Python Dependencies

Install the necessary Python packages listed in `requirements.txt`:

```bash
pip install -r requirements.txt
```

Verify that all dependencies are installed successfully. If any issues occur, ensure `pip` is up to date:

```bash
pip install --upgrade pip
```

---

## 🛠 Install Node.js and Dependencies

This project includes a frontend (or Node.js-based components). Install Node.js, restart your IDE, and then install the required packages:

```bash
# Install dependencies from package-lock.json or package.json
npm install
```

---

## 🏗 Install System-Level Dependencies

Certain libraries or applications need to be installed directly on your operating system.

### **Debian-based systems (e.g., Ubuntu, Debian):**

```bash
sudo apt update
sudo apt install -y graphviz wkhtmltopdf
```

### **macOS:**

Use Homebrew:

```bash
brew install graphviz wkhtmltopdf
```

### **Windows:**

Download and install the necessary dependencies:

- [Graphviz](https://graphviz.gitlab.io/download/)
- [wkhtmltopdf](https://wkhtmltopdf.org/downloads.html)
- **Java:** If not installed, follow [this guide](https://www.java.com/download/ie_manual.jsp)

Follow the installation guides provided on the respective websites.

---

## 🗄️ Set Up the Database

This project uses a SQLite database for user management and data persistence. Run the database setup script to initialize the database and create the admin user:

```bash
python setup_database.py
```

### 🔐 Secure Admin Credentials Setup

The setup script now provides **secure admin credential management**:

**Option 1: Environment Variables (Recommended for Production)**
Set these environment variables before running the setup:
```bash
export ADMIN_USERNAME="your_admin_username"
export ADMIN_PASSWORD="your_secure_password"
export ADMIN_SECURITY_QUESTION="What was your first school?"
export ADMIN_SECURITY_ANSWER="elementary"
```

**Option 2: Interactive Setup (Recommended for Development)**
The script will prompt you to:
- Enter a custom admin username (or use default "admin")
- Choose between generating a secure random password or setting your own
- Set a security question and answer for password recovery

**Example Interactive Setup:**
```
🔐 Setting up admin user credentials...
You can set these via environment variables (ADMIN_USERNAME, ADMIN_PASSWORD, etc.)
or enter them interactively below.

Admin username [admin]: myadmin
Generate random password? (y/n) [y]: y
Generated secure password: X9k#mP2$vL8wQ
⚠️  Save this password securely!
Security answer for password recovery [fluffy]: mypet
```

### ⚠️ Security Best Practices

- **Never commit credentials** to version control
- **Change the admin password** immediately after first login
- **Use environment variables** for production deployments
- **Generate random passwords** when possible
- **Keep security answers confidential**

### Database Testing (Optional)

To verify the database setup is working correctly, you can run the database tests:

```bash
python test_database.py
```

---

## ▶ Running the Project

Once all dependencies are installed, you can start the application.

### Start the Python Backend:

Activate the virtual environment if it isn't already active:

```bash
# For Unix/macOS:
source .venv/bin/activate

# For Windows:
.venv\Scripts\activate
```

Run the application:

```bash
python web_app\run.py
```

---

## 🐳 Build and Run a Docker Container

To containerize the application, follow these steps:

### Build a Docker Image

Run the following command inside the project directory:

```bash
docker build -t my-flask-app .
```

This command:
- `docker build` instructs Docker to build an image.
- `-t my-flask-app` assigns the name `my-flask-app` to the image.
- `.` specifies the current directory as the build context.

### Run the Docker Container

Once the image is built, start a container with:

```bash
docker run -p 5000:5000 -p 5002:5002 --name flask-container my-flask-app
```

This command:
- `docker run` starts a new container.
- `-p 5000:5000 -p 5002:5002` maps ports 5000 and 5002 of the container to the same ports on the host.
- `--name flask-container` names the container `flask-container`.
- `my-flask-app` is the image name to run.

To stop the container:

```bash
docker stop flask-container
```

To remove the container:

```bash
docker rm flask-container
```

---

## ℹ️ Additional Notes

- If you encounter issues, check for missing dependencies or environment configurations.
- Ensure that your Python version matches the required version (check `requirements.txt` or project documentation).
- Make sure Node.js and **npm** are installed. You can download them from [Node.js Official Site](https://nodejs.org/).

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

### What this means:
- ✅ **Free to use** - Use this software for any purpose, including commercial projects
- ✅ **Modify and distribute** - Change the code and share your improvements
- ✅ **No restrictions** - Very permissive license with minimal requirements
- ⚠️ **Include license** - Just include the original license and copyright notice

### Quick Summary:
```
Copyright (c) 2025 Heidelberg University Medical Informatics - ODM-AutoAssess Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction...
```

For the full license text, see the [LICENSE](LICENSE) file in the root directory.

---

## 🤝 Contributing

We welcome contributions! This is an open-source academic project from Heidelberg University Medical Informatics. Feel free to:

- Fork the repository
- Create feature branches
- Submit pull requests
- Report issues
- Suggest improvements

When contributing, please ensure your code follows the existing style and includes appropriate tests.