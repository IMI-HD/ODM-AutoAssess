/**
 * Auth Page Component
 * Main component that handles authentication routing and state
 */

import LoginPage from './LoginPage.js';
import RegisterPage from './RegisterPage.js';
import ForgotPasswordPage from './ForgotPasswordPage.js';
import ResetPasswordPage from './ResetPasswordPage.js';
import ProfilePage from './ProfilePage.js';

export default {
  name: 'AuthPage',
  components: {
    LoginPage,
    RegisterPage,
    ForgotPasswordPage,
    ResetPasswordPage,
    ProfilePage
  },
  props: {
    initialPage: {
      type: String,
      default: 'login'
    },
    user: {
      type: Object,
      default: null
    },
    projects: {
      type: Array,
      default: () => []
    }
  },
  template: `
    <div class="auth-page">
      <!-- Login Component -->
      <login-page
        v-if="currentAuthPage === 'login'"
        @navigate="handleNavigation"
        @navigate-to-page="handleNavigateToPage"
        @login-success="handleLoginSuccess"
        @show-snackbar="handleShowSnackbar"
      />
      
      <!-- Register Component -->
      <register-page
        v-else-if="currentAuthPage === 'register'"
        @navigate="handleNavigation"
        @navigate-to-page="handleNavigateToPage"
        @show-snackbar="handleShowSnackbar"
      />
      
      <!-- Forgot Password Component -->
      <forgot-password-page
        v-else-if="currentAuthPage === 'forgot-password'"
        @navigate="handleNavigation"
        @navigate-to-page="handleNavigateToPage"
        @show-snackbar="handleShowSnackbar"
      />
      
      <!-- Reset Password Component -->
      <reset-password-page
        v-else-if="currentAuthPage === 'reset-password'"
        :username="resetPasswordData.username"
        :security-question="resetPasswordData.securityQuestion"
        @navigate="handleNavigation"
        @navigate-to-page="handleNavigateToPage"
        @show-snackbar="handleShowSnackbar"
      />
      
      <!-- Profile Component -->
      <profile-page
        v-else-if="currentAuthPage === 'profile'"
        :user="user"
        :projects="projects"
        @navigate="handleNavigation"
        @navigate-to-page="handleNavigateToPage"
        @go-dashboard="handleGoToDashboard"
        @show-snackbar="handleShowSnackbar"
        @refresh-projects="handleRefreshProjects"
      />
    </div>
  `,
  data() {
    return {
      currentAuthPage: this.initialPage,
      resetPasswordData: {
        username: '',
        securityQuestion: ''
      }
    };
  },
  methods: {
    handleNavigation(page, data = null) {
      this.currentAuthPage = page;
      
      // Handle special case for reset password
      if (page === 'reset-password' && data) {
        this.resetPasswordData = data;
      }
    },
    
    handleLoginSuccess(userData) {
      // Emit event to parent component with user data
      this.$emit('login-success', userData);
    },
    
    handleGoToDashboard() {
      // Emit event to parent to navigate back to main app
      this.$emit('go-dashboard');
    },
    
    handleShowSnackbar(message, type) {
      // Pass snackbar event through to main app
      this.$emit('show-snackbar', message, type);
    },
    
    handleNavigateToPage(page) {
      // Emit event to parent to navigate to a specific page (like 'start' for home)
      this.$emit('navigate-to-page', page);
    },

    handleRefreshProjects() {
      // Emit event to parent to refresh projects list
      this.$emit('refresh-projects');
    }
  },
  
  // Add CSS styles
  mounted() {
    // Add auth page styles to document head if not already present
    if (!document.getElementById('auth-page-styles')) {
      const style = document.createElement('style');
      style.id = 'auth-page-styles';
      style.textContent = `
        .auth-background {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          z-index: 1500;
          margin: 0 !important;
          padding: 20px;
          box-sizing: border-box;
        }
        .auth-card {
          max-width: 520px;
          border-radius: 20px !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2) !important;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .profile-card {
          max-width: 900px;
          border-radius: 20px !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2) !important;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .auth-header, .profile-header {
          background: linear-gradient(45deg, #667eea, #764ba2);
          border-radius: 20px 20px 0 0 !important;
          color: white;
        }
        .user-avatar {
          width: 80px;
          height: 80px;
          background: rgba(255, 255, 255, 0.2);
          margin: 0 auto 1rem;
          font-size: 2rem;
          color: white;
        }
        .stat-card {
          text-align: center;
        }
        .stat-number {
          font-size: 2rem;
          font-weight: bold;
          color: #667eea;
        }
        .project-item {
          border-bottom: 1px solid #e0e0e0;
        }
        .project-item:last-child {
          border-bottom: none;
        }
        .project-name {
          font-weight: 600;
          color: #667eea;
        }
        .security-question-box {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
          border-left: 4px solid #667eea;
          padding: 16px;
          margin-bottom: 24px;
          border-radius: 8px;
          border: 1px solid rgba(102, 126, 234, 0.2);
        }
        .home-back-btn {
          background: rgba(255, 255, 255, 0.1) !important;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.3) !important;
          color: white !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border-radius: 12px !important;
          text-transform: none !important;
          font-weight: 500 !important;
        }
        .home-back-btn:hover {
          background: rgba(255, 255, 255, 0.2) !important;
          border-color: rgba(255, 255, 255, 0.5) !important;
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }
        .home-back-btn .v-icon {
          color: white !important;
        }
      `;
      document.head.appendChild(style);
    }
  }
};