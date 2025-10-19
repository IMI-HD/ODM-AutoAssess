/**
 * Profile Page Component
 * Modern Vue.js component for user profile management
 */

export default {
  name: 'ProfilePage',
  props: {
    user: {
      type: Object,
      required: true
    },
    projects: {
      type: Array,
      default: () => []
    }
  },
  template: `
    <div class="profile-page">
      <v-container class="py-8">
        <!-- Back Button -->
        <v-row class="mb-4">
          <v-col>
            <v-btn
              outlined
              color="primary"
              @click="$emit('go-dashboard')"
              class="mb-4"
            >
              <v-icon left>mdi-arrow-left</v-icon>
              Back to Dashboard
            </v-btn>
          </v-col>
        </v-row>

        <!-- Profile Header Section -->
        <v-row class="mb-6">
          <v-col cols="12">
            <v-card class="profile-header-card" elevation="4">
              <div class="profile-header-content">
                <div class="profile-avatar-section">
                  <v-avatar size="100" class="profile-avatar">
                    <v-icon size="50" color="white">mdi-account</v-icon>
                  </v-avatar>
                </div>
                <div class="profile-info-section">
                  <h1 class="profile-username">{{ user.username }}</h1>
                  <p v-if="user.email" class="profile-email">
                    <v-icon color="primary" class="mr-2">mdi-email</v-icon>
                    {{ user.email }}
                  </p>
                  <div class="profile-stats">
                    <div class="stat-item">
                      <span class="stat-number">{{ projects.length }}</span>
                      <span class="stat-label">Total Projects</span>
                    </div>
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on, attrs }">
                        <div class="stat-item" v-bind="attrs" v-on="on">
                          <span class="stat-number">{{ activeProjectsCount }}</span>
                          <span class="stat-label">Active</span>
                        </div>
                      </template>
                      <span>Projects updated within the last 30 days</span>
                    </v-tooltip>
                    <div class="stat-item">
                      <span class="stat-number">{{ lastActivity }}</span>
                      <span class="stat-label">Last Activity</span>
                    </div>
                  </div>
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>

        <!-- Projects Section -->
        <v-row>
          <v-col cols="12">
            <v-card class="projects-section-card" elevation="4">
              <v-card-title class="projects-section-header">
                <v-icon color="primary" class="mr-3" size="28">mdi-folder-multiple</v-icon>
                <span class="section-title">Your Projects</span>
                <v-spacer></v-spacer>
                <v-chip color="primary" outlined small>
                  {{ projects.length }} {{ projects.length === 1 ? 'Project' : 'Projects' }}
                </v-chip>
              </v-card-title>
              
              <v-card-text class="projects-content">
                <div v-if="projects.length > 0" class="projects-grid">
                  <v-card
                    v-for="(project, index) in projects"
                    :key="project.id"
                    class="project-card"
                    elevation="2"
                    hover
                  >
                    <v-card-text class="project-card-content">
                      <div class="project-header">
                        <div class="project-icon">
                          <v-avatar color="primary" size="40">
                            <v-icon color="white" size="20">mdi-file-document</v-icon>
                          </v-avatar>
                        </div>
                        <div class="project-info">
                          <h3 class="project-title">{{ project.project_name }}</h3>
                          <p v-if="project.odm_filename" class="project-filename">
                            {{ project.odm_filename }}
                          </p>
                        </div>
                      </div>
                      
                      <div class="project-metadata">
                        <div class="metadata-item">
                          <v-tooltip bottom>
                            <template v-slot:activator="{ on, attrs }">
                              <div v-bind="attrs" v-on="on" class="metadata-row">
                                <v-icon size="14" color="grey darken-1">mdi-calendar-plus</v-icon>
                                <span class="metadata-text">{{ formatRelativeDate(project.created_at) }}</span>
                              </div>
                            </template>
                            <span>Created: {{ formatDetailedDate(project.created_at) }}</span>
                          </v-tooltip>
                        </div>
                        
                        <div v-if="project.updated_at && project.updated_at !== project.created_at" class="metadata-item">
                          <v-tooltip bottom>
                            <template v-slot:activator="{ on, attrs }">
                              <div v-bind="attrs" v-on="on" class="metadata-row">
                                <v-icon size="14" color="grey darken-1">mdi-calendar-edit</v-icon>
                                <span class="metadata-text">{{ formatRelativeDate(project.updated_at) }}</span>
                              </div>
                            </template>
                            <span>Updated: {{ formatDetailedDate(project.updated_at) }}</span>
                          </v-tooltip>
                        </div>
                      </div>
                      
                      <div class="project-actions">
                        <v-btn
                          color="secondary"
                          small
                          outlined
                          @click="openRenameDialog(project)"
                          class="mr-2"
                        >
                          <v-icon size="16">mdi-pencil</v-icon>
                        </v-btn>
                        <v-btn
                          color="primary"
                          small
                          outlined
                          @click="loadProject(project.id)"
                          :loading="loadingProject === project.id"
                          class="mr-2"
                        >
                          <v-icon left size="16">mdi-folder-open</v-icon>
                          Load
                        </v-btn>
                        <v-btn
                          color="error"
                          small
                          outlined
                          @click="confirmDeleteProject(project)"
                        >
                          <v-icon size="16">mdi-delete</v-icon>
                        </v-btn>
                      </div>
                    </v-card-text>
                </div>
                
                <!-- Empty State -->
                <div v-else class="empty-state">
                  <v-icon size="80" color="grey lighten-2" class="mb-4">mdi-folder-plus</v-icon>
                  <h3 class="empty-state-title">No projects yet</h3>
                  <p class="empty-state-text">Create your first project to start analyzing ODM files!</p>
                  <v-btn
                    color="primary"
                    large
                    @click="$emit('navigate-to-page', 'add-project')"
                    class="mt-4"
                  >
                    <v-icon left>mdi-plus</v-icon>
                    Create New Project
                  </v-btn>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <!-- Account Actions Section -->
        <v-row class="mt-6">
          <v-col cols="12">
            <v-card class="actions-card" elevation="4">
              <v-card-title class="actions-header">
                <v-icon color="primary" class="mr-3" size="28">mdi-cog</v-icon>
                <span class="section-title">Account Actions</span>
              </v-card-title>
              
              <v-card-text class="actions-content">
                <div class="actions-grid">
                  <v-btn
                    color="primary"
                    large
                    class="action-btn"
                    @click="$emit('go-dashboard')"
                  >
                    <v-icon left>mdi-view-dashboard</v-icon>
                    Go to Dashboard
                  </v-btn>
                  
                  <v-btn
                    color="secondary"
                    large
                    class="action-btn"
                    @click="changePassword"
                  >
                    <v-icon left>mdi-key</v-icon>
                    Change Password
                  </v-btn>
                  
                  <v-btn
                    color="error"
                    large
                    class="action-btn"
                    @click="confirmLogout"
                  >
                    <v-icon left>mdi-logout</v-icon>
                    Logout
                  </v-btn>
                  
                  <v-btn
                    color="error"
                    outlined
                    large
                    class="action-btn"
                    @click="confirmClearAllData"
                  >
                    <v-icon left>mdi-delete-sweep</v-icon>
                    Clear All Data
                  </v-btn>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
      
      <!-- Rename Project Dialog -->
      <v-dialog v-model="renameDialog.show" max-width="500">
        <v-card>
          <v-card-title class="headline d-flex align-center">
            <v-icon color="secondary" class="mr-3">mdi-pencil</v-icon>
            Rename Project
          </v-card-title>
          <v-card-text class="py-4">
            <v-text-field
              v-model="renameDialog.newName"
              label="New Project Name"
              outlined
              :rules="[
                v => !!v || 'Project name is required',
                v => v.length >= 3 || 'Project name must be at least 3 characters',
                v => v.length <= 100 || 'Project name must be less than 100 characters'
              ]"
              counter="100"
              autofocus
            ></v-text-field>
          </v-card-text>
          <v-card-actions class="px-6 pb-4">
            <v-spacer></v-spacer>
            <v-btn 
              text 
              @click="closeRenameDialog"
              :disabled="renameDialog.loading"
            >
              Cancel
            </v-btn>
            <v-btn 
              color="secondary" 
              @click="renameProject"
              :loading="renameDialog.loading"
              :disabled="!renameDialog.newName || renameDialog.newName.length < 3"
            >
              Rename Project
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
      
      <!-- Confirmation Dialogs -->
      <v-dialog v-model="confirmDialog.show" max-width="500">
        <v-card>
          <v-card-title class="headline d-flex align-center">
            <v-icon :color="confirmDialog.color" class="mr-3">{{ confirmDialog.icon || 'mdi-alert-circle' }}</v-icon>
            {{ confirmDialog.title }}
          </v-card-title>
          <v-card-text class="py-4">
            {{ confirmDialog.message }}
          </v-card-text>
          <v-card-actions class="px-6 pb-4">
            <v-spacer></v-spacer>
            <v-btn 
              text 
              @click="confirmDialog.show = false"
              :disabled="confirmDialog.loading"
            >
              Cancel
            </v-btn>
            <v-btn 
              :color="confirmDialog.color" 
              @click="confirmDialog.action"
              :loading="confirmDialog.loading"
            >
              {{ confirmDialog.confirmText }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
  `,
  data() {
    return {

      loadingProject: null,
      renameDialog: {
        show: false,
        project: null,
        newName: '',
        loading: false
      },
      confirmDialog: {
        show: false,
        title: '',
        message: '',
        confirmText: 'Confirm',
        color: 'primary',
        action: null,
        loading: false
      }
    };
  },
  computed: {
    activeProjectsCount() {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      return this.projects.filter(p => {
        if (!p.updated_at) return false;
        const updatedDate = new Date(p.updated_at + (p.updated_at.includes('Z') ? '' : 'Z'));
        return updatedDate >= thirtyDaysAgo;
      }).length;
    },
    
    lastActivity() {
      if (this.projects.length === 0) return 'N/A';
      const latest = this.projects[0];
      return latest.updated_at ? this.formatDate(latest.updated_at) : 'N/A';
    }
  },
  methods: {
    formatDate(dateString) {
      if (!dateString) return 'Unknown';
      try {
        // Handle SQLite timestamp format (YYYY-MM-DD HH:MM:SS)
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
          // If still invalid, try to parse manually
          const parts = dateString.split(' ');
          if (parts.length >= 1) {
            return parts[0]; // Return just the date part
          }
          return 'Invalid date';
        }
        return date.toLocaleDateString();
      } catch (error) {
        console.warn('Error formatting date:', dateString, error);
        return 'Invalid date';
      }
    },

    // Format relative date (similar to main.js formatProjectDate)
    formatRelativeDate(dateString) {
      if (!dateString) return 'Unknown';
      
      try {
        // Assume dateString is in UTC format, append 'Z' if not present
        const utcDateString = dateString.includes('Z') ? dateString : dateString + 'Z';
        const date = new Date(utcDateString);
        if (isNaN(date.getTime())) {
          return 'Invalid date';
        }
        
        const now = new Date();
        const diffTime = now - date;
        const diffMinutes = Math.floor(diffTime / (1000 * 60));
        const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const diffWeeks = Math.floor(diffDays / 7);
        const diffMonths = Math.floor(diffDays / 30);
        
        if (diffMinutes < 1) return 'Just now';
        if (diffMinutes < 60) return `${diffMinutes} min${diffMinutes !== 1 ? 's' : ''} ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
        if (diffWeeks < 4) return `${diffWeeks} week${diffWeeks !== 1 ? 's' : ''} ago`;
        if (diffMonths < 12) return `${diffMonths} month${diffMonths !== 1 ? 's' : ''} ago`;
        
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
      } catch (error) {
        console.warn('Error formatting relative date:', dateString, error);
        return 'Invalid date';
      }
    },

    // Format detailed date for tooltips
    formatDetailedDate(dateString) {
      if (!dateString) return 'Unknown date';
      
      try {
        // Assume dateString is in UTC format, append 'Z' if not present
        const utcDateString = dateString.includes('Z') ? dateString : dateString + 'Z';
        const date = new Date(utcDateString);
        if (isNaN(date.getTime())) {
          return 'Invalid date';
        }
        
        return date.toLocaleString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        });
      } catch (error) {
        console.warn('Error formatting detailed date:', dateString, error);
        return 'Invalid date';
      }
    },
    
    // Open rename dialog
    openRenameDialog(project) {
      this.renameDialog.project = project;
      this.renameDialog.newName = project.project_name;
      this.renameDialog.show = true;
    },
    
    // Close rename dialog
    closeRenameDialog() {
      this.renameDialog.show = false;
      this.renameDialog.project = null;
      this.renameDialog.newName = '';
      this.renameDialog.loading = false;
    },
    
    // Rename project
    async renameProject() {
      if (!this.renameDialog.newName || this.renameDialog.newName.trim().length < 3) {
        return;
      }
      
      this.renameDialog.loading = true;
      
      try {
        const response = await fetch(`/api/projects/${this.renameDialog.project.id}/rename`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            new_name: this.renameDialog.newName.trim()
          })
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          this.$emit('show-snackbar', 'Project renamed successfully!', 'success');
          // Update the local project name
          this.renameDialog.project.project_name = this.renameDialog.newName.trim();
          // Emit event to refresh projects list
          this.$emit('refresh-projects');
          this.closeRenameDialog();
        } else {
          this.$emit('show-snackbar', data.message || 'Failed to rename project', 'error');
        }
      } catch (error) {
        console.error('Rename project error:', error);
        this.$emit('show-snackbar', 'Error renaming project', 'error');
      } finally {
        this.renameDialog.loading = false;
      }
    },
    
    async loadProject(projectId) {
      this.loadingProject = projectId;
      try {
        const response = await fetch(`/api/projects/${projectId}/load`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          const projectData = data.project;
          
          // Update the main app with loaded project data
          this.$emit('update-odm-data', {
            odm_info: projectData.odm_info,
            stats: projectData.stats,
            currentProject: {
              id: projectData.id,
              project_name: projectData.project_name,
              odm_filename: projectData.odm_filename,
              created_at: projectData.created_at,
              updated_at: projectData.updated_at
            },
            metadata_html: projectData.metadata_html || '',
            testCases_html: projectData.testCases_html || '',
            table_condition_defs_html: projectData.table_condition_defs_html || '',
            table_method_defs_html: projectData.table_method_defs_html || '',
          });
          
          this.$emit('show-snackbar', 'Project loaded successfully!', 'success');
          // Navigate to dashboard after successful load
          this.$emit('go-dashboard');
        } else {
          this.$emit('show-snackbar', data.message || 'Failed to load project', 'error');
        }
      } catch (error) {
        console.error('Load project error:', error);
        this.$emit('show-snackbar', 'Error loading project', 'error');
      } finally {
        this.loadingProject = null;
      }
    },
    
    confirmDeleteProject(project) {
      this.confirmDialog = {
        show: true,
        title: 'Delete Project',
        message: `Are you sure you want to delete "${project.project_name}"? This action cannot be undone.`,
        confirmText: 'Delete',
        color: 'error',
        action: () => this.deleteProject(project.id),
        loading: false
      };
    },
    
    async deleteProject(projectId) {
      this.confirmDialog.loading = true;
      try {
        const response = await fetch(`/api/projects/${projectId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
          this.$emit('show-snackbar', 'Project deleted successfully!', 'success');
          // Emit event to refresh projects list instead of reloading
          this.$emit('refresh-projects');
          
          // Reload the window after successful project deletion
          window.location.reload();
        } else {
          this.$emit('show-snackbar', data.message || 'Failed to delete project', 'error');
        }
        
        this.confirmDialog.show = false;
      } catch (error) {
        console.error('Delete project error:', error);
        this.$emit('show-snackbar', 'Error deleting project', 'error');
      } finally {
        this.confirmDialog.loading = false;
      }
    },
    
    changePassword() {
      this.$emit('navigate', 'forgot-password');
    },
    
    confirmLogout() {
      this.confirmDialog = {
        show: true,
        title: 'Logout',
        message: 'Are you sure you want to logout?',
        confirmText: 'Logout',
        color: 'error',
        action: () => this.logout(),
        loading: false
      };
    },
    
    async logout() {
      this.confirmDialog.loading = true;
      try {
        const response = await fetch('/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        const data = await response.json();
        
        if (data.status === 'success') {
          window.location.reload();
        } else {
          this.$emit('show-snackbar', 'Logout failed: ' + data.message, 'error');
        }
      } catch (error) {
        console.error('Logout error:', error);
        this.$emit('show-snackbar', 'An error occurred during logout', 'error');
      } finally {
        this.confirmDialog.loading = false;
        this.confirmDialog.show = false;
      }
    },
    
    confirmClearAllData() {
      this.confirmDialog = {
        show: true,
        title: 'Delete All Projects & Data',
        message: 'This will permanently delete ALL your projects and associated data. This action cannot be undone.',
        confirmText: 'Delete All Data',
        color: 'error',
        action: () => this.clearAllData(),
        loading: false
      };
    },
    
    async clearAllData() {
      this.confirmDialog.loading = true;
      try {
        // Delete all user data
        this.$emit('show-snackbar', 'Deleting all projects and data...', 'info');
        
        const response = await fetch('/api/user/clear_all_data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        if (response.ok) {
          this.$emit('show-snackbar', 'All data deleted successfully', 'success');
          // Refresh the projects list
          window.location.reload();
        } else {
          const errorData = await response.json();
          this.$emit('show-snackbar', errorData.message || 'Failed to delete data', 'error');
        }
        
        this.confirmDialog.show = false;
      } catch (error) {
        console.error('Clear data error:', error);
        this.$emit('show-snackbar', 'Error clearing data', 'error');
      } finally {
        this.confirmDialog.loading = false;
      }
    }
  }
};