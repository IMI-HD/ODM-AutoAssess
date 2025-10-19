export default {
  name: 'StartPage',
  template: `
    <div class="start-page-container">
      <!-- User Management Section - Top Right Corner -->
      <div class="start-page-user-section">
        <div v-if="isAuthenticated" class="authenticated-user-nav">
          <div class="user-info">
            <v-avatar size="32" color="primary" class="mr-2">
              <v-icon color="white" size="18">mdi-account</v-icon>
            </v-avatar>
            <span class="user-name">{{ currentUser ? currentUser.username : 'User' }}</span>
          </div>
          <div class="user-actions">
            <v-btn
              outlined
              color="primary"
              small
              class="mr-2"
              @click="goToProfile"
            >
              <v-icon left size="16">mdi-account-circle</v-icon>
              Profile
            </v-btn>
            <v-btn
              outlined
              color="error"
              small
              @click="logout"
            >
              <v-icon left size="16">mdi-logout</v-icon>
              Logout
            </v-btn>
          </div>
        </div>
        
        <div v-else class="guest-user-nav">
          <div class="user-info">
            <v-avatar size="32" color="grey lighten-1" class="mr-2">
              <v-icon color="white" size="18">mdi-account-outline</v-icon>
            </v-avatar>
            <span class="user-name">Guest User</span>
          </div>
          <div class="user-actions">
            <v-btn
              color="primary"
              small
              class="mr-2"
              @click="goToLogin"
            >
              <v-icon left size="16">mdi-login</v-icon>
              Login
            </v-btn>
            <v-btn
              color="success"
              small
              @click="goToRegister"
            >
              <v-icon left size="16">mdi-account-plus</v-icon>
              Sign Up
            </v-btn>
          </div>
        </div>
      </div>
      
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content">
          <div class="hero-animation">
            <div class="floating-icons">
              <v-icon class="floating-icon icon-1" size="40" color="primary">mdi-database</v-icon>
              <v-icon class="floating-icon icon-2" size="30" color="success">mdi-check-circle</v-icon>
              <v-icon class="floating-icon icon-3" size="35" color="warning">mdi-auto-fix</v-icon>
              <v-icon class="floating-icon icon-4" size="25" color="error">mdi-play-circle</v-icon>
              <v-icon class="floating-icon icon-5" size="28" color="info">mdi-chart-line</v-icon>
            </div>
          </div>
          
          <div class="hero-text">
            <h1 class="hero-title">
              Welcome to 
              <span class="brand-odm">ODM</span>
              <span class="brand-separator">•</span>
              <span class="brand-autoassess">AutoAssess</span>
            </h1>
            <h2 class="hero-subtitle">
              Advanced Clinical Metadata Validation & Testing Platform
            </h2>
            <p class="hero-description">
              Streamline your ODM validation process with AI-powered test generation, 
              automated testing, and comprehensive reporting capabilities.
            </p>
            
            <div class="hero-actions">
              <v-btn 
                color="primary" 
                x-large
                elevation="2"
                class="hero-btn-primary mr-4"
                @click="scrollToUpload"
              >
                <v-icon left size="24">mdi-rocket-launch</v-icon>
                Get Started
              </v-btn>
              
              <v-btn 
                outlined
                color="primary"
                x-large
                class="hero-btn-secondary"
                @click="learnMore"
              >
                <v-icon left>mdi-information-outline</v-icon>
                Learn More
              </v-btn>
            </div>
          </div>
        </div>
      </section>

      <!-- Features Overview Section -->
      <section class="features-section">
        <v-container class="py-12">
          <div class="section-header text-center mb-8">
            <h2 class="section-title">
              <v-icon large color="primary" class="mr-3">mdi-star-outline</v-icon>
              Why Choose ODM-AutoAssess?
            </h2>
            <p class="section-subtitle">
              Powerful features designed for clinical research professionals
            </p>
          </div>
          
          <v-row>
            <v-col 
              v-for="feature in keyFeatures" 
              :key="feature.title"
              cols="12" 
              md="4"
              class="mb-6"
            >
              <v-card 
                class="feature-card h-100 d-flex flex-column" 
                elevation="4"
                hover
                @click="feature.action && feature.action()"
              >
                <v-card-text class="text-center pa-6 d-flex flex-column flex-grow-1">
                  <div class="feature-icon-container mb-4">
                    <v-avatar size="80" :color="feature.color" class="white--text">
                      <v-icon size="40">{{ feature.icon }}</v-icon>
                    </v-avatar>
                  </div>
                  <h3 class="feature-title mb-3">{{ feature.title }}</h3>
                  <p class="feature-description text-body-1 flex-grow-1">{{ feature.description }}</p>
                  <div class="feature-tags mt-auto">
                    <v-chip 
                      v-for="tag in feature.tags" 
                      :key="tag"
                      small 
                      :color="feature.color"
                      text-color="white"
                      class="ma-1"
                    >
                      {{ tag }}
                    </v-chip>
                  </div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-container>
      </section>

      <!-- Upload Section -->
      <section class="upload-section" ref="uploadSection">
        <v-container class="py-12">
          <div class="section-header text-center mb-8">
            <h2 class="section-title">
              <v-icon large color="primary" class="mr-3">mdi-upload</v-icon>
              Ready to Begin?
            </h2>
            <p class="section-subtitle">
              Upload your ODM XML file to start the validation and testing process
            </p>
          </div>
          
          <v-row justify="center">
            <v-col cols="12" md="8" lg="6">
              <modern-upload
                @upload-success="handleUploadSuccess"
                @upload-data="handleUploadData"
                @navigate-to-about="navigateToAbout"
                class="start-page-upload"
              ></modern-upload>
            </v-col>
          </v-row>
        </v-container>
      </section>

      <!-- Process Overview Section -->
      <section class="process-section">
        <v-container class="py-12">
          <div class="section-header text-center mb-8">
            <h2 class="section-title">
              <v-icon large color="primary" class="mr-3">mdi-timeline-outline</v-icon>
              Your Validation Journey
            </h2>
            <p class="section-subtitle">
              Follow these simple steps to validate and test your ODM files
            </p>
          </div>
          
          <v-timeline align-top dense class="process-timeline">
            <v-timeline-item
              v-for="(step, index) in processSteps"
              :key="index"
              :color="step.color"
              :icon="step.icon"
              fill-dot
              large
            >
              <template v-slot:opposite>
                <div class="step-number">
                  <span class="text-h4 font-weight-bold" :class="step.color + '--text'">
                    {{ index + 1 }}
                  </span>
                </div>
              </template>
              
              <v-card class="elevation-3 process-step-card">
                <v-card-title :class="step.color + ' white--text'">
                  <v-icon left dark>{{ step.icon }}</v-icon>
                  {{ step.title }}
                </v-card-title>
                <v-card-text class="pa-4">
                  <p class="text-body-1 mb-2">{{ step.description }}</p>
                  <div class="step-features">
                    <v-chip 
                      v-for="feature in step.features" 
                      :key="feature"
                      small 
                      outlined
                      :color="step.color"
                      class="ma-1"
                    >
                      {{ feature }}
                    </v-chip>
                  </div>
                  <div class="step-duration mt-2">
                    <v-icon small color="grey">mdi-clock-outline</v-icon>
                    <span class="text-caption grey--text ml-1">{{ step.duration }}</span>
                  </div>
                </v-card-text>
              </v-card>
            </v-timeline-item>
          </v-timeline>
        </v-container>
      </section>

      <!-- Technology Stack Section -->
      <section class="tech-section">
        <v-container class="py-12">
          <div class="section-header text-center mb-8">
            <h2 class="section-title">
              <v-icon large color="primary" class="mr-3">mdi-code-tags</v-icon>
              Built with Modern Technologies
            </h2>
            <p class="section-subtitle">
              Powered by industry-leading tools and frameworks
            </p>
          </div>
          
          <v-row justify="center">
            <v-col cols="12" md="10">
              <div class="tech-grid">
                <div 
                  v-for="tech in technologies" 
                  :key="tech.name"
                  class="tech-item"
                >
                  <v-avatar size="60" :color="tech.color" class="white--text mb-2">
                    <v-icon size="30">{{ tech.icon }}</v-icon>
                  </v-avatar>
                  <h4 class="tech-name">{{ tech.name }}</h4>
                  <p class="tech-description text-caption">{{ tech.description }}</p>
                </div>
              </div>
            </v-col>
          </v-row>
        </v-container>
      </section>

      <!-- Call to Action Section -->
      <section class="cta-section">
        <v-container class="py-12">
          <div class="cta-content text-center">
            <h2 class="cta-title mb-4">
              Ready to Transform Your ODM Validation Process?
            </h2>
            <p class="cta-description mb-6">
              Join researchers and developers who trust ODM-AutoAssess for their clinical data validation needs.
            </p>
            <div class="cta-actions">
              <v-btn 
                color="primary" 
                x-large
                elevation="2"
                class="cta-btn-primary mr-4"
                @click="scrollToUpload"
              >
                <v-icon left size="24">mdi-upload</v-icon>
                Upload Your ODM File
              </v-btn>
              
              <v-btn 
                outlined
                color="primary"
                x-large
                class="cta-btn-secondary"
                @click="navigateToAbout"
              >
                <v-icon left>mdi-book-open-variant</v-icon>
                View Documentation
              </v-btn>
            </div>
          </div>
        </v-container>
      </section>
    </div>
  `,
  components: {
    'modern-upload': () => import('../shared/ModernUpload.js')
  },
  props: {
    isAuthenticated: {
      type: Boolean,
      default: false
    },
    currentUser: {
      type: Object,
      default: null
    },
    userProjects: {
      type: Array,
      default: () => []
    },
    darkMode: {
      type: Boolean,
      default: false
    },
    odmInfo: {
      type: Object,
      default: null
    },
    stats: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      keyFeatures: [
        {
          title: 'AI-Powered Test Generation',
          description: 'Generate realistic test cases using advanced AI algorithms that understand your ODM structure and create meaningful validation scenarios.',
          icon: 'mdi-brain',
          color: 'primary',
          tags: ['Smart Generation', 'Realistic Data', 'Context-Aware'],
          action: this.scrollToUpload
        },
        {
          title: 'Visual Metadata Analysis',
          description: 'Interactive ER diagrams and comprehensive tables help you understand your ODM structure at a glance with multi-language support.',
          icon: 'mdi-graph-outline',
          color: 'success',
          tags: ['ER Diagrams', 'Interactive Tables', 'Multi-Language'],
          action: this.learnMore
        },
        {
          title: 'Automated Testing Suite',
          description: 'Selenium-based automated testing with real-time monitoring, detailed logging, and comprehensive Allure reporting for complete test coverage and validation.',
          icon: 'mdi-robot-outline',
          color: 'warning',
          tags: ['Selenium', 'Real-time', 'Detailed Reports'],
          action: this.learnMore
        }
      ],
      processSteps: [
        {
          title: 'Upload & Validate',
          description: 'Upload your ODM XML file and let our system perform automatic syntax validation and structure analysis.',
          color: 'primary',
          icon: 'mdi-upload',
          features: ['Drag & Drop Support', 'Instant Validation', 'Error Detection'],
          duration: '< 1 minute'
        },
        {
          title: 'Explore Metadata',
          description: 'Navigate through your ODM structure using interactive tables and visual ER diagrams with full search capabilities.',
          color: 'success',
          icon: 'mdi-database-search',
          features: ['Interactive Diagrams', 'Advanced Search', 'Relationship Mapping'],
          duration: '2-5 minutes'
        },
        {
          title: 'Generate Test Cases',
          description: 'Create comprehensive test scenarios using AI-powered generation or traditional random data methods.',
          color: 'warning',
          icon: 'mdi-auto-fix',
          features: ['AI Generation', 'Custom Parameters', 'Bulk Creation'],
          duration: '1-3 minutes'
        },
        {
          title: 'Execute Tests',
          description: 'Run automated Selenium tests with real-time progress monitoring and instant feedback on validation results.',
          color: 'error',
          icon: 'mdi-play-circle',
          features: ['Automated Execution', 'Live Monitoring', 'Detailed Logs'],
          duration: '5-15 minutes'
        },
        {
          title: 'Review & Export',
          description: 'Analyze comprehensive test results through Allure reports and export your data in multiple formats.',
          color: 'info',
          icon: 'mdi-download',
          features: ['Allure Reports', 'Multiple Formats', 'Easy Sharing'],
          duration: '2-5 minutes'
        }
      ],
      technologies: [
        {
          name: 'Vue.js',
          description: 'Progressive JavaScript framework',
          icon: 'mdi-vuejs',
          color: 'success'
        },
        {
          name: 'Python',
          description: 'Backend processing & AI',
          icon: 'mdi-language-python',
          color: 'primary'
        },
        {
          name: 'Selenium',
          description: 'Automated testing framework',
          icon: 'mdi-robot',
          color: 'warning'
        },
        {
          name: 'Flask',
          description: 'Web framework',
          icon: 'mdi-flask-outline',
          color: 'info'
        },
        {
          name: 'Docker',
          description: 'Containerization',
          icon: 'mdi-docker',
          color: 'blue'
        },
        {
          name: 'Allure',
          description: 'Test reporting',
          icon: 'mdi-chart-line',
          color: 'purple'
        }
      ]
    }
  },
  methods: {
    scrollToUpload() {
      this.$refs.uploadSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'center'
      });
    },
    
    learnMore() {
      this.navigateToAbout();
    },
    
    navigateToAbout() {
      this.$emit('navigate-to-page', 'about');
    },
    
    goToLogin() {
      this.$emit('navigate-to-page', 'auth-login');
    },
    
    goToRegister() {
      this.$emit('navigate-to-page', 'auth-register');
    },
    
    goToProfile() {
      this.$emit('navigate-to-page', 'auth-profile');
    },
    
    logout() {
      // Emit logout event to parent
      this.$emit('logout');
    },
    
    handleUploadSuccess() {
      this.$emit('show-snackbar', 'ODM file uploaded and processed successfully!', 'success');
      // Navigate to home page after successful upload
      this.$emit('navigate-to-page', 'home');
    },
    
    handleUploadData(data) {
      this.$emit('update-odm-data', data);
      // Navigate to home page after data processing
      this.$emit('navigate-to-page', 'home');
    }
  },
  mounted() {
    // Add custom styles to ensure equal card heights
    if (!document.getElementById('feature-cards-equal-height-styles')) {
      const style = document.createElement('style');
      style.id = 'feature-cards-equal-height-styles';
      style.textContent = `
        .feature-card {
          min-height: 350px !important;
          height: 100% !important;
        }
        
        .feature-card .v-card__text {
          height: 100% !important;
          min-height: 300px !important;
        }
        
        .feature-description {
          min-height: 60px !important;
        }
        
        @media (max-width: 960px) {
          .feature-card {
            min-height: auto !important;
          }
          .feature-card .v-card__text {
            min-height: auto !important;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }
}