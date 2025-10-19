/**
 * Register Page Component
 * Modern Vue.js component for user registration
 */

export default {
  name: 'RegisterPage',
  template: `
    <div class="auth-background d-flex align-center">
      <v-container>
        <!-- Back to Home Button -->
        <v-row class="mb-4">
          <v-col cols="12" class="text-center">
            <v-btn
              outlined
              color="white"
              @click="$emit('navigate-to-page', 'start')"
              class="home-back-btn"
            >
              <v-icon left>mdi-home</v-icon>
              Back to Home
            </v-btn>
          </v-col>
        </v-row>
        
        <v-row justify="center">
          <v-col cols="12" sm="8" md="6" lg="4">
            <v-card class="auth-card" elevation="24">
              <!-- Header -->
              <v-card-title class="auth-header white--text justify-center py-8">
                <div class="text-center">
                  <v-icon size="64" color="white" class="mb-4">mdi-account-plus</v-icon>
                  <h3 class="white--text mb-2">Create Account</h3>
                  <p class="white--text mb-0">Join ODM AutoAssess today</p>
                </div>
              </v-card-title>
              
              <v-card-text class="pa-6">
                <!-- Flash messages removed - using main app snackbar instead -->
                
                <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
                  <v-row>
                    <v-col cols="12" md="6">
                      <v-text-field
                        v-model="form.username"
                        label="Username *"
                        prepend-icon="mdi-account"
                        outlined
                        dense
                        color="primary"
                        :rules="[rules.required, rules.minLength(3)]"
                        :error="fieldErrors.username"
                        :error-messages="errorMessages.username"
                        hint="At least 3 characters"
                        persistent-hint
                        class="mb-4"
                        @input="clearFieldError('username')"
                      ></v-text-field>
                    </v-col>
                    <v-col cols="12" md="6">
                      <v-text-field
                        v-model="form.email"
                        label="Email Address *"
                        prepend-icon="mdi-email"
                        type="email"
                        outlined
                        dense
                        color="primary"
                        :rules="[rules.required, rules.email]"
                        :error="fieldErrors.email"
                        :error-messages="errorMessages.email"
                        hint="We'll never share your email"
                        persistent-hint
                        class="mb-4"
                        @input="clearFieldError('email')"
                      ></v-text-field>
                    </v-col>
                  </v-row>
                  
                  <v-row>
                    <v-col cols="12" md="6">
                      <v-text-field
                        v-model="form.password"
                        label="Password *"
                        prepend-icon="mdi-lock"
                        :type="showPassword ? 'text' : 'password'"
                        outlined
                        dense
                        color="primary"
                        :rules="[rules.required, rules.minLength(6)]"
                        :error="fieldErrors.password"
                        :error-messages="errorMessages.password"
                        hint="At least 6 characters"
                        persistent-hint
                        class="mb-4"
                        @input="clearFieldError('password')"
                      >
                        <template v-slot:append>
                          <v-tooltip bottom max-width="300">
                            <template v-slot:activator="{ on }">
                              <v-icon
                                v-on="on"
                                :color="showPassword ? 'primary' : 'grey lighten-1'"
                                @click="showPassword = !showPassword"
                                style="cursor: pointer;"
                                size="18"
                              >
                                {{ showPassword ? 'mdi-eye-off' : 'mdi-eye' }}
                              </v-icon>
                            </template>
                            <span>{{ showPassword ? 'Hide password' : 'Show password' }}</span>
                          </v-tooltip>
                        </template>
                      </v-text-field>
                      
                      <!-- Password Strength Indicator -->
                      <div v-if="form.password" class="password-strength-container mb-4">
                        <div class="d-flex align-center mb-1">
                          <span class="text-caption mr-2">Password Strength:</span>
                          <v-chip 
                            small 
                            :color="passwordStrengthColor" 
                            text-color="white"
                            class="password-strength-chip"
                          >
                            {{ passwordStrengthText }}
                          </v-chip>
                        </div>
                        <v-progress-linear
                          :value="passwordStrengthPercentage"
                          :color="passwordStrengthColor"
                          height="8"
                          rounded
                          class="password-strength-bar"
                        ></v-progress-linear>
                        <div class="password-requirements text-caption mt-1">
                          <div class="d-flex flex-wrap">
                            <span :class="{ 'text-success': form.password.length >= 8 }" class="mr-3">
                              <v-icon size="12" :color="form.password.length >= 8 ? 'success' : 'grey'" class="mr-1">mdi-check</v-icon>
                              8+ characters
                            </span>
                            <span :class="{ 'text-success': /[A-Z]/.test(form.password) }" class="mr-3">
                              <v-icon size="12" :color="/[A-Z]/.test(form.password) ? 'success' : 'grey'" class="mr-1">mdi-check</v-icon>
                              Uppercase
                            </span>
                            <span :class="{ 'text-success': /[a-z]/.test(form.password) }" class="mr-3">
                              <v-icon size="12" :color="/[a-z]/.test(form.password) ? 'success' : 'grey'" class="mr-1">mdi-check</v-icon>
                              Lowercase
                            </span>
                            <span :class="{ 'text-success': /[0-9]/.test(form.password) }" class="mr-3">
                              <v-icon size="12" :color="/[0-9]/.test(form.password) ? 'success' : 'grey'" class="mr-1">mdi-check</v-icon>
                              Number
                            </span>
                            <span :class="{ 'text-success': /[^A-Za-z0-9]/.test(form.password) }">
                              <v-icon size="12" :color="/[^A-Za-z0-9]/.test(form.password) ? 'success' : 'grey'" class="mr-1">mdi-check</v-icon>
                              Special char
                            </span>
                          </div>
                        </div>
                      </div>
                    </v-col>
                    <v-col cols="12" md="6">
                      <v-text-field
                        v-model="form.confirm_password"
                        label="Confirm Password *"
                        prepend-icon="mdi-lock-check"
                        :type="showPassword ? 'text' : 'password'"
                        outlined
                        dense
                        color="primary"
                        :rules="[rules.required, rules.passwordMatch]"
                        :error="fieldErrors.confirm_password"
                        :error-messages="errorMessages.confirm_password"
                        class="mb-4"
                        @input="clearFieldError('confirm_password')"
                      >
                        <template v-slot:append>
                          <v-tooltip bottom>
                            <template v-slot:activator="{ on }">
                              <v-icon
                                v-on="on"
                                :color="showPassword ? 'primary' : 'grey lighten-1'"
                                @click="showPassword = !showPassword"
                                style="cursor: pointer;"
                                size="18"
                              >
                                {{ showPassword ? 'mdi-eye-off' : 'mdi-eye' }}
                              </v-icon>
                            </template>
                            <span>{{ showPassword ? 'Hide password' : 'Show password' }}</span>
                          </v-tooltip>
                        </template>
                      </v-text-field>
                    </v-col>
                  </v-row>
                  
                  <v-select
                    v-model="form.security_question"
                    :items="securityQuestions"
                    label="Security Question *"
                    prepend-icon="mdi-help-circle"
                    outlined
                    dense
                    color="primary"
                    :rules="[rules.required]"
                    :error="fieldErrors.security_question"
                    :error-messages="errorMessages.security_question"
                    hint="Used for password recovery"
                    persistent-hint
                    class="mb-4"
                    @change="clearFieldError('security_question')"
                  >
                    <template v-slot:append>
                      <v-tooltip bottom max-width="300">
                        <template v-slot:activator="{ on }">
                          <v-icon v-on="on" color="grey lighten-1" size="18">mdi-help-circle-outline</v-icon>
                        </template>
                        <span>This question helps you recover your password if you forget it. Choose a question with an answer you'll remember.</span>
                      </v-tooltip>
                    </template>
                  </v-select>
                  
                  <v-text-field
                    v-model="form.security_answer"
                    label="Security Answer *"
                    prepend-icon="mdi-key"
                    outlined
                    dense
                    color="primary"
                    :rules="[rules.required, rules.minLength(2)]"
                    :error="fieldErrors.security_answer"
                    :error-messages="errorMessages.security_answer"
                    hint="Keep this answer safe - you'll need it to recover your password"
                    persistent-hint
                    class="mb-4"
                    @input="clearFieldError('security_answer')"
                  ></v-text-field>
                  
                  <v-btn
                    type="submit"
                    color="success"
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
                      Creating Account...
                    </template>
                    <template v-else>
                      <v-icon left>mdi-account-plus</v-icon>
                      Create Account
                    </template>
                  </v-btn>
                  
                  <v-btn
                    color="primary"
                    large
                    block
                    outlined
                    @click="$emit('navigate', 'login')"
                  >
                    <v-icon left>mdi-login</v-icon>
                    Already have an account? Sign In
                  </v-btn>
                </v-form>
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
                <h3 class="success-title mb-2">Account Created!</h3>
                <p class="success-message">Welcome to ODM AutoAssess. Redirecting to login...</p>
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
      showSuccessAnimation: false,
      form: {
        username: '',
        email: '',
        password: '',
        confirm_password: '',
        security_question: '',
        security_answer: ''
      },

      securityQuestions: [
        "What was the name of your first pet?",
        "What was your mother's maiden name?",
        "What city were you born in?",
        "What was the name of your first school?",
        "What was your childhood nickname?",
        "What is your favorite book?",
        "What was the make of your first car?",
        "What is your favorite movie?",
        "What was the name of your best friend in childhood?",
        "What street did you grow up on?"
      ],
      rules: {
        required: value => !!value || 'This field is required',
        minLength: min => value => (value && value.length >= min) || `At least ${min} characters required`,
        email: value => !value || /.+@.+\..+/.test(value) || 'Valid email format required',
        passwordMatch: value => value === this.form.password || 'Passwords must match'
      },
      fieldErrors: {
        username: false,
        email: false,
        password: false,
        confirm_password: false,
        security_question: false,
        security_answer: false
      },
      errorMessages: {
        username: '',
        email: '',
        password: '',
        confirm_password: '',
        security_question: '',
        security_answer: ''
      }
    };
  },
  data() {
    return {
      valid: false,
      loading: false,
      showSuccessAnimation: false,
      showPassword: false,
      form: {
        username: '',
        email: '',
        password: '',
        confirm_password: '',
        security_question: '',
        security_answer: ''
      },

      securityQuestions: [
        "What was the name of your first pet?",
        "What was your mother's maiden name?",
        "What city were you born in?",
        "What was the name of your first school?",
        "What was your childhood nickname?",
        "What is your favorite book?",
        "What was the make of your first car?",
        "What is your favorite movie?",
        "What was the name of your best friend in childhood?",
        "What street did you grow up on?"
      ],
      rules: {
        required: value => !!value || 'This field is required',
        minLength: min => value => (value && value.length >= min) || `At least ${min} characters required`,
        email: value => !value || /.+@.+\..+/.test(value) || 'Valid email format required',
        passwordMatch: value => value === this.form.password || 'Passwords must match'
      },
      fieldErrors: {
        username: false,
        email: false,
        password: false,
        confirm_password: false,
        security_question: false,
        security_answer: false
      },
      errorMessages: {
        username: '',
        email: '',
        password: '',
        confirm_password: '',
        security_question: '',
        security_answer: ''
      }
    };
  },
  computed: {
    passwordStrength() {
      const password = this.form.password;
      if (!password) return 0;
      
      let strength = 0;
      if (password.length >= 8) strength++;
      if (/[A-Z]/.test(password)) strength++;
      if (/[a-z]/.test(password)) strength++;
      if (/[0-9]/.test(password)) strength++;
      if (/[^A-Za-z0-9]/.test(password)) strength++;
      return strength;
    },
    passwordStrengthText() {
      const levels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
      return levels[this.passwordStrength - 1] || 'Very Weak';
    },
    passwordStrengthColor() {
      const colors = ['error', 'warning', 'orange', 'info', 'success'];
      return colors[this.passwordStrength - 1] || 'error';
    },
    passwordStrengthPercentage() {
      return (this.passwordStrength / 5) * 100;
    }
  },
  methods: {
    async submitForm() {
      if (!this.$refs.form.validate()) {
        return;
      }
      
      this.loading = true;
      
      try {
        const response = await fetch('/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(this.form)
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          // Clear any previous errors
          this.clearAllErrors();
          
          // Show success animation
          this.showSuccessAnimation = true;
          
          // Stop loading immediately
          this.loading = false;
          
          this.$emit('show-snackbar', 'Account created successfully! Please sign in.', 'success');
          setTimeout(() => {
            this.$emit('navigate', 'login');
          }, 2000);
        } else {
          // Handle specific registration errors
          this.handleRegistrationError(data);
        }
      } catch (error) {
        console.error('Registration error:', error);
        
        // Stop loading
        this.loading = false;
        
        this.$emit('show-snackbar', 'An error occurred during registration', 'error');
      } finally {
        this.loading = false;
      }
    },
    handleRegistrationError(data) {
      const errorMessage = data.message || 'Registration failed';
      
      // Stop loading
      this.loading = false;
      
      // Clear previous errors
      this.clearAllErrors();
      
      // Handle specific error scenarios
      if (errorMessage.toLowerCase().includes('username') && errorMessage.toLowerCase().includes('already exists')) {
        this.fieldErrors.username = true;
        this.errorMessages.username = 'This username is already taken. Please choose a different one.';
        this.$emit('show-snackbar', 'Username already exists. Please choose a different username.', 'warning');
      } else if (errorMessage.toLowerCase().includes('email') && errorMessage.toLowerCase().includes('already exists')) {
        this.fieldErrors.email = true;
        this.errorMessages.email = 'This email is already registered. Try logging in instead.';
        this.$emit('show-snackbar', 'Email already registered. Please try logging in or use password recovery.', 'warning');
      } else if (errorMessage.toLowerCase().includes('password') && errorMessage.toLowerCase().includes('weak')) {
        this.fieldErrors.password = true;
        this.errorMessages.password = 'Password is too weak. Please use a stronger password.';
        this.$emit('show-snackbar', 'Password is too weak. Please check the password requirements above.', 'error');
      } else if (errorMessage.toLowerCase().includes('password') && errorMessage.toLowerCase().includes('match')) {
        this.fieldErrors.confirm_password = true;
        this.errorMessages.confirm_password = 'Passwords do not match. Please re-enter your password.';
        this.$emit('show-snackbar', 'Passwords do not match. Please check and try again.', 'error');
      } else if (errorMessage.toLowerCase().includes('security')) {
        this.fieldErrors.security_answer = true;
        this.errorMessages.security_answer = 'Security answer is required for password recovery.';
        this.$emit('show-snackbar', 'Please provide a security answer for password recovery.', 'warning');
      } else {
        // Generic error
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
        email: false,
        password: false,
        confirm_password: false,
        security_question: false,
        security_answer: false
      };
      this.errorMessages = {
        username: '',
        email: '',
        password: '',
        confirm_password: '',
        security_question: '',
        security_answer: ''
      };
    }
  }
};