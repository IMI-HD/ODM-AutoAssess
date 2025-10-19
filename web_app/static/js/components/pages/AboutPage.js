/*
 * ODM-AutoAssess - Automated ODM Validation Platform
 * Copyright (c) 2025 Heidelberg University Medical Informatics - ODM-AutoAssess Team
 * 
 * MIT License - see LICENSE file for details
 */

export default {
  name: 'AboutPage',
  template: `
    <div class="modern-home-page">
      <!-- Enhanced Header Section -->
      <div class="modern-header-section mb-6">
        <div class="header-content">
          <div class="d-flex align-center mb-2">
            <div class="header-icon-container mr-3">
              <v-icon class="header-icon" size="32">mdi-information-outline</v-icon>
            </div>
            <div>
              <h1 class="header-title">About ODM-AutoAssess</h1>
              <p class="header-subtitle">Learn about features, usage, and technical details</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- About Content Section -->
      <div class="about-content-section">
        <v-card class="modern-stats-card" elevation="0">
          <!-- Tab Header with Background -->
          <div class="modern-tab-header" mb-4>
            <v-tabs mb-4
              v-model="activeTab" 
              background-color="transparent" 
              color="primary" 
              slider-color="primary"
              grow
              class="px-4 py-2 rounded-lg"
            >
              <v-tab class="modern-tab">
                <v-icon left size="20">mdi-information-outline</v-icon>
                Overview
              </v-tab>
              <v-tab class="modern-tab">
                <v-icon left size="20">mdi-rocket-launch</v-icon>
                Quick Start
              </v-tab>
              <v-tab class="modern-tab">
                <v-icon left size="20">mdi-map-marker-path</v-icon>
                Technical Reference
              </v-tab>
              <v-tab class="modern-tab">
                <v-icon left size="20">mdi-compass</v-icon>
                User Manual
              </v-tab>
              <v-tab class="modern-tab">
                <v-icon left size="20">mdi-sitemap</v-icon>
                Architecture
              </v-tab>
              <v-tab class="modern-tab">
                <v-icon left size="20">mdi-certificate</v-icon>
                License
              </v-tab>
            </v-tabs>
          </div>
              
          <!-- Tab Content with Padding -->
          <div class="modern-tab-content-wrapper">
            <v-tabs-items v-model="activeTab" class="modern-tab-content">
              <!-- Overview Tab -->
              <v-tab-item>
                <div class="tab-content-inner">
                    <!-- Hero Section -->
                    <div class="text-center mb-6">
                      <div class="d-flex justify-center align-center mb-4">
                        <div class="logo-animation mr-4">
                          <v-icon size="80" color="primary" class="rotating-icon">mdi-auto-fix</v-icon>
                        </div>
                        <div class="text-left">
                          <h1 class="text-h2 primary--text font-weight-bold">ODM-AutoAssess</h1>
                          <p class="text-h6 text--secondary mb-2">Advanced Clinical Metadata Validation Platform</p>
                          <v-chip color="primary" text-color="white" large class="px-4">
                            <v-icon left small>mdi-tag</v-icon>
                            Version 1.0.0
                          </v-chip>
                        </div>
                      </div>
                    </div>
                    
                    <!-- Mission Statement -->
                    <v-row class="mb-6">
                      <v-col cols="12">
                        <v-alert 
                          type="info" 
                          border="left" 
                          colored-border 
                          elevation="2"
                          class="text-center"
                      </v-col>
                    </v-row>
                    
                    <v-row>
                      <v-col cols="12" lg="8">
                        <h3 class="text-h4 mb-4">
                          <v-icon left color="primary" size="28">mdi-bullseye-arrow</v-icon>
                          What is ODM-AutoAssess?
                        </h3>
                        <div class="text-body-1 mb-4">
                          <p class="mb-3">
                            A next-generation platform for validating and testing <a href="https://www.cdisc.org/standards/data-exchange/odm" target="_blank" class="primary--text text-decoration-none font-weight-bold">CDISC ODM</a> 
                            (vendor-neutral format for clinical research data exchange) files used in clinical research. Our solution automatically analyzes ODM structures, generates 
                            intelligent test cases, and validates data integrity through automated workflows.
                          </p>
                          <p class="mb-3">
                            Built with modern web technologies and AI algorithms, this tool streamlines quality 
                            assurance processes while providing comprehensive insights into clinical data models.
                          </p>
                        </div>
                        
                        <!-- Key Features Cards -->
                        <h4 class="text-h5 mb-3">
                          <v-icon left color="success">mdi-star-four-points</v-icon>
                          Core Capabilities
                        </h4>
                        <v-row>
                          <v-col cols="6" md="3" v-for="feature in coreFeatures" :key="feature.title">
                            <v-card outlined hover class="text-center pa-3" height="150">
                              <v-icon :color="feature.color" size="32" class="mb-2">{{ feature.icon }}</v-icon>
                              <div class="text-subtitle-2 font-weight-bold">{{ feature.title }}</div>
                              <div class="text-caption text--secondary" v-html="feature.desc"></div>
                            </v-card>
                          </v-col>
                        </v-row>
                      </v-col>
                      
                      <v-col cols="12" lg="4">
                        <h3 class="text-h5 mb-3">
                          <v-icon left color="success">mdi-rocket</v-icon>
                          Why Choose ODM-AutoAssess?
                        </h3>
                        <v-list dense class="transparent">
                          <v-list-item v-for="benefit in keyBenefits" :key="benefit.title" class="pl-0">
                            <v-list-item-icon class="mr-2">
                              <v-icon :color="benefit.color" size="20">{{ benefit.icon }}</v-icon>
                            </v-list-item-icon>
                            <v-list-item-content>
                              <v-list-item-title class="text-subtitle-2 font-weight-medium">{{ benefit.title }}</v-list-item-title>
                              <v-list-item-subtitle class="text-caption">{{ benefit.description }}</v-list-item-subtitle>
                            </v-list-item-content>
                          </v-list-item>
                        </v-list>
                      </v-col>
                    </v-row>
                    
                    <!-- Project Highlights - Full Width -->
                    <v-card outlined class="mt-6 pa-6" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'">
                      <h4 class="text-h5 mb-4 text-center primary--text">
                        <v-icon left color="primary">mdi-trophy</v-icon>
                        Project Highlights
                      </h4>
                      <v-row>
                        <v-col cols="12" md="3" v-for="highlight in projectHighlights" :key="highlight.title">
                          <v-card outlined hover class="text-center pa-4" height="140" :style="darkMode ? 'background: rgba(60,60,60,0.7);' : 'background: rgba(255,255,255,0.7);'">
                            <v-icon :color="highlight.color" size="36" class="mb-2">{{ highlight.icon }}</v-icon>
                            <div class="text-subtitle-1 font-weight-bold primary--text">{{ highlight.title }}</div>
                            <div class="text-caption text--secondary mt-1">{{ highlight.subtitle }}</div>
                          </v-card>
                        </v-col>
                      </v-row>
                    </v-card>
                  </div>
                </v-tab-item>
                
                <!-- Getting Started Tab -->
                <v-tab-item>
                  <div class="tab-content-inner">
                    <!-- Header Section -->
                    <div class="text-center mb-6">
                      <v-icon size="60" color="primary" class="mb-3">mdi-rocket-launch</v-icon>
                      <h2 class="text-h3 primary--text mb-2">Quick Start Guide</h2>
                      <p class="text-h6 text--secondary">Step-by-step guide to get started quickly</p>
                    </div>
                    
                    <v-timeline align-top dense class="about-timeline">
                      <v-timeline-item
                        v-for="(step, index) in gettingStartedSteps"
                        :key="index"
                        :color="step.color"
                        :icon="step.icon"
                        fill-dot
                      >
                        <template v-slot:opposite>
                          <span class="headline font-weight-bold" :class="step.color + '--text'">
                            Step {{ index + 1 }}
                          </span>
                        </template>
                        <v-card class="elevation-2 about-step-card">
                          <v-card-title :class="step.color + ' white--text'">
                            <v-icon left dark>{{ step.icon }}</v-icon>
                            {{ step.title }}
                          </v-card-title>
                          <v-card-text>
                            <p class="text-body-1 mb-2">{{ step.description }}</p>
                            <v-chip 
                              v-for="tip in step.tips" 
                              :key="tip"
                              small 
                              outlined 
                              class="ma-1"
                            >
                              {{ tip }}
                            </v-chip>
                          </v-card-text>
                        </v-card>
                      </v-timeline-item>
                    </v-timeline>
                  </div>
                </v-tab-item>
                
                <!-- Technical Roadmap Tab -->
                <v-tab-item>
                  <div class="tab-content-inner">
                    <!-- Header Section -->
                    <div class="text-center mb-6">
                      <v-icon size="60" color="primary" class="mb-3">mdi-book-open-page-variant</v-icon>
                      <h2 class="text-h3 primary--text mb-2">Technical Reference</h2>
                      <p class="text-h6 text--secondary">System algorithms and implementation details</p>
                    </div>
                    
                    <!-- Navigation Quick Links -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="justify-center">
                        <v-icon left color="success">mdi-rocket-launch</v-icon>
                        Quick Navigation
                      </v-card-title>
                      <v-card-text class="text-center">
                        <v-btn 
                          v-for="(section, index) in userGuideNavigation"
                          :key="section.id"
                          :color="section.color"
                          class="ma-2"
                          outlined
                          @click="scrollToSection(section.id)"
                        >
                          <v-icon left>{{ section.icon }}</v-icon>
                          {{ section.title }}
                        </v-btn>
                      </v-card-text>
                    </v-card>
                    
                    <!-- System Overview -->
                    <v-card outlined class="mb-6" id="system-overview">
                      <v-card-title :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'" :class="darkMode ? 'white--text' : 'primary--text'"
                        <v-icon left>mdi-layers</v-icon>
                        System Design & Architecture
                      </v-card-title>
                      <v-card-text>
                        <p class="text-body-1 mb-4">
                          ODM-AutoAssess is implemented as a containerized three-tier application supporting scalability and reproducibility. 
                          The system provides a web-based interface for uploading ODM-XML files, navigating structured metadata, and 
                          interacting with validation tools.
                        </p>
                        
                        <v-row class="mb-4">
                          <v-col cols="12" md="4">
                            <v-card outlined class="text-center pa-4" height="180">
                              <v-icon size="50" color="primary" class="mb-3">mdi-vuejs</v-icon>
                              <h4 class="text-h6 mb-2">Frontend Layer</h4>
                              <p class="text-caption">Interactive interface built with Vue.js and Vuetify for file upload, test management, and results visualization</p>
                            </v-card>
                          </v-col>
                          <v-col cols="12" md="4">
                            <v-card outlined class="text-center pa-4" height="180">
                              <v-icon size="50" color="success" class="mb-3">mdi-server</v-icon>
                              <h4 class="text-h6 mb-2">Backend Layer</h4>
                              <p class="text-caption">Flask server handling metadata parsing, hybrid test case generation, and validation scenario execution</p>
                            </v-card>
                          </v-col>
                          <v-col cols="12" md="4">
                            <v-card outlined class="text-center pa-4" height="180">
                              <v-icon size="50" color="warning" class="mb-3">mdi-docker</v-icon>
                              <h4 class="text-h6 mb-2">Container Layer</h4>
                              <p class="text-caption">Separate container for asynchronous processing using Celery, Redis, and Gunicorn with session isolation</p>
                            </v-card>
                          </v-col>
                        </v-row>
                        
                        <v-alert type="info" class="mb-3">
                          <strong>Key Feature:</strong> Session-specific data isolation prevents cross-study contamination through Docker volumes.
                        </v-alert>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Metadata Processing Workflow -->
                    <v-card outlined class="mb-6" id="metadata-workflow">
                      <v-card-title :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #faf7fb 0%, #f0e8f3 100%);'" class="secondary--text">
                        <v-icon left>mdi-workflow</v-icon>
                        Metadata Validation & Processing Workflow
                      </v-card-title>
                      <v-card-text>
                        <v-stepper alt-labels class="elevation-0 mb-4">
                          <v-stepper-header>
                            <v-stepper-step step="1" color="primary">
                              <small>XML Syntax Check</small>
                            </v-stepper-step>
                            <v-divider></v-divider>
                            <v-stepper-step step="2" color="secondary">
                              <small>Element Extraction</small>
                            </v-stepper-step>
                            <v-divider></v-divider>
                            <v-stepper-step step="3" color="success">
                              <small>Structure Analysis</small>
                            </v-stepper-step>
                            <v-divider></v-divider>
                            <v-stepper-step step="4" color="warning">
                              <small>ER Visualization</small>
                            </v-stepper-step>
                            <v-divider></v-divider>
                            <v-stepper-step step="5" color="info">
                              <small>In-Use Analysis</small>
                            </v-stepper-step>
                          </v-stepper-header>
                        </v-stepper>
                        
                        <v-expansion-panels multiple>
                          <v-expansion-panel>
                            <v-expansion-panel-header>
                              <div>
                                <v-icon color="primary" left>mdi-file-xml</v-icon>
                                <span class="text-h6">XML Processing & Validation</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <p class="text-body-2 mb-3">
                                The system performs comprehensive XML syntax validation and extracts ODM elements including 
                                ItemDef, ConditionDef, and CodeLists, structuring them into interactive tabular views.
                              </p>
                              <v-chip-group column>
                                <v-chip small color="primary">CDISC ODM 1.3.2 Standards</v-chip>
                                <v-chip small color="success">Multi-language Support</v-chip>
                                <v-chip small color="info">Interactive Dashboard</v-chip>
                              </v-chip-group>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                          
                          <v-expansion-panel>
                            <v-expansion-panel-header>
                              <div>
                                <v-icon color="warning" left>mdi-eye-check</v-icon>
                                <span class="text-h6">In-Use Analysis & Quality Control</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <p class="text-body-2 mb-3">
                                Advanced analysis identifies unused or orphaned elements, enhancing structural integrity 
                                and facilitating cleaner design with improved data integrity.
                              </p>
                              <v-list dense>
                                <v-list-item>
                                  <v-list-item-icon><v-icon color="error">mdi-alert-circle</v-icon></v-list-item-icon>
                                  <v-list-item-content>
                                    <v-list-item-title>Redundancy Detection</v-list-item-title>
                                    <v-list-item-subtitle>Identifies unreferenced elements</v-list-item-subtitle>
                                  </v-list-item-content>
                                </v-list-item>
                                <v-list-item>
                                  <v-list-item-icon><v-icon color="success">mdi-check-network</v-icon></v-list-item-icon>
                                  <v-list-item-content>
                                    <v-list-item-title>Relationship Mapping</v-list-item-title>
                                    <v-list-item-subtitle>Dynamic ER diagrams via Graphviz</v-list-item-subtitle>
                                  </v-list-item-content>
                                </v-list-item>
                              </v-list>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                        </v-expansion-panels>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Test Generation Algorithms -->
                    <v-card outlined class="mb-6" id="test-algorithms">
                      <v-card-title :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f7fbf7 0%, #e8f5e8 100%);'" class="success--text">
                        <v-icon left>mdi-brain</v-icon>
                        Hybrid Test Generation Algorithms
                      </v-card-title>
                      <v-card-text>
                        <p class="text-body-1 mb-4">
                          At the core of the system is the hybrid LLM and rule-based test generation module, enabling 
                          simulation of validation scenarios derived from metadata logic including branching conditions, 
                          range constraints, and calculated fields.
                        </p>
                        
                        <v-row class="mb-4">
                          <v-col cols="12" md="6">
                            <v-card outlined class="pa-4" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #fffbf5 0%, #fff3e0 100%);'">
                              <h4 class="text-h6 mb-3">
                                <v-icon left color="warning">mdi-arrow-decision</v-icon>
                                Rule-Based Generation
                              </h4>
                              <v-list dense class="transparent">
                                <v-list-item class="px-0">
                                  <v-list-item-content>
                                    <v-list-item-title class="text-body-2">Logic Interpretation</v-list-item-title>
                                    <v-list-item-subtitle class="text-caption">Creates realistic input-output scenarios from metadata rules</v-list-item-subtitle>
                                  </v-list-item-content>
                                </v-list-item>
                                <v-list-item class="px-0">
                                  <v-list-item-content>
                                    <v-list-item-title class="text-body-2">Conditional Logic</v-list-item-title>
                                    <v-list-item-subtitle class="text-caption">Applies ConditionOID and MethodOID for workflow verification</v-list-item-subtitle>
                                  </v-list-item-content>
                                </v-list-item>
                                <v-list-item class="px-0">
                                  <v-list-item-content>
                                    <v-list-item-title class="text-body-2">Data Type Handling</v-list-item-title>
                                    <v-list-item-subtitle class="text-caption">CodeList selection and type-specific value generation</v-list-item-subtitle>
                                  </v-list-item-content>
                                </v-list-item>
                              </v-list>
                            </v-card>
                          </v-col>
                          <v-col cols="12" md="6">
                            <v-card outlined class="pa-4" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'">
                              <h4 class="text-h6 mb-3">
                                <v-icon left color="indigo">mdi-robot</v-icon>
                                LLM-Based Generation
                              </h4>
                              <v-list dense class="transparent">
                                <v-list-item class="px-0">
                                  <v-list-item-content>
                                    <v-list-item-title class="text-body-2">Gemma-3-12b-it</v-list-item-title>
                                    <v-list-item-subtitle class="text-caption">Temperature=1.0, top-p=1.0 for diverse output generation</v-list-item-subtitle>
                                  </v-list-item-content>
                                </v-list-item>
                                <v-list-item class="px-0">
                                  <v-list-item-content>
                                    <v-list-item-title class="text-body-2">Structured Prompts</v-list-item-title>
                                    <v-list-item-subtitle class="text-caption">Encodes data types, ranges, and contextual clinical constraints</v-list-item-subtitle>
                                  </v-list-item-content>
                                </v-list-item>
                                <v-list-item class="px-0">
                                  <v-list-item-content>
                                    <v-list-item-title class="text-body-2">JSON Output</v-list-item-title>
                                    <v-list-item-subtitle class="text-caption">Internally consistent synthetic subject records</v-list-item-subtitle>
                                  </v-list-item-content>
                                </v-list-item>
                              </v-list>
                            </v-card>
                          </v-col>
                        </v-row>
                        
                        <v-alert type="warning" class="mb-3">
                          <strong>Fallback Strategy:</strong> If LLM API is unavailable, the system automatically switches to rule-based generation only.
                        </v-alert>
                        
                        <v-alert type="success">
                          <strong>Quality Assurance:</strong> Validation layer enforces schema compliance, ranges, and logical branching with structured audit logging.
                        </v-alert>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Logic Editor & Automation -->
                    <v-card outlined class="mb-6" id="logic-editor">
                      <v-card-title :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #fffbf5 0%, #fff3e0 100%);'" class="warning--text">
                        <v-icon left>mdi-code-braces</v-icon>
                        Logic Redefinition & UI Testing Automation
                      </v-card-title>
                      <v-card-text>
                        <v-row class="mb-4">
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3">
                              <v-icon left color="purple">mdi-pencil-box</v-icon>
                              Built-in Logic Editor
                            </h4>
                            <p class="text-body-2 mb-3">
                              Users can modify metadata logic using Python-based syntax with advanced IDE-like features 
                              for real-time validation and test case refinement.
                            </p>
                            <v-chip-group column>
                              <v-chip small color="purple">Syntax Validation</v-chip>
                              <v-chip small color="indigo">Syntax Highlighting</v-chip>
                              <v-chip small color="success">Auto-generation</v-chip>
                              <v-chip small color="warning">Mathematical Operations</v-chip>
                            </v-chip-group>
                          </v-col>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3">
                              <v-icon left color="error">mdi-web</v-icon>
                              Selenium WebDriver Integration
                            </h4>
                            <p class="text-body-2 mb-3">
                              End-to-end validation through live EDC environment integration, translating test cases 
                              into browser automation scripts for comprehensive UI testing.
                            </p>
                            <v-timeline dense class="mt-0">
                              <v-timeline-item color="primary" small>
                                <strong>Script Translation</strong><br>
                                <small>Test cases → Browser automation</small>
                              </v-timeline-item>
                              <v-timeline-item color="success" small>
                                <strong>User Simulation</strong><br>
                                <small>Form interaction validation</small>
                              </v-timeline-item>
                              <v-timeline-item color="info" small>
                                <strong>Jest Assessment</strong><br>
                                <small>Outcome evaluation & reporting</small>
                              </v-timeline-item>
                            </v-timeline>
                          </v-col>
                        </v-row>
                        
                        <v-expansion-panels>
                          <v-expansion-panel>
                            <v-expansion-panel-header>
                              <div>
                                <v-icon color="info" left>mdi-chart-line</v-icon>
                                <span class="text-h6">Allure Reporting System</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <p class="text-body-2 mb-3">
                                Comprehensive test results are compiled via Allure into structured, exportable reports 
                                supporting multiple formats for clinical documentation requirements.
                              </p>
                              <v-row>
                                <v-col cols="6" md="3">
                                  <v-chip color="error" text-color="white" small block>
                                    <v-icon left small>mdi-file-csv</v-icon>
                                    CSV Export
                                  </v-chip>
                                </v-col>
                                <v-col cols="6" md="3">
                                  <v-chip color="warning" text-color="white" small block>
                                    <v-icon left small>mdi-language-html5</v-icon>
                                    HTML Reports
                                  </v-chip>
                                </v-col>
                                <v-col cols="6" md="3">
                                  <v-chip color="primary" text-color="white" small block>
                                    <v-icon left small>mdi-file-pdf-box</v-icon>
                                    PDF Documents
                                  </v-chip>
                                </v-col>
                                <v-col cols="6" md="3">
                                  <v-chip color="info" text-color="white" small block>
                                    <v-icon left small>mdi-microsoft-word</v-icon>
                                    Word Documents
                                  </v-chip>
                                </v-col>
                              </v-row>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                        </v-expansion-panels>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Core System Features -->
                    <v-card outlined class="mb-6" id="core-features">
                      <v-card-title :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'" class="indigo--text">
                        <v-icon left>mdi-star-four-points</v-icon>
                        Core System Features & Objectives
                      </v-card-title>
                      <v-card-text>
                        <p class="text-body-1 mb-4">
                          Each function addresses specific validation challenges, contributing to the core objectives: 
                          automation, traceability, accuracy, reproducibility, and norm compliance.
                        </p>
                        
                        <v-row>
                          <v-col cols="12" md="6" lg="4" v-for="objective in coreObjectives" :key="objective.title">
                            <v-card outlined hover class="pa-4" height="160">
                              <div class="text-center">
                                <v-icon :color="objective.color" size="40" class="mb-2">{{ objective.icon }}</v-icon>
                                <h4 class="text-h6 mb-2">{{ objective.title }}</h4>
                                <p class="text-caption">{{ objective.description }}</p>
                              </div>
                            </v-card>
                          </v-col>
                        </v-row>
                        
                        <v-alert type="info" class="mt-4">
                          <strong>Integration Benefits:</strong> All extracted metadata, changes, test cases, and execution reports 
                          are available in standardized formats supporting comprehensive clinical validation workflows.
                        </v-alert>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Quick Action Center -->
                    <v-card outlined :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'">
                      <v-card-title class="justify-center">
                        <v-icon left color="primary">mdi-rocket</v-icon>
                        Start Your Validation Workflow
                      </v-card-title>
                      <v-card-text class="text-center">
                        <v-btn 
                          color="primary" 
                          x-large
                          class="ma-2"
                          @click="navigateToPage('home')"
                        >
                          <v-icon left>mdi-upload</v-icon>
                          Upload ODM File
                        </v-btn>
                        <v-btn 
                          color="secondary" 
                          x-large
                          outlined
                          class="ma-2"
                          @click="activeTab = 1"
                        >
                          <v-icon left>mdi-play-circle</v-icon>
                          Quick Start Guide
                        </v-btn>
                        <v-btn 
                          color="success" 
                          x-large
                          outlined
                          class="ma-2"
                          @click="activeTab = 2"
                        >
                          <v-icon left>mdi-layers</v-icon>
                          View Architecture
                        </v-btn>
                      </v-card-text>
                    </v-card>
                  </div>
                </v-tab-item>
                
                <!-- Application Guide Tab -->
                <v-tab-item>
                  <div class="tab-content-inner">
                    <!-- Header Section -->
                    <div class="text-center mb-6">
                      <v-icon size="60" color="primary" class="mb-3">mdi-compass</v-icon>
                      <h2 class="text-h3 primary--text mb-2">User Manual</h2>
                      <p class="text-h6 text--secondary">Complete walkthrough of all application features</p>
                    </div>
                    
                    <!-- Navigation Quick Links -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="justify-center">
                        <v-icon left color="success">mdi-rocket-launch</v-icon>
                        Application Sections
                      </v-card-title>
                      <v-card-text class="text-center">
                        <v-btn 
                          v-for="(section, index) in appSections"
                          :key="section.title"
                          :color="section.color"
                          class="ma-2"
                          outlined
                          @click="navigateToPage(section.navigationTarget)"
                        >
                          <v-icon left>{{ section.icon }}</v-icon>
                          {{ section.title.split(' - ')[0] }}
                        </v-btn>
                      </v-card-text>
                    </v-card>
                    
                    <!-- File Upload & Processing Guide -->
                    <v-card outlined class="mb-6">
                      <v-card-title :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'" class="primary--text">
                        <v-icon left>mdi-upload</v-icon>
                        File Upload & Validation
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3">Supported File Types</h4>
                            <v-list dense>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="success">mdi-file-xml</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>ODM XML Files</v-list-item-title>
                                  <v-list-item-subtitle>CDISC ODM v1.3.2 format</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="warning">mdi-file-multiple</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Batch Processing</v-list-item-title>
                                  <v-list-item-subtitle>Multiple files up to 50MB each</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="info">mdi-zip-box</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Archive Support</v-list-item-title>
                                  <v-list-item-subtitle>ZIP archives with ODM files</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </v-col>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3">Upload Process</h4>
                            <v-stepper alt-labels class="elevation-0">
                              <v-stepper-header>
                                <v-stepper-step step="1" color="primary">
                                  <small>Drag & Drop</small>
                                </v-stepper-step>
                                <v-divider></v-divider>
                                <v-stepper-step step="2" color="secondary">
                                  <small>Validation</small>
                                </v-stepper-step>
                                <v-divider></v-divider>
                                <v-stepper-step step="3" color="success">
                                  <small>Processing</small>
                                </v-stepper-step>
                              </v-stepper-header>
                            </v-stepper>
                            <v-alert type="info" class="mt-3">
                              <strong>Pro Tip:</strong> Files are automatically validated for ODM compliance before processing begins.
                            </v-alert>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Analysis & Reports Guide -->
                    <v-card outlined class="mb-6">
                      <v-card-title :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #faf7fb 0%, #f0e8f3 100%);'" class="secondary--text">
                        <v-icon left>mdi-chart-timeline-variant</v-icon>
                        Analysis & Visual Reports
                      </v-card-title>
                      <v-card-text>
                        <v-expansion-panels multiple>
                          <v-expansion-panel>
                            <v-expansion-panel-header>
                              <div>
                                <v-icon color="secondary" left>mdi-eye</v-icon>
                                <span class="text-h6">Visual Analysis Features</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <v-row>
                                <v-col cols="12" md="4">
                                  <v-card outlined class="text-center pa-3">
                                    <v-icon size="40" color="primary" class="mb-2">mdi-sitemap</v-icon>
                                    <h4 class="text-h6">ER Diagrams</h4>
                                    <p class="text-caption">Interactive entity-relationship visualizations</p>
                                  </v-card>
                                </v-col>
                                <v-col cols="12" md="4">
                                  <v-card outlined class="text-center pa-3">
                                    <v-icon size="40" color="success" class="mb-2">mdi-table</v-icon>
                                    <h4 class="text-h6">Data Tables</h4>
                                    <p class="text-caption">Structured metadata presentations</p>
                                  </v-card>
                                </v-col>
                                <v-col cols="12" md="4">
                                  <v-card outlined class="text-center pa-3">
                                    <v-icon size="40" color="warning" class="mb-2">mdi-chart-pie</v-icon>
                                    <h4 class="text-h6">Statistics</h4>
                                    <p class="text-caption">Comprehensive ODM file analytics</p>
                                  </v-card>
                                </v-col>
                              </v-row>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                          
                          <v-expansion-panel>
                            <v-expansion-panel-header>
                              <div>
                                <v-icon color="warning" left>mdi-download</v-icon>
                                <span class="text-h6">Export & Download Options</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <v-chip-group column>
                                <v-chip color="primary" text-color="white">
                                  <v-icon left small>mdi-file-pdf-box</v-icon>
                                  PDF Reports
                                </v-chip>
                                <v-chip color="success" text-color="white">
                                  <v-icon left small>mdi-microsoft-excel</v-icon>
                                  Excel Spreadsheets
                                </v-chip>
                                <v-chip color="info" text-color="white">
                                  <v-icon left small>mdi-code-json</v-icon>
                                  JSON Data
                                </v-chip>
                                <v-chip color="warning" text-color="white">
                                  <v-icon left small>mdi-image</v-icon>
                                  High-res Images
                                </v-chip>
                              </v-chip-group>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                        </v-expansion-panels>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Test Generation Guide -->
                    <v-card outlined class="mb-6">
                      <v-card-title :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f7fbf7 0%, #e8f5e8 100%);'" class="success--text">
                        <v-icon left>mdi-test-tube</v-icon>
                        Automated Test Generation
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3">
                              <v-icon left color="success">mdi-robot</v-icon>
                              AI-Powered Testing
                            </h4>
                            <v-timeline dense class="mt-0">
                              <v-timeline-item color="success" small>
                                <strong>Smart Analysis</strong><br>
                                <small>AI examines ODM structure and generates relevant test cases</small>
                              </v-timeline-item>
                              <v-timeline-item color="primary" small>
                                <strong>Edge Case Detection</strong><br>
                                <small>Identifies potential validation issues before they occur</small>
                              </v-timeline-item>
                              <v-timeline-item color="warning" small>
                                <strong>Selenium Integration</strong><br>
                                <small>Automated browser testing for form validation</small>
                              </v-timeline-item>
                              <v-timeline-item color="info" small>
                                <strong>Comprehensive Reports</strong><br>
                                <small>Detailed test results with pass/fail analytics</small>
                              </v-timeline-item>
                            </v-timeline>
                          </v-col>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3">
                              <v-icon left color="warning">mdi-arrow-right-bold-circle</v-icon>
                              Test Configuration
                            </h4>
                            <v-list dense>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="primary">mdi-speedometer</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Performance Testing</v-list-item-title>
                                  <v-list-item-subtitle>Load testing with configurable parameters</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="success">mdi-check-all</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Validation Rules</v-list-item-title>
                                  <v-list-item-subtitle>Custom validation logic testing</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="info">mdi-web</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Cross-browser Support</v-list-item-title>
                                  <v-list-item-subtitle>Chrome, Firefox, Safari compatibility</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Application Features Guide -->
                    <v-card outlined class="mb-6">
                      <v-card-title :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'" class="indigo--text">
                        <v-icon left>mdi-layers</v-icon>
                        Complete Application Features
                      </v-card-title>
                      <v-card-text>
                        <v-expansion-panels multiple>
                          <v-expansion-panel
                            v-for="section in appSections"
                            :key="section.title"
                          >
                            <v-expansion-panel-header>
                              <div>
                                <v-icon :color="section.color" left>{{ section.icon }}</v-icon>
                                <span class="text-h6">{{ section.title }}</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <v-card flat>
                                <v-card-text>
                                  <p class="text-body-1 mb-4">{{ section.description }}</p>
                                  
                                  <h4 class="text-h6 mb-3">Available Features:</h4>
                                  <v-row>
                                    <v-col 
                                      v-for="feature in section.features" 
                                      :key="feature.name"
                                      cols="12" 
                                      md="6"
                                    >
                                      <v-card outlined class="mb-2 feature-card about-section-card">
                                        <v-card-text class="pa-2">
                                          <div class="d-flex align-center mb-2">
                                            <v-icon :color="feature.color" class="mr-2">{{ feature.icon }}</v-icon>
                                            <span class="font-weight-bold">{{ feature.name }}</span>
                                          </div>
                                          <p class="text-caption mb-0">{{ feature.description }}</p>
                                        </v-card-text>
                                      </v-card>
                                    </v-col>
                                  </v-row>
                                  
                                  <div class="text-center mt-4">
                                    <v-btn 
                                      :color="section.color" 
                                      outlined
                                      @click="navigateToPage(section.navigationTarget)"
                                    >
                                      <v-icon left>{{ section.icon }}</v-icon>
                                      Go to {{ section.title.split(' - ')[0] }}
                                    </v-btn>
                                  </div>
                                </v-card-text>
                              </v-card>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                        </v-expansion-panels>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Advanced Features Guide -->
                    <v-card outlined class="mb-6">
                      <v-card-title :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #fffbf5 0%, #fff3e0 100%);'" class="warning--text">
                        <v-icon left>mdi-star</v-icon>
                        Advanced Features & Tips
                      </v-card-title>
                      <v-card-text>
                        <v-expansion-panels multiple>
                          <v-expansion-panel>
                            <v-expansion-panel-header>
                              <div>
                                <v-icon color="purple" left>mdi-tune</v-icon>
                                <span class="text-h6">Customization Options</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <v-row>
                                <v-col cols="12" md="6">
                                  <h4 class="text-subtitle-1 mb-2">Theme Customization</h4>
                                  <v-chip-group column>
                                    <v-chip small color="primary">Dark Mode</v-chip>
                                    <v-chip small color="secondary">Light Mode</v-chip>
                                    <v-chip small color="success">Auto Switch</v-chip>
                                    <v-chip small color="warning">High Contrast</v-chip>
                                  </v-chip-group>
                                </v-col>
                                <v-col cols="12" md="6">
                                  <h4 class="text-subtitle-1 mb-2">Layout Options</h4>
                                  <v-chip-group column>
                                    <v-chip small color="info">Sidebar Navigation</v-chip>
                                    <v-chip small color="error">Mini Sidebar</v-chip>
                                    <v-chip small color="teal">Full Width</v-chip>
                                    <v-chip small color="purple">Compact View</v-chip>
                                  </v-chip-group>
                                </v-col>
                              </v-row>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                          
                          <v-expansion-panel>
                            <v-expansion-panel-header>
                              <div>
                                <v-icon color="error" left>mdi-alert-circle</v-icon>
                                <span class="text-h6">Troubleshooting & Support</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <v-alert type="warning" class="mb-3">
                                <strong>Common Issues:</strong> If file upload fails, check file format and size limits.
                              </v-alert>
                              <v-alert type="info" class="mb-3">
                                <strong>Performance:</strong> Large ODM files may take additional processing time.
                              </v-alert>
                              <v-alert type="success">
                                <strong>Support:</strong> Contact Medical Informatics team for advanced configuration help.
                              </v-alert>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                        </v-expansion-panels>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Quick Action Center -->
                    <v-card outlined :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'">
                      <v-card-title class="justify-center">
                        <v-icon left color="primary">mdi-rocket</v-icon>
                        Ready to Get Started?
                      </v-card-title>
                      <v-card-text class="text-center">
                        <v-btn 
                          color="primary" 
                          x-large
                          class="ma-2"
                          @click="navigateToPage('home')"
                        >
                          <v-icon left>mdi-upload</v-icon>
                          Upload Your First File
                        </v-btn>
                        <v-btn 
                          color="secondary" 
                          x-large
                          outlined
                          class="ma-2"
                          @click="activeTab = 1"
                        >
                          <v-icon left>mdi-play-circle</v-icon>
                          View Quick Start
                        </v-btn>
                        <v-btn 
                          color="success" 
                          x-large
                          outlined
                          class="ma-2"
                          @click="navigateToPage('documentation')"
                        >
                          <v-icon left>mdi-book</v-icon>
                          Technical Documentation
                        </v-btn>
                      </v-card-text>
                    </v-card>
                  </div>
                </v-tab-item>
                
                <!-- Development Information Tab -->
                <v-tab-item>
                  <div class="tab-content-inner">
                    <!-- Header Section -->
                    <div class="text-center mb-6">
                      <v-icon size="60" color="primary" class="mb-3">mdi-sitemap</v-icon>
                      <h2 class="text-h3 primary--text mb-2">System Architecture</h2>
                      <p class="text-h6 text--secondary">Technical implementation and system design</p>
                    </div>
                    
                    <!-- System Architecture Section -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="primary--text">
                        <v-icon left>mdi-layers</v-icon>
                        Application Layers
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12" md="3">
                            <div class="text-center pa-3 rounded elevation-1" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'">
                              <v-icon size="40" color="primary" class="mb-2">mdi-monitor</v-icon>
                              <h4 class="text-h6 primary--text">User Interface</h4>
                              <p class="text-caption mb-0">Modern web interface for file upload, validation monitoring, and results viewing</p>
                            </div>
                          </v-col>
                          <v-col cols="12" md="3">
                            <div class="text-center pa-3 rounded elevation-1" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #faf7fb 0%, #f0e8f3 100%);'">
                              <v-icon size="40" color="secondary" class="mb-2">mdi-api</v-icon>
                              <h4 class="text-h6 secondary--text">API Layer</h4>
                              <p class="text-caption mb-0">RESTful endpoints for file processing, validation requests, and data retrieval</p>
                            </div>
                          </v-col>
                          <v-col cols="12" md="3">
                            <div class="text-center pa-3 rounded elevation-1" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f7fbf7 0%, #e8f5e8 100%);'">
                              <v-icon size="40" color="success" class="mb-2">mdi-arrow-decision-auto</v-icon>
                              <h4 class="text-h6 success--text">Processing Engine</h4>
                              <p class="text-caption mb-0">Core validation algorithms, metadata parsing, syntactic analysis, and test generation logic</p>
                            </div>
                          </v-col>

                          <v-col cols="12" md="3">
                            <div class="text-center pa-3 rounded elevation-1" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%);'">
                              <v-icon size="40" color="purple" class="mb-2">mdi-account-multiple</v-icon>
                              <h4 class="text-h6 purple--text">User Management</h4>
                              <p class="text-caption mb-0">User authentication, session management, and cross-device data synchronization</p>
                            </div>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Technology Stack -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="success--text">
                        <v-icon left>mdi-stack-overflow</v-icon>
                        Technology Stack
                      </v-card-title>
                      <v-card-text>
                        <v-expansion-panels multiple>
                          <v-expansion-panel>
                            <v-expansion-panel-header>
                              <div>
                                <v-icon color="primary" left>mdi-web</v-icon>
                                <span class="text-h6">Frontend Technologies</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <v-chip-group column>
                                <v-chip color="success" text-color="white">
                                  <v-icon left small>mdi-vuejs</v-icon>
                                  Vue.js 2
                                </v-chip>
                                <v-chip color="primary" text-color="white">
                                  <v-icon left small>mdi-material-ui</v-icon>
                                  Vuetify
                                </v-chip>
                                <v-chip color="info" text-color="white">
                                  <v-icon left small>mdi-language-javascript</v-icon>
                                  JavaScript ES6+
                                </v-chip>
                                <v-chip color="secondary" text-color="white">
                                  <v-icon left small>mdi-language-css3</v-icon>
                                  CSS3 & SCSS
                                </v-chip>
                              </v-chip-group>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                          
                          <v-expansion-panel>
                            <v-expansion-panel-header>
                              <div>
                                <v-icon color="warning" left>mdi-server</v-icon>
                                <span class="text-h6">Backend Technologies</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <v-chip-group column>
                                <v-chip color="success" text-color="white">
                                  <v-icon left small>mdi-language-python</v-icon>
                                  Python 3.8+
                                </v-chip>
                                <v-chip color="primary" text-color="white">
                                  <v-icon left small>mdi-flask</v-icon>
                                  Flask Framework
                                </v-chip>
                                <v-chip color="warning" text-color="white">
                                  <v-icon left small>mdi-database</v-icon>
                                  SQLite Database
                                </v-chip>
                                <v-chip color="purple" text-color="white">
                                  <v-icon left small>mdi-account-key</v-icon>
                                  User Authentication
                                </v-chip>
                                <v-chip color="info" text-color="white">
                                  <v-icon left small>mdi-xml</v-icon>
                                  lxml & ElementTree
                                </v-chip>
                                <v-chip color="secondary" text-color="white">
                                  <v-icon left small>mdi-robot</v-icon>
                                  Selenium WebDriver
                                </v-chip>
                              </v-chip-group>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                          
                          <v-expansion-panel>
                            <v-expansion-panel-header>
                              <div>
                                <v-icon color="error" left>mdi-tools</v-icon>
                                <span class="text-h6">Development & Testing</span>
                              </div>
                            </v-expansion-panel-header>
                            <v-expansion-panel-content>
                              <v-chip-group column>
                                <v-chip color="success" text-color="white">
                                  <v-icon left small>mdi-docker</v-icon>
                                  Docker & Compose
                                </v-chip>
                                <v-chip color="primary" text-color="white">
                                  <v-icon left small>mdi-test-tube</v-icon>
                                  Pytest Framework
                                </v-chip>
                                <v-chip color="info" text-color="white">
                                  <v-icon left small>mdi-chart-line</v-icon>
                                  Test Reports
                                </v-chip>
                                <v-chip color="warning" text-color="white">
                                  <v-icon left small>mdi-git</v-icon>
                                  Git Version Control
                                </v-chip>
                              </v-chip-group>
                            </v-expansion-panel-content>
                          </v-expansion-panel>
                        </v-expansion-panels>
                      </v-card-text>
                    </v-card>
                    
                    <!-- User Management & Authentication -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="purple--text">
                        <v-icon left>mdi-account-multiple</v-icon>
                        User Management & Authentication
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12" md="6">
                            <v-card flat class="pa-3" :style="darkMode ? 'background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f8f9ff 0%, #f0f2ff 100%);'">
                              <div class="d-flex align-center mb-3">
                                <v-icon color="purple" class="mr-3">mdi-account-plus</v-icon>
                                <h4 class="text-h6 purple--text mb-0">User Registration</h4>
                              </div>
                              <p class="text-body-2 mb-0">Secure account creation with username/password and security questions for password recovery</p>
                            </v-card>
                          </v-col>
                          <v-col cols="12" md="6">
                            <v-card flat class="pa-3" :style="darkMode ? 'background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #fff8f9 0%, #fff0f2 100%);'">
                              <div class="d-flex align-center mb-3">
                                <v-icon color="success" class="mr-3">mdi-login</v-icon>
                                <h4 class="text-h6 success--text mb-0">Session Management</h4>
                              </div>
                              <p class="text-body-2 mb-0">Persistent sessions across devices with configurable expiration and automatic cleanup</p>
                            </v-card>
                          </v-col>
                        </v-row>
                        <v-row class="mt-3">
                          <v-col cols="12" md="6">
                            <v-card flat class="pa-3" :style="darkMode ? 'background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f9fffa 0%, #f0fff4 100%);'">
                              <div class="d-flex align-center mb-3">
                                <v-icon color="primary" class="mr-3">mdi-database</v-icon>
                                <h4 class="text-h6 primary--text mb-0">Data Persistence</h4>
                              </div>
                              <p class="text-body-2 mb-0">SQLite database storage ensuring data availability across sessions and devices</p>
                            </v-card>
                          </v-col>
                          <v-col cols="12" md="6">
                            <v-card flat class="pa-3" :style="darkMode ? 'background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #fffef8 0%, #fffef0 100%);'">
                              <div class="d-flex align-center mb-3">
                                <v-icon color="warning" class="mr-3">mdi-shield-check</v-icon>
                                <h4 class="text-h6 warning--text mb-0">Security Features</h4>
                              </div>
                              <p class="text-body-2 mb-0">Password hashing, session tokens, and secure authentication mechanisms</p>
                            </v-card>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Data Flow Diagram -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="info--text">
                        <v-icon left>mdi-sitemap</v-icon>
                        Data Flow Architecture
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12">
                            <div class="data-flow-container">
                              <v-stepper alt-labels class="elevation-0">
                                <v-stepper-header>
                                  <v-stepper-step step="1" color="primary">
                                    <div class="text-center">
                                      <v-icon>mdi-upload</v-icon><br>
                                      <small>File Upload</small>
                                    </div>
                                  </v-stepper-step>
                                  <v-divider></v-divider>
                                  <v-stepper-step step="2" color="secondary">
                                    <div class="text-center">
                                      <v-icon>mdi-file-check</v-icon><br>
                                      <small>Validation</small>
                                    </div>
                                  </v-stepper-step>
                                  <v-divider></v-divider>
                                  <v-stepper-step step="3" color="success">
                                    <div class="text-center">
                                      <v-icon>mdi-cogs</v-icon><br>
                                      <small>Processing</small>
                                    </div>
                                  </v-stepper-step>
                                  <v-divider></v-divider>
                                  <v-stepper-step step="4" color="warning">
                                    <div class="text-center">
                                      <v-icon>mdi-chart-timeline-variant</v-icon><br>
                                      <small>Analysis</small>
                                    </div>
                                  </v-stepper-step>
                                  <v-divider></v-divider>
                                  <v-stepper-step step="5" color="error">
                                    <div class="text-center">
                                      <v-icon>mdi-download</v-icon><br>
                                      <small>Results</small>
                                    </div>
                                  </v-stepper-step>
                                </v-stepper-header>
                              </v-stepper>
                            </div>
                          </v-col>
                        </v-row>
                        <v-alert type="info" class="mt-4">
                          <strong>Scalable Design:</strong> The containerized architecture supports concurrent file processing and can handle large-scale clinical study data efficiently.
                        </v-alert>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Security & Compliance -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="error--text">
                        <v-icon left>mdi-shield-check</v-icon>
                        Security & Compliance
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3">Security Features</h4>
                            <v-list dense>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="success">mdi-lock</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Secure File Handling</v-list-item-title>
                                  <v-list-item-subtitle>Encrypted temporary storage</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="primary">mdi-account-check</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Session Management</v-list-item-title>
                                  <v-list-item-subtitle>Secure user sessions</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="warning">mdi-database-lock</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Data Protection</v-list-item-title>
                                  <v-list-item-subtitle>GDPR compliant processing</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </v-col>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3">Standards Compliance</h4>
                            <v-list dense>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="info">mdi-certificate</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>CDISC ODM v1.3.2</v-list-item-title>
                                  <v-list-item-subtitle>Full standard compliance</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="secondary">mdi-medical-bag</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Clinical Data Standards</v-list-item-title>
                                  <v-list-item-subtitle>FDA/EMA guidelines</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="error">mdi-check-decagram</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Quality Assurance</v-list-item-title>
                                  <v-list-item-subtitle>Automated validation</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Academic Context -->
                    <v-row class="mb-6">
                      <v-col cols="12" md="6">
                        <v-card outlined class="h-100" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'">
                          <v-card-title class="primary--text">
                            <v-icon left>mdi-university</v-icon>
                            Academic Foundation
                          </v-card-title>
                          <v-card-text>
                            <v-list dense class="transparent">
                              <v-list-item>
                                <v-list-item-icon><v-icon color="primary">mdi-domain</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>University of Heidelberg</v-list-item-title>
                                  <v-list-item-subtitle>Institute for Medical Informatics</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="primary">mdi-flask</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Research Project</v-list-item-title>
                                  <v-list-item-subtitle>Clinical Data Management Innovation</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="primary">mdi-calendar</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Academic Year 2025</v-list-item-title>
                                  <v-list-item-subtitle>Latest research in healthcare informatics</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="primary">mdi-file-document-outline</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>MIT License</v-list-item-title>
                                  <v-list-item-subtitle>Open source software license for academic use</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </v-card-text>
                        </v-card>
                      </v-col>
                      
                      <v-col cols="12" md="6">
                        <v-card outlined class="h-100" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #faf7fb 0%, #f0e8f3 100%);'">
                          <v-card-title class="secondary--text">
                            <v-icon left>mdi-target</v-icon>
                            Research Objectives
                          </v-card-title>
                          <v-card-text>
                            <v-list dense class="transparent">
                              <v-list-item>
                                <v-list-item-icon><v-icon color="secondary">mdi-target</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Automated ODM Validation</v-list-item-title>
                                  <v-list-item-subtitle>Achieve 90% time reduction in manual validation</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="success">mdi-brain</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>AI-Driven Test Generation</v-list-item-title>
                                  <v-list-item-subtitle>Intelligent test case creation using ML algorithms</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="warning">mdi-shield-check</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Clinical Data Quality</v-list-item-title>
                                  <v-list-item-subtitle>Enhance data integrity in clinical trials</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="info">mdi-certificate</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Industry Standards</v-list-item-title>
                                  <v-list-item-subtitle>CDISC ODM compliance and best practices</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </v-card-text>
                        </v-card>
                      </v-col>
                    </v-row>
                    
                    <!-- Technical Stack Overview -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="success--text">
                        <v-icon left>mdi-cogs</v-icon>
                        Technology Stack & Architecture
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12" md="4">
                            <div class="text-center pa-4 rounded elevation-1" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f7fbf7 0%, #e8f5e8 100%);'">
                              <v-icon size="50" color="success" class="mb-3">mdi-vuejs</v-icon>
                              <h4 class="text-h6 success--text mb-2">Frontend Excellence</h4>
                              <v-chip-group column>
                                <v-chip small color="success" text-color="white">Vue.js 2</v-chip>
                                <v-chip small color="success" text-color="white">Vuetify Material</v-chip>
                                <v-chip small color="success" text-color="white">Progressive Web App</v-chip>
                                <v-chip small color="success" text-color="white">Responsive Design</v-chip>
                              </v-chip-group>
                            </div>
                          </v-col>
                          <v-col cols="12" md="4">
                            <div class="text-center pa-4 rounded elevation-1" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #fffbf5 0%, #fff3e0 100%);'">
                              <v-icon size="50" color="warning" class="mb-3">mdi-language-python</v-icon>
                              <h4 class="text-h6 warning--text mb-2">Backend Power</h4>
                              <v-chip-group column>
                                <v-chip small color="warning" text-color="white">Python 3.8+</v-chip>
                                <v-chip small color="warning" text-color="white">Flask Framework</v-chip>
                                <v-chip small color="warning" text-color="white">Celery Tasks</v-chip>
                                <v-chip small color="warning" text-color="white">XML Processing</v-chip>
                              </v-chip-group>
                            </div>
                          </v-col>
                          <v-col cols="12" md="4">
                            <div class="text-center pa-4 rounded elevation-1" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'">
                              <v-icon size="50" color="error" class="mb-3">mdi-test-tube</v-icon>
                              <h4 class="text-h6 error--text mb-2">Testing Suite</h4>
                              <v-chip-group column>
                                <v-chip small color="error" text-color="white">Selenium Grid</v-chip>
                                <v-chip small color="error" text-color="white">Test Reports</v-chip>
                                <v-chip small color="error" text-color="white">Cross-browser</v-chip>
                                <v-chip small color="error" text-color="white">CI/CD Ready</v-chip>
                              </v-chip-group>
                            </div>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Innovation Highlights -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="info--text">
                        <v-icon left>mdi-lightbulb-on</v-icon>
                        Innovation & Key Contributions
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3">
                              <v-icon left color="primary">mdi-brain</v-icon>
                              Machine Learning Integration
                            </h4>
                            <v-list dense>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="primary">mdi-robot</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Intelligent Test Case Generation</v-list-item-title>
                                  <v-list-item-subtitle>AI analyzes ODM structure to create comprehensive test scenarios</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="secondary">mdi-chart-line</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Pattern Recognition</v-list-item-title>
                                  <v-list-item-subtitle>ML models identify common validation patterns in clinical data</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="success">mdi-auto-fix</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Automated Optimization</v-list-item-title>
                                  <v-list-item-subtitle>Self-improving algorithms based on validation results</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </v-col>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3">
                              <v-icon left color="warning">mdi-shield-check</v-icon>
                              Clinical Data Standards
                            </h4>
                            <v-list dense>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="warning">mdi-certificate</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>CDISC ODM Compliance</v-list-item-title>
                                  <v-list-item-subtitle>Full adherence to industry-standard data models</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="info">mdi-security</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Data Privacy & Security</v-list-item-title>
                                  <v-list-item-subtitle>Local processing ensures sensitive data protection</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="error">mdi-check-all</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Quality Assurance</v-list-item-title>
                                  <v-list-item-subtitle>Multi-layer validation ensures data integrity</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Development Methodology -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="purple--text">
                        <v-icon left>mdi-source-branch</v-icon>
                        Development Methodology & Best Practices
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12" md="4">
                            <h4 class="text-h6 mb-3">
                              <v-icon left color="purple">mdi-git</v-icon>
                              Version Control
                            </h4>
                            <v-chip-group column>
                              <v-chip small color="purple" text-color="white">Git Flow</v-chip>
                              <v-chip small color="purple" text-color="white">Feature Branches</v-chip>
                              <v-chip small color="purple" text-color="white">Code Reviews</v-chip>
                              <v-chip small color="purple" text-color="white">Semantic Versioning</v-chip>
                            </v-chip-group>
                          </v-col>
                          <v-col cols="12" md="4">
                            <h4 class="text-h6 mb-3">
                              <v-icon left color="teal">mdi-docker</v-icon>
                              Deployment
                            </h4>
                            <v-chip-group column>
                              <v-chip small color="teal" text-color="white">Docker Containers</v-chip>
                              <v-chip small color="teal" text-color="white">Docker Compose</v-chip>
                              <v-chip small color="teal" text-color="white">Environment Isolation</v-chip>
                              <v-chip small color="teal" text-color="white">Scalable Architecture</v-chip>
                            </v-chip-group>
                          </v-col>
                          <v-col cols="12" md="4">
                            <h4 class="text-h6 mb-3">
                              <v-icon left color="green">mdi-check-circle</v-icon>
                              Quality Standards
                            </h4>
                            <v-chip-group column>
                              <v-chip small color="green" text-color="white">Unit Testing</v-chip>
                              <v-chip small color="green" text-color="white">Integration Tests</v-chip>
                              <v-chip small color="green" text-color="white">Code Coverage</v-chip>
                              <v-chip small color="green" text-color="white">Automated QA</v-chip>
                            </v-chip-group>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Technical Stack Card -->
                        <v-card outlined>
                          <v-card-title class="info--text">
                            <v-icon left>mdi-code-tags</v-icon>
                            Technical Implementation
                          </v-card-title>
                          <v-card-text>
                            <v-row>
                              <v-col cols="12" md="4">
                                <h4 class="text-h6 mb-2">
                                  <v-icon left color="primary">mdi-vuejs</v-icon>
                                  Frontend Stack
                                </h4>
                                <v-chip-group column>
                                  <v-chip small color="primary" text-color="white">Vue.js 2</v-chip>
                                  <v-chip small color="primary" text-color="white">Vuetify UI</v-chip>
                                  <v-chip small color="primary" text-color="white">JavaScript ES6+</v-chip>
                                  <v-chip small color="primary" text-color="white">Responsive Design</v-chip>
                                  <v-chip small color="primary" text-color="white">Progressive Web App</v-chip>
                                </v-chip-group>
                              </v-col>
                              <v-col cols="12" md="4">
                                <h4 class="text-h6 mb-2">
                                  <v-icon left color="success">mdi-language-python</v-icon>
                                  Backend Stack
                                </h4>
                                <v-chip-group column>
                                  <v-chip small color="success" text-color="white">Python 3.8+</v-chip>
                                  <v-chip small color="success" text-color="white">Flask Framework</v-chip>
                                  <v-chip small color="success" text-color="white">Celery Tasks</v-chip>
                                  <v-chip small color="success" text-color="white">XML Processing</v-chip>
                                  <v-chip small color="success" text-color="white">Machine Learning</v-chip>
                                </v-chip-group>
                              </v-col>
                              <v-col cols="12" md="4">
                                <h4 class="text-h6 mb-2">
                                  <v-icon left color="warning">mdi-test-tube</v-icon>
                                  Testing & QA
                                </h4>
                                <v-chip-group column>
                                  <v-chip small color="warning" text-color="white">Selenium WebDriver</v-chip>
                                  <v-chip small color="warning" text-color="white">Test Reports</v-chip>
                                  <v-chip small color="warning" text-color="white">Automated Testing</v-chip>
                                  <v-chip small color="warning" text-color="white">Cross-browser</v-chip>
                                  <v-chip small color="warning" text-color="white">CI/CD Ready</v-chip>
                                </v-chip-group>
                              </v-col>
                            </v-row>
                          </v-card-text>
                        </v-card>
                      </v-col>
                    </v-row>
                  </div>
                </v-tab-item>
                
                <!-- License Tab -->
                <v-tab-item>
                  <div class="tab-content-inner">
                    <!-- Header Section -->
                    <div class="text-center mb-6">
                      <v-icon size="60" color="primary" class="mb-3">mdi-certificate</v-icon>
                      <h2 class="text-h3 primary--text mb-2">MIT License</h2>
                      <p class="text-h6 text--secondary">Open source licensing terms and usage rights</p>
                    </div>
                    
                    <!-- License Overview -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="success--text">
                        <v-icon left>mdi-check-circle</v-icon>
                        What the MIT License Means for You
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3 success--text">
                              <v-icon left>mdi-thumb-up</v-icon>
                              You CAN:
                            </h4>
                            <v-list dense>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="success">mdi-check</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Use Commercially</v-list-item-title>
                                  <v-list-item-subtitle>Use this software for commercial purposes</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="success">mdi-check</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Modify & Distribute</v-list-item-title>
                                  <v-list-item-subtitle>Change the code and distribute your version</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="success">mdi-check</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Private Use</v-list-item-title>
                                  <v-list-item-subtitle>Use and modify privately without sharing changes</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="success">mdi-check</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Sublicense</v-list-item-title>
                                  <v-list-item-subtitle>Grant a sublicense to modify and distribute</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </v-col>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-3 warning--text">
                              <v-icon left>mdi-alert</v-icon>
                              You MUST:
                            </h4>
                            <v-list dense>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="warning">mdi-clipboard-text</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Include License</v-list-item-title>
                                  <v-list-item-subtitle>Include the original license in all copies</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="warning">mdi-account</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>Include Copyright</v-list-item-title>
                                  <v-list-item-subtitle>Include the original copyright notice</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                            
                            <h4 class="text-h6 mb-3 mt-4 error--text">
                              <v-icon left>mdi-shield-off</v-icon>
                              No Liability:
                            </h4>
                            <v-list dense>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="error">mdi-close-circle</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>No Warranty</v-list-item-title>
                                  <v-list-item-subtitle>Software is provided "as is"</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                              <v-list-item>
                                <v-list-item-icon><v-icon color="error">mdi-close-circle</v-icon></v-list-item-icon>
                                <v-list-item-content>
                                  <v-list-item-title>No Liability</v-list-item-title>
                                  <v-list-item-subtitle>Authors not liable for damages</v-list-item-subtitle>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                    
                    <!-- How to Use This Software -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="primary--text">
                        <v-icon left>mdi-help-circle</v-icon>
                        How to Use ODM-AutoAssess Under MIT License
                      </v-card-title>
                      <v-card-text>
                        <v-row>
                          <v-col cols="12" md="4">
                            <div class="text-center pa-3 rounded elevation-1" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f5f9ff 0%, #e8f4fd 100%);'">
                              <v-icon size="40" color="primary" class="mb-2">mdi-download</v-icon>
                              <h4 class="text-h6 primary--text">1. Download & Use</h4>
                              <p class="text-caption mb-0">Clone or download the repository and use it for any purpose - commercial or personal</p>
                            </div>
                          </v-col>
                          <v-col cols="12" md="4">
                            <div class="text-center pa-3 rounded elevation-1" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #f7fbf7 0%, #e8f5e8 100%);'">
                              <v-icon size="40" color="success" class="mb-2">mdi-code-braces</v-icon>
                              <h4 class="text-h6 success--text">2. Modify Freely</h4>
                              <p class="text-caption mb-0">Customize the code to fit your specific ODM validation needs and requirements</p>
                            </div>
                          </v-col>
                          <v-col cols="12" md="4">
                            <div class="text-center pa-3 rounded elevation-1" :style="darkMode ? 'background: linear-gradient(135deg, #1e1e1e 0%, #2a2a2a 100%);' : 'background: linear-gradient(135deg, #fff3e0 0%, #ffcc02 100%);'">
                              <v-icon size="40" color="warning" class="mb-2">mdi-share</v-icon>
                              <h4 class="text-h6 warning--text">3. Share & Distribute</h4>
                              <p class="text-caption mb-0">Distribute your modified version, just remember to include the license</p>
                            </div>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Attribution Guidelines -->
                    <v-card outlined class="mb-6">
                      <v-card-title class="info--text">
                        <v-icon left>mdi-format-quote-close</v-icon>
                        Attribution Guidelines
                      </v-card-title>
                      <v-card-text>
                        <p class="text-body-1 mb-3">
                          When using or distributing ODM-AutoAssess, please include proper attribution:
                        </p>
                        <v-card outlined class="pa-3 mb-3" style="background-color: #f5f5f5;">
                          <pre class="text-body-2">ODM-AutoAssess - Automated ODM Validation Platform
Developed by: Heidelberg University Medical Informatics Team
License: MIT License
Source: https://github.com/[repository-link]</pre>
                        </v-card>
                        <v-alert type="info" outlined dense>
                          <strong>Tip:</strong> Including attribution in your README.md or documentation helps support the open source community!
                        </v-alert>
                      </v-card-text>
                    </v-card>
                    
                    <!-- Formal License Text -->
                    <v-card outlined>
                      <v-card-title class="grey darken-1 white--text">
                        <v-icon left dark>mdi-file-document-outline</v-icon>
                        MIT License - Full Text
                      </v-card-title>
                      <v-card-text class="pa-4">
                        <v-card outlined class="pa-4" style="background-color: #fafafa; font-family: 'Courier New', monospace;">
                          <pre class="text-body-2" style="white-space: pre-wrap; line-height: 1.6;">MIT License

Copyright (c) 2025 Heidelberg University Medical Informatics - ODM-AutoAssess Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.</pre>
                        </v-card>
                        
                        <v-divider class="my-4"></v-divider>
                        
                        <v-row>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-2">
                              <v-icon left color="primary">mdi-information</v-icon>
                              Questions about the License?
                            </h4>
                            <p class="text-body-2">
                              The MIT License is one of the most permissive open source licenses. 
                              If you have questions about how it applies to your use case, consult 
                              with a legal professional familiar with software licensing.
                            </p>
                          </v-col>
                          <v-col cols="12" md="6">
                            <h4 class="text-h6 mb-2">
                              <v-icon left color="success">mdi-link</v-icon>
                              Additional Resources
                            </h4>
                            <v-chip-group column>
                              <v-chip small color="primary" text-color="white">choosealicense.com</v-chip>
                              <v-chip small color="success" text-color="white">opensource.org</v-chip>
                              <v-chip small color="info" text-color="white">MIT License FAQ</v-chip>
                            </v-chip-group>
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                  </div>
                </v-tab-item>
            </v-tabs-items>
          </div>
        </v-card>
      </div>
    </div>
  `,
  data() {
    return {
      activeTab: 0,
      coreFeatures: [
      { title: 'Smart Upload & Visual Analytics', desc: 'Intelligent file validation and visual insights', icon: 'mdi-upload', color: 'primary' },
      { title: 'Test Case Generation', desc: 'Hybrid AI test generation<br>(rule-based + LLM)', icon: 'mdi-brain', color: 'secondary' },
      { title: 'Auto Testing', desc: 'Selenium automation<br>(currently only for IMI-EDC)', icon: 'mdi-test-tube', color: 'success' },
      { title: 'Rich Reports & User Management', desc: 'Comprehensive outputs and cross-device sync', icon: 'mdi-chart-line', color: 'warning' }
      ],
      projectHighlights: [
      { title: 'University Research', subtitle: 'Institute for Medical Informatics, Heidelberg University', icon: 'mdi-school', color: 'success' },
      { title: 'Academic Year 2025', subtitle: 'Latest healthcare technology', icon: 'mdi-calendar', color: 'info' },
      { title: 'CDISC Compliant', subtitle: 'Industry standard validation', icon: 'mdi-certificate', color: 'warning' },
      { title: '90% Time Reduction', subtitle: 'Automated validation efficiency', icon: 'mdi-speedometer', color: 'error' }
      ],
      userGuideNavigation: [
      { id: 'system-overview', title: 'System Design', icon: 'mdi-layers', color: 'primary' },
      { id: 'metadata-workflow', title: 'Metadata Processing', icon: 'mdi-workflow', color: 'secondary' },
      { id: 'test-algorithms', title: 'Test Algorithms', icon: 'mdi-brain', color: 'success' },
      { id: 'logic-editor', title: 'Logic Editor', icon: 'mdi-code-braces', color: 'warning' },
      { id: 'core-features', title: 'Core Features', icon: 'mdi-star-four-points', color: 'indigo' }
      ],
      coreObjectives: [
      { title: 'Automation', description: 'Automated validation workflows reducing manual effort by 90%', icon: 'mdi-robot', color: 'primary' },
      { title: 'Traceability', description: 'Complete audit trails for all validation activities and decisions', icon: 'mdi-timeline-text', color: 'secondary' },
      { title: 'Accuracy', description: 'Precise validation through hybrid LLM and rule-based algorithms', icon: 'mdi-target', color: 'success' },
      { title: 'Reproducibility', description: 'Consistent results across different environments and sessions', icon: 'mdi-repeat', color: 'warning' },
      { title: 'Norm Compliance', description: 'Full adherence to CDISC ODM 1.3.2 standards and best practices', icon: 'mdi-certificate', color: 'info' },
      { title: 'Scalability', description: 'Containerized architecture supporting large-scale clinical studies', icon: 'mdi-expand-all', color: 'error' }
      ],
      keyBenefits: [
      {
        title: 'Automated Validation',
        description: 'Intelligent ODM structure validation with detailed error reporting',
        icon: 'mdi-check-circle',
        color: 'success'
      },
      {
        title: 'Visual Analytics',
        description: 'Interactive diagrams and visual metadata representations',
        icon: 'mdi-chart-timeline-variant',
        color: 'primary'
      },
      {
        title: 'AI-Powered Testing',
        description: 'LLM for generating realistic test scenarios',
        icon: 'mdi-robot',
        color: 'secondary'
      },
      {
        title: 'Multi-Language Support',
        description: 'Full internationalization with dynamic language switching',
        icon: 'mdi-translate',
        color: 'info'
      },
      {
        title: 'Comprehensive Reporting',
        description: 'Export results in HTML, PDF, Word, and JSON formats',
        icon: 'mdi-file-document-multiple',
        color: 'warning'
      },
      {
        title: 'Cross-Device Sync',
        description: 'Access your work from any device with persistent user sessions',
        icon: 'mdi-sync',
        color: 'purple'
      },
      ],
      gettingStartedSteps: [
      {
        title: 'Upload Your ODM File',
        description: 'Navigate to the Home section and upload your ODM XML file. The system validates structure and extracts metadata.',
        color: 'primary',
        icon: 'mdi-upload',
        tips: ['XML validation', 'Instant feedback', 'Error detection']
      },
      {
        title: 'Explore Metadata',
        description: 'Review extracted metadata through interactive tables and visual diagrams showing relationships between forms, item groups, and items.',
        color: 'success',
        icon: 'mdi-database-search',
        tips: ['ER diagrams', 'Searchable tables', 'Multi-language']
      },
      {
        title: 'Generate Test Cases',
        description: 'Create comprehensive test cases using AI algorithms or random data generation methods.',
        color: 'warning',
        icon: 'mdi-auto-fix',
        tips: ['AI generation', 'Custom count', 'Realistic data']
      },
      {
        title: 'Execute Tests',
        description: 'Run automated Selenium tests to validate ODM structure and data integrity with real-time monitoring.',
        color: 'error',
        icon: 'mdi-play-circle',
        tips: ['Selenium tests', 'Live monitoring', 'Detailed logs']
      },
      {
        title: 'Review & Export',
        description: 'Analyze test results through test reports and export data in multiple formats.',
        color: 'info',
        icon: 'mdi-download',
        tips: ['Test reports', 'Multi-format', 'Comprehensive docs']
      }
      ],
      appSections: [
      {
        title: 'Home - File Management',
        description: 'The Home section is your starting point for uploading and managing ODM files. Here you can see an overview of your uploaded file and system statistics.',
        color: 'primary',
        icon: 'mdi-home',
        navigationTarget: 'home',
        features: [
        {
          name: 'File Upload',
          description: 'Upload ODM XML files with drag-and-drop support',
          icon: 'mdi-upload',
          color: 'primary'
        },
        {
          name: 'File Validation',
          description: 'Automatic syntax validation and error reporting',
          icon: 'mdi-check-circle',
          color: 'success'
        },
        {
          name: 'ODM Statistics',
          description: 'Overview of forms, items, and metadata counts',
          icon: 'mdi-chart-bar',
          color: 'info'
        },
        {
          name: 'Language Selection',
          description: 'Choose display language for multi-language ODM files',
          icon: 'mdi-translate',
          color: 'secondary'
        }
        ]
      },
      {
        title: 'Metadata - Structure Analysis',
        description: 'Explore and analyze the structure of your ODM file through interactive tables and visual diagrams. View relationships between forms, item groups, and individual items.',
        color: 'success',
        icon: 'mdi-database',
        navigationTarget: 'metadata',
        features: [
        {
          name: 'Interactive Tables',
          description: 'Browse forms, item groups, items, and code lists',
          icon: 'mdi-table',
          color: 'primary'
        },
        {
          name: 'ER Diagrams',
          description: 'Visual representation of metadata relationships',
          icon: 'mdi-graph',
          color: 'success'
        },
        {
          name: 'Method & Condition Definitions',
          description: 'View and edit calculation methods and conditions',
          icon: 'mdi-function',
          color: 'warning'
        },
        {
          name: 'Metadata Export',
          description: 'Export metadata in JSON format for external use',
          icon: 'mdi-export',
          color: 'info'
        }
        ]
      },
      {
        title: 'Test Cases - Generation & Management',
        description: 'Generate, view, and manage test cases for your ODM structure. Create realistic test data and validate calculation rules.',
        color: 'warning',
        icon: 'mdi-format-list-checks',
        navigationTarget: 'test-cases',
        features: [
        {
          name: 'AI-Powered Generation',
          description: 'Generate realistic test data using AI algorithms',
          icon: 'mdi-brain',
          color: 'primary'
        },
        {
          name: 'Interactive Editing',
          description: 'Modify test case answers and see real-time recalculation',
          icon: 'mdi-pencil',
          color: 'success'
        },
        {
          name: 'Condition Validation',
          description: 'Automatic validation of conditional logic',
          icon: 'mdi-check-network',
          color: 'warning'
        },
        {
          name: 'Test Execution',
          description: 'Run automated Selenium tests on generated data',
          icon: 'mdi-play',
          color: 'error'
        }
        ]
      },
      {
        title: 'Documentation - Export Center',
        description: 'Export and download your ODM analysis in various formats. Choose from HTML, PDF, or Word formats with different content options including metadata, test cases, and calculation reports.',
        color: 'info',
        icon: 'mdi-download-multiple',
        navigationTarget: 'documentation',
        features: [
        {
          name: 'Multiple Export Formats',
          description: 'Export in HTML, PDF, or Word format',
          icon: 'mdi-file-export',
          color: 'primary'
        },
        {
          name: 'Flexible Content Selection',
          description: 'Choose between metadata only, test cases, or complete documentation',
          icon: 'mdi-format-list-checks',
          color: 'success'
        },
        {
          name: 'Calculation Reports',
          description: 'Detailed logs and calculation step documentation',
          icon: 'mdi-calculator',
          color: 'warning'
        },
        {
          name: 'Visual Diagrams',
          description: 'Export metadata tree view and ER diagrams as SVG',
          icon: 'mdi-file-tree',
          color: 'info'
        }
        ]
      }
      ],
      technologies: [
      { name: 'Python', color: 'blue', icon: 'mdi-language-python' },
      { name: 'Flask', color: 'green', icon: 'mdi-flask' },
      { name: 'Vue.js', color: 'success', icon: 'mdi-vuejs' },
      { name: 'Vuetify', color: 'indigo', icon: 'mdi-material-design' },
      { name: 'Selenium', color: 'orange', icon: 'mdi-robot' },
      { name: 'XML/ODM', color: 'purple', icon: 'mdi-xml' },
      { name: 'Allure', color: 'red', icon: 'mdi-chart-line' },
      { name: 'Celery', color: 'teal', icon: 'mdi-cogs' }
      ]
    }
  },
  props: {
    darkMode: Boolean
  },
  methods: {
    navigateToPage(pageName) {
      this.$emit('navigate-to-page', pageName);
    },
    scrollToSection(sectionId) {
      this.$nextTick(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    }
  }
}
