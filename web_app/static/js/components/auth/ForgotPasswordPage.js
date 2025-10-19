/**
 * Forgot Password Page Component
 * Modern Vue.js component for password recovery
 */

export default {
  name: 'ForgotPasswordPage',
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
                  <v-icon size="48" color="white" class="mb-4">mdi-help-circle</v-icon>
                  <h3 class="white--text mb-2">Forgot Password</h3>
                  <p class="white--text mb-0">Enter your username to reset</p>
                </div>
              </v-card-title>
              
              <v-card-text class="pa-6">
                <!-- Flash messages removed - using main app snackbar instead -->
                
                <v-alert
                  type="info"
                  outlined
                  icon="mdi-information"
                  class="mb-4"
                >
                  <strong>Password Recovery Process:</strong><br>
                  Enter your username and we'll ask you to answer your security question to verify your identity.
                </v-alert>
                
                <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
                  <v-text-field
                    v-model="form.username"
                    label="Username"
                    prepend-icon="mdi-account"
                    outlined
                    required
                    :rules="[rules.required]"
                    hint="Enter the username for your account"
                    persistent-hint
                    class="mb-4"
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
                    <v-icon left>mdi-arrow-right</v-icon>
                    Continue to Security Question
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
      form: {
        username: ''
      },

      rules: {
        required: value => !!value || 'This field is required'
      }
    };
  },
  methods: {
    async submitForm() {
      if (!this.$refs.form.validate()) {
        return;
      }
      
      this.loading = true;
      
      try {
        const response = await fetch('/auth/forgot-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(this.form)
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          // Navigate to reset password with the security question
          this.$emit('navigate', 'reset-password', { 
            username: this.form.username,
            securityQuestion: data.security_question 
          });
        } else {
          this.$emit('show-snackbar', data.message || 'User not found', 'error');
        }
      } catch (error) {
        console.error('Forgot password error:', error);
        this.$emit('show-snackbar', 'An error occurred. Please try again.', 'error');
      } finally {
        this.loading = false;
      }
    }
  }
};