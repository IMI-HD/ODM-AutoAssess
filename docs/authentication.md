# User Authentication & Database Integration

This document covers the user authentication system and database integration in ODM AutoAssess.

## Overview

This implementation adds a robust user authentication and database-backed data management system, solving the problem of session-based data loss when users switch devices.

## Key Features

### 🔐 User Authentication
- **User Registration**: Secure account creation with username/password
- **Login System**: Persistent sessions that work across devices
- **Password Recovery**: Security question-based password reset (no email required)
- **Session Management**: Automatic session validation and cleanup

### 🗄️ Database Integration
- **SQLite Database**: No external database server required
- **Cross-Device Data Sync**: Access your work from any device
- **Persistent Storage**: All user data, projects, and sessions stored in database
- **Backward Compatibility**: Existing session-based functionality still works

### 🛡️ Security Features
- **Password Hashing**: SHA-256 password encryption
- **Session Tokens**: Secure token-based authentication
- **Security Questions**: Alternative to email-based password recovery
- **Session Expiration**: Configurable session timeouts
- **Remember Me**: Optional extended sessions (30 days)

## Database Schema

### Users Table
- User credentials and profile information
- Security questions for password recovery
- Account status and timestamps

### User Sessions Table
- Active session management
- Device tracking
- Automatic cleanup of expired sessions

### User Data Table
- Stores all user application data
- Replaces file-based session storage
- JSON data type support

### Projects Table
- Organize user work into projects
- Track ODM files and metadata
- Project-specific data storage

## Installation & Setup

### 1. Run Database Setup
```bash
python setup_database.py
```

