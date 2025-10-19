# ODM AutoAssess

**Automated Assessment Tool for ODM (Operational Data Model) Forms**

A Flask-based web application for automated testing and assessment of clinical data collection forms, developed by Heidelberg University Medical Informatics.

## � Documentation

📚 **[Complete Documentation](docs/)** - Setup, architecture, authentication, and implementation guides

### Quick Links
- **[Setup Guide](docs/setup.md)** - Installation and getting started
- **[Architecture](docs/architecture.md)** - System design and components
- **[Authentication](docs/authentication.md)** - User management and security
- **[Implementation](docs/implementation.md)** - Database and deployment details

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ODM-AutoAssess
   ```

3. **Follow the [Setup Guide](docs/setup.md)** for detailed installation instructions

4. **Start the application**
   ```bash
   python web_app/wsgi.py
   ```

5. **Access at**: http://localhost:5000

**Admin Credentials:**
- Set during database setup (see [Setup Guide](docs/setup.md))
- Change password immediately after first login!

## 🏗️ Features

- **Automated Testing**: Selenium-based test automation for web forms
- **User Management**: Secure authentication with database persistence
- **Cross-Device Sync**: Access your work from any device
- **Docker Support**: Containerized deployment
- **Modern UI**: Bootstrap 5 responsive interface

## 🛠️ Tech Stack

- **Backend**: Flask (Python)
- **Database**: SQLite with SQLAlchemy
- **Frontend**: Bootstrap 5, HTML5
- **Testing**: Selenium WebDriver, Jest
- **Deployment**: Docker, docker-compose

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

We welcome contributions! This is an open-source academic project from Heidelberg University Medical Informatics.

- Fork the repository
- Create feature branches
- Submit pull requests
- Report issues

---

*For detailed documentation, see the [docs/](docs/) folder.*

