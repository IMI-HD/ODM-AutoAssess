/**
 * Reset Password Page Component
 * Modern Vue.js component for password reset with security question
 */

export default {
  name: 'ResetPasswordPage',
  props: {
    username: {
      type: String,
      required: true
    },
    securityQuestion: {
      type: String,
      required: true
    }
  },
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
            <v-card class="auth-card elevation-12">
              <!-- Auth Header -->
              <v-card-title class="auth-header pa-6 text-center justify-center">
                <div>
                  <v-icon size="48" color="white" class="mb-4">mdi-key</v-icon>
                  <h3 class="white--text mb-2">Reset Password</h3>
                  <p class="white--text mb-0">Answer your security question</p>
                </div>
              </v-card-title>
              
              <v-card-text class="pa-6">
                <!-- Flash messages removed - using main app snackbar instead -->
                
                <div class="security-question-box mb-6">
                  <div class="d-flex align-center mb-2">
                    <v-icon color="primary" class="mr-2">mdi-help-circle</v-icon>
                    <strong>Security Question:</strong>
                  </div>
                  <em class="text--secondary">{{ securityQuestion }}</em>
                </div>
                
                <v-form ref="form" v-model="valid" @submit.prevent="resetPassword">
                  <v-text-field
                    v-model="formData.security_answer"
                    label="Your Answer"
                    prepend-icon="mdi-lock-open"
                    outlined
                    required
                    :rules="[rules.required]"
                    hint="Enter the answer to your security question"
                    persistent-hint
                    class="mb-4"
                  ></v-text-field>
                  
                  <v-text-field
                    v-model="formData.new_password"
                    label="New Password"
                    prepend-icon="mdi-lock"
                    type="password"
                    outlined
                    required
                    :rules="passwordRules"
                    hint="At least 6 characters long"
                    persistent-hint
                    class="mb-4"
                  ></v-text-field>
                  
                  <v-text-field
                    v-model="formData.confirm_password"
                    label="Confirm New Password"
                    prepend-icon="mdi-lock"
                    type="password"
                    outlined
                    required
                    :rules="confirmPasswordRules"
                    class="mb-6"
                  ></v-text-field>
                  
                  <v-btn
                    type="submit"
                    color="primary"
                    large
                    block
                    :loading="loading"
                    :disabled="!valid"
                    class="mb-3"
                  >
                    <v-icon left>mdi-check</v-icon>
                    Reset Password
                  </v-btn>
                  
                  <v-btn
                    color="secondary"
                    large
                    block
                    outlined
                    @click="$emit('navigate', 'login')"
                    class="mb-4"
                  >
                    <v-icon left>mdi-arrow-left</v-icon>
                    Back to Login
                  </v-btn>
                </v-form>
                
                <div class="text-center">
                  <span class="text--secondary">Remember your password?</span>
                  <a @click="$emit('navigate', 'login')" class="primary--text text-decoration-none ml-1">
                    <v-icon size="16">mdi-login</v-icon>
                    Sign In
                  </a>
                </div>
              </v-card-text>
            </v-card>
            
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
      formData: {
        username: this.username,
        security_answer: '',
        new_password: '',
        confirm_password: ''
      },

      rules: {
        required: value => !!value || 'This field is required'
      },
      passwordRules: [
        v => !!v || 'Password is required',
        v => (v && v.length >= 6) || 'Password must be at least 6 characters'
      ]
    };
  },
  computed: {
    confirmPasswordRules() {
      return [
        v => !!v || 'Please confirm your password',
        v => v === this.formData.new_password || 'Passwords do not match'
      ];
    }
  },
  methods: {
    async resetPassword() {
      if (!this.$refs.form.validate()) {
        return;
      }
      
      // Client-side validation
      if (this.formData.new_password !== this.formData.confirm_password) {
        this.$emit('show-snackbar', 'Passwords do not match', 'error');
        return;
      }
      
      this.loading = true;
      
      try {
        const response = await fetch('/auth/reset-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(this.formData)
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          this.$emit('show-snackbar', 'Password reset successfully! Redirecting to login...', 'success');
          setTimeout(() => {
            this.$emit('navigate', 'login');
          }, 2000);
        } else {
          this.$emit('show-snackbar', data.message || 'Password reset failed', 'error');
        }
      } catch (error) {
        console.error('Reset password error:', error);
        this.$emit('show-snackbar', 'An error occurred. Please try again.', 'error');
      } finally {
        this.loading = false;
      }
    }
  }
};