This will:
- Initialize the SQLite database
- Create all required tables
- **Securely set up admin credentials** (see [Setup Guide](../setup.md#️-set-up-the-database) for details)

**Security Features:**
- Option to use environment variables for credentials
- Interactive credential setup with secure password generation
- No hardcoded default passwords in the codebase

⚠️ **Important**: Always change the admin password after first login!

### 2. Start the Application
```bash
python web_app/wsgi.py
```
or
```bash
python web_app/run.py
```

## New Authentication Flow

### For New Users
1. Visit the application URL
2. Click "Sign Up" to create an account
3. Fill in registration form with:
   - Username (minimum 3 characters)
   - Password (minimum 6 characters)
   - Email (optional - for future features)
   - Security question and answer
4. Login with your credentials

### For Existing Users (Migration)
1. Register a new account
2. Your existing session data will be automatically migrated to your account
3. You can now access your data from any device

### Password Recovery
1. Click "Forgot Password?" on login page
2. Enter your username
3. Answer your security question
4. Set a new password

## Technical Implementation

### File Structure
```
web_app/
├── app/
│   ├── models.py              # Database models and operations
│   ├── auth.py                # Authentication utilities
│   ├── auth_routes.py         # Authentication routes
│   └── main/routes.py         # Updated main routes with auth
├── templates/
│   └── auth/                  # Authentication templates
│       ├── login.html
│       ├── register.html
│       ├── forgot_password.html
│       ├── reset_password.html
│       └── profile.html
└── app_database.db           # SQLite database file
```

### Database Integration
- **User Folder Management**: Each user gets a folder based on their database ID
- **Data Persistence**: All session data is automatically saved to database
- **Cross-Device Sync**: Data loads from database when user logs in
- **File System**: Still maintains file-based storage for backward compatibility

### Authentication Integration
- **Login Required**: Main routes now require authentication
- **Automatic Redirects**: Unauthenticated users redirected to login
- **Session Migration**: Existing session data automatically migrated to user accounts
- **User Context**: Current user information available in all routes

## Security Considerations

### Password Security
- Passwords are hashed using SHA-256
- No plain text passwords stored in database
- Security questions provide alternative recovery method

### Session Security
- Unique session tokens for each login
- Configurable session expiration
- Automatic cleanup of expired sessions
- Device tracking for security monitoring

### Data Security
- User data isolated per account
- File system permissions maintained
- Database queries use parameterized statements

## User Interface Updates

### Navigation Bar
- User name display in top-right corner
- Quick access to profile and logout
- Visual indicators for authentication status

### Profile Page
- View account information
- Project management
- Account actions (logout, clear data)
- Statistics display

### Authentication Pages
- Modern, responsive design
- Clear error messaging
- Progressive enhancement with JavaScript
- Bootstrap 5 styling

## Migration Guide

### From Session-Based to Database-Based
1. **Automatic Migration**: When users first log in, their existing session data is automatically migrated to their database account
2. **Backward Compatibility**: The system continues to use session storage as a cache while also saving to database
3. **Gradual Transition**: Users can continue working normally while the system operates in hybrid mode

### Data Location Changes
- **Before**: Data stored in temporary folders based on session UUID
- **After**: Data stored in folders based on database user ID
- **Benefit**: Persistent data across sessions and devices

## Configuration Options

### Session Configuration
```python
# In app/config.py
PERMANENT_SESSION_LIFETIME = timedelta(days=30)  # Remember me duration
SESSION_COOKIE_SECURE = True                     # HTTPS only
SESSION_COOKIE_HTTPONLY = True                   # XSS protection
```

### Database Configuration
```python
# Database path (default: web_app/app_database.db)
DATABASE_PATH = os.path.join(os.path.dirname(__file__), 'app_database.db')
```

## API Changes

### New Authentication Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/profile` - User profile page
- `POST /auth/forgot-password` - Password recovery step 1
- `POST /auth/reset-password` - Password recovery step 2
- `GET /auth/check-auth` - Session validation (AJAX)

### Updated Main Endpoints
- All main routes now require authentication
- Automatic user context injection
- Database-backed data storage

## Error Handling

### Authentication Errors
- Invalid credentials: Clear error messages
- Session expiration: Automatic redirect to login
- Account lockout: (Future feature)

### Database Errors
- Connection issues: Graceful fallback to session storage
- Data corruption: Error logging and user notification
- Migration errors: Detailed logging for troubleshooting

## Future Enhancements

### Planned Features
1. **Email Integration**: Email-based password recovery
2. **User Roles**: Admin, user, and guest roles
3. **Project Sharing**: Share projects between users
4. **Audit Logging**: Track user actions and changes
5. **Data Export**: Export user data for backup
6. **Account Deletion**: GDPR-compliant account removal

### Performance Optimizations
1. **Connection Pooling**: Improve database performance
2. **Caching**: Redis-based session caching
3. **Indexing**: Database query optimization
4. **Compression**: Compress stored data

## Troubleshooting

### Common Issues

#### Database Not Found
**Problem**: `sqlite3.OperationalError: no such table: users`
**Solution**: Run `python setup_database.py` to initialize the database

#### Permission Errors
**Problem**: Cannot write to database file
**Solution**: Ensure write permissions to the `web_app` directory

#### Session Issues
**Problem**: Users getting logged out frequently
**Solution**: Check session configuration and database connectivity

#### Migration Problems
**Problem**: Old session data not migrating
**Solution**: Check logs for migration errors, ensure database is writable

### Debugging
```python
# Enable debug logging
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Log Files
- Application logs: `data/user_<id>/logs/log_file.log`
- Database operations: Check console output
- Authentication events: Logged to main application log

## Support

### Documentation
- This document covers all authentication features
- Code is extensively documented with docstrings
- Error messages provide clear guidance

### Getting Help
1. Check the troubleshooting section above
2. Review log files for error details
3. Ensure database setup was completed successfully
4. Verify file system permissions

## Conclusion

This authentication system provides a robust foundation for multi-user, cross-device access to ODM AutoAssess while maintaining backward compatibility with existing functionality. The database integration ensures data persistence and enables future enhancements like project sharing and advanced user management.