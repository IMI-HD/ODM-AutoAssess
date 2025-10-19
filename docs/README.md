# ODM AutoAssess Documentation

Welcome to the ODM AutoAssess documentation! This centralized documentation hub provides comprehensive information about the project setup, architecture, authentication system, and implementation details.

## 📚 Documentation Overview

| Document | Description | Audience |
|----------|-------------|----------|
| **[Setup Guide](setup.md)** | Installation, dependencies, and getting started | Developers, Administrators |
| **[Architecture](architecture.md)** | System design, components, and data flow | Developers, Architects |
| **[Authentication](authentication.md)** | User management, security, and database integration | Developers, Security Teams |
| **[Implementation](implementation.md)** | Database schema, features, and deployment | Developers, DevOps |
| **[Testing](testing.md)** | Automated test structure and execution | Testers, Developers |

## 🚀 Quick Start

1. **New to the project?** Start with the [Setup Guide](setup.md)
2. **Understanding the system?** Check the [Architecture](architecture.md)
3. **Working with authentication?** See the [Authentication](authentication.md)
4. **Deploying or maintaining?** Review the [Implementation](implementation.md)
5. **Running tests?** See the [Testing](testing.md)

## 📁 Project Structure

```
ODM-AutoAssess/
├── docs/                    # 📖 Centralized documentation
│   ├── README.md           # This index file
│   ├── setup.md            # Installation and setup
│   ├── architecture.md     # System architecture
│   ├── authentication.md   # User authentication
│   ├── implementation.md   # Implementation details
│   └── testing.md          # Testing documentation
├── web_app/                # 🖥️ Flask web application
├── selenium_tests/         # 🧪 Automated testing
├── data/                   # 💾 User data storage
├── config/                 # ⚙️ Configuration files
└── requirements.txt        # 📦 Python dependencies
```

## 🔗 Key Links

- **Application**: [http://localhost:5000](http://localhost:5000) (when running)
- **GitHub Repository**: [ODM-AutoAssess](https://github.com/your-repo/ODM-AutoAssess)
- **Database Setup**: See [Setup Guide](setup.md#️-set-up-the-database)
- **Docker Setup**: See [Setup Guide](setup.md#docker-setup)
- **Database Schema**: See [Authentication](authentication.md#database-schema)

## 🆘 Need Help?

- **First time setup?** → [Setup Guide](setup.md)
- **Authentication issues?** → [Authentication](authentication.md)
- **System architecture?** → [Architecture](architecture.md)
- **Deployment questions?** → [Implementation](implementation.md)
- **Testing questions?** → [Testing](testing.md)

## 📞 Support Information

- **Admin Credentials**: Set during database setup (see [Setup Guide](setup.md#️-set-up-the-database))
- **Test Database**: Run `python test_database.py`
- **Application Logs**: Located in `data/user_<id>/logs/`

## 🔄 Recent Updates

- ✅ **Documentation Reorganization**: Centralized all docs in `/docs` folder
- ✅ **Database Integration**: Complete user management system
- ✅ **Cross-Device Sync**: Session data persistence
- ✅ **Security Features**: Password recovery without email

---

*For the latest updates, check the individual documentation files or the project repository.*