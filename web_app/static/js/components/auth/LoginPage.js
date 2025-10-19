/**
 * Login Page Component
 * Modern Vue.js component for user authentication
 */

export default {
  name: 'LoginPage',
  template: `
    <div class="auth-background d-flex align-center">
      <v-container>
        <v-row justify="center">
          <v-col cols="12" sm="8" md="6" lg="4">
            <v-card class="auth-card elevation-12">
              <!-- Auth Header -->
              <v-card-title class="auth-header pa-6 text-center justify-center">
                <div>
                  <v-icon size="48" color="white" class="mb-4">mdi-login</v-icon>
                  <h3 class="white--text mb-2">Welcome Back</h3>
                  <p class="white--text mb-0">Sign in to your account</p>
                </div>
              </v-card-title>
              
              <v-card-text class="pa-6">
                <!-- Flash messages removed - using main app snackbar instead -->
                
                <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
                  <v-text-field
                    v-model="form.username"
                    label="Username or Email"
                    prepend-icon="mdi-account"
                    outlined
                    required
                    :rules="[rules.required]"
                    :error="fieldErrors.username"
                    :error-messages="errorMessages.username"
                    class="mb-4"
                    @input="clearFieldError('username')"
                  >
                    <template v-slot:append>
                      <v-tooltip bottom>
                        <template v-slot:activator="{ on }">
                          <v-icon v-on="on" color="grey lighten-1" size="18">mdi-help-circle-outline</v-icon>
                        </template>
                        <span>Use your registered username or email address</span>
                      </v-tooltip>
                    </template>
                  </v-text-field>
                  
                  <v-text-field
                    v-model="form.password"
                    label="Password"
                    :type="showPassword ? 'text' : 'password'"
                    prepend-icon="mdi-lock"
                    outlined
                    required
                    :rules="[rules.required]"
                    :error="fieldErrors.password"
                    :error-messages="errorMessages.password"
                    class="mb-4"
                    @input="clearFieldError('password')"
                  >
                    <template v-slot:append>
                      <v-tooltip bottom>
                        <template v-slot:activator="{ on }">
                          <v-icon
                            v-on="on"
                            :color="showPassword ? 'primary' : 'grey'"
                            @click="showPassword = !showPassword"
                            style="cursor: pointer;"
                          >
                            {{ showPassword ? 'mdi-eye-off' : 'mdi-eye' }}
                          </v-icon>
                        </template>
                        <span>{{ showPassword ? 'Hide password' : 'Show password' }}</span>
                      </v-tooltip>
                    </template>
                  </v-text-field>
                    <template v-slot:append>
                      <v-tooltip bottom>
                        <template v-slot:activator="{ on }">
                          <v-icon v-on="on" color="grey lighten-1" size="18">mdi-help-circle-outline</v-icon>
                        </template>
                        <span>Enter your account password</span>
                      </v-tooltip>
                    </template>
                  </v-text-field>
                  
                  <v-checkbox
                    v-model="form.remember_me"
                    label="Remember me"
                    color="primary"
                    class="mb-4"
                  ></v-checkbox>
                  
                  <v-btn
                    type="submit"
                    color="primary"
                    large
                    block
                    :loading="loading"
                    :disabled="loading || !valid"
                    class="mb-3"
                  >
                    <template v-if="loading">
                      <v-progress-circular
                        indeterminate
                        size="20"
                        class="mr-2"
                      ></v-progress-circular>
                      Signing in...
                    </template>
                    <template v-else>
                      <v-icon left>mdi-login</v-icon>
                      Sign In
                    </template>
                  </v-btn>
                  
                  <v-btn
                    color="secondary"
                    large
                    block
                    outlined
                    @click="$emit('navigate', 'register')"
                    class="mb-4"
                  >
                    <v-icon left>mdi-account-plus</v-icon>
                    Create Account
                  </v-btn>
                </v-form>
                
                <div class="text-center">
                  <a @click="$emit('navigate', 'forgot-password')" class="primary--text text-decoration-none">
                    <v-icon size="16">mdi-help-circle</v-icon>
                    Forgot your password?
                  </a>
                  <div v-if="showForgotPassword" class="mt-2">
                    <v-chip small color="warning" text-color="white">
                      <v-icon left small>mdi-alert-circle</v-icon>
                      Having trouble? Try resetting your password
                    </v-chip>
                  </div>
                </div>
              </v-card-text>
            </v-card>
            
            <!-- Success Animation Overlay -->
            <v-overlay
              v-if="showSuccessAnimation"
              absolute
              opacity="0.9"
              class="success-overlay"
            >
              <v-card
                class="success-card text-center pa-6"
                elevation="12"
              >
                <v-icon
                  size="64"
                  color="success"
                  class="success-icon mb-4"
                >
                  mdi-check-circle
                </v-icon>
                <h3 class="success-title mb-2">Welcome Back!</h3>
                <p class="success-message">Login successful. Redirecting...</p>
              </v-card>
            </v-overlay>
            
            <!-- Back to Home Button -->
            <div class="text-center mt-4">
              <v-btn
                outlined
                color="white"
                @click="$emit('navigate-to-page', 'start')"
                class="home-back-btn"
              >
                <v-icon left>mdi-home</v-icon>
                Back to Home
              </v-btn>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </div>
  `,
  data() {
    return {
      valid: false,
      loading: false,
      form: {
        username: '',
        password: '',
        remember_me: false
      },
      rules: {
        required: value => !!value || 'This field is required'
      },
      fieldErrors: {
        username: false,
        password: false
      },
      errorMessages: {
        username: '',
        password: ''
      },
      showForgotPassword: false,
      showSuccessAnimation: false,
      showPassword: false
    };
  },
  methods: {
    async submitForm() {
      if (!this.$refs.form.validate()) {
        console.log('Form validation failed');
        return;
      }
      
      this.loading = true;
      console.log('Starting login request with data:', this.form);
      
      // Real authentication with backend API
      try {
        console.log('Making fetch request to /auth/login');
        const response = await fetch('/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(this.form)
        });
        
        console.log('Response received, status:', response.status);
        const data = await response.json();
        console.log('Parsed response data:', data);
        
        if (data.status === 'success') {
          // Clear any previous errors
          this.clearAllErrors();
          
          // Show success animation
          this.showSuccessAnimation = true;
          
          // Stop loading immediately
          this.loading = false;
          
          // Use user data from backend response
          const userData = data.user || {
            username: this.form.username,
            email: this.form.username.includes('@') ? this.form.username : `${this.form.username}@example.com`
          };
          
          // Show success message from backend
          this.$emit('show-snackbar', data.message, 'success');
          
          // Emit success event to parent with user data after animation
          setTimeout(() => {
            this.$emit('login-success', userData);
          }, 1500);
        } else {
          // Handle specific error cases
          this.handleLoginError(data);
        }
      } catch (error) {
        console.error('Login error:', error);
        
        // Stop loading
        this.loading = false;
        
        // Show user-friendly error message for network/server issues
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
          this.$emit('show-snackbar', 'Unable to connect to server. Please check your internet connection and try again.', 'error');
        } else {
          this.$emit('show-snackbar', 'An error occurred during login. Please try again.', 'error');
        }
      } finally {
        // Ensure loading is always reset
        this.loading = false;
      }
    },
    handleLoginError(data) {
      const errorMessage = data.message || 'Login failed';
      console.log('Handling login error:', errorMessage);
      
      // Stop loading
      this.loading = false;
      
      // Clear previous errors
      this.clearAllErrors();
      
      // Handle specific error scenarios
      if (errorMessage.toLowerCase().includes('invalid username or password')) {
        // Generic invalid credentials - show on both fields
        this.fieldErrors.username = true;
        this.fieldErrors.password = true;
        this.errorMessages.username = 'Invalid username or password';
        this.errorMessages.password = 'Invalid username or password';
        this.showForgotPassword = true;
        this.$emit('show-snackbar', 'Invalid username or password. Please check your credentials.', 'error');
      } else if (errorMessage.toLowerCase().includes('username') || errorMessage.toLowerCase().includes('user not found')) {
        this.fieldErrors.username = true;
        this.errorMessages.username = 'Username not found. Please check your spelling or create a new account.';
        this.showForgotPassword = true;
        this.$emit('show-snackbar', 'Username not found. Please check your spelling or create a new account.', 'warning');
      } else if (errorMessage.toLowerCase().includes('password') || errorMessage.toLowerCase().includes('invalid')) {
        this.fieldErrors.password = true;
        this.errorMessages.password = 'Incorrect password. Please try again.';
        this.showForgotPassword = true;
        this.$emit('show-snackbar', 'Incorrect password. Forgot your password? Use the "Forgot Password" link below.', 'error');
      } else if (errorMessage.toLowerCase().includes('attempts') || errorMessage.toLowerCase().includes('locked')) {
        this.fieldErrors.password = true;
        this.errorMessages.password = 'Too many failed attempts. Please wait before trying again.';
        this.$emit('show-snackbar', 'Account temporarily locked due to too many failed attempts.', 'error');
      } else {
        // Generic error
        console.log('Using generic error handling for:', errorMessage);
        this.$emit('show-snackbar', errorMessage, 'error');
      }
    },
    clearFieldError(field) {
      this.fieldErrors[field] = false;
      this.errorMessages[field] = '';
    },
    clearAllErrors() {
      this.fieldErrors = {
        username: false,
        password: false
      };
      this.errorMessages = {
        username: '',
        password: ''
      };
    }
  }
};