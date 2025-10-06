// Local Storage Service for managing application data
class LocalStorageService {
  constructor() {
    this.keys = {
      reports: 'weekly_pulse_reports',
      users: 'weekly_pulse_users',
      teams: 'weekly_pulse_teams',
      templates: 'weekly_pulse_templates',
      organizations: 'weekly_pulse_organizations',
      currentUser: 'weekly_pulse_current_user',
      chatHistory: 'weekly_pulse_chat_history'
    };
    this.initializeDefaultData();
  }

  initializeDefaultData() {
    // Initialize default data if not exists
    if (!this.get(this.keys.users)) {
      this.set(this.keys.users, [
        {
          id: '1',
          name: 'Admin User',
          email: 'admin@company.com',
          role: 'admin',
          teamId: '1',
          organizationId: '1',
          avatar: null,
          createdAt: new Date().toISOString(),
          isActive: true
        },
        {
          id: '2', 
          name: 'Team Leader',
          email: 'leader@company.com',
          role: 'team_leader',
          teamId: '1',
          organizationId: '1',
          avatar: null,
          createdAt: new Date().toISOString(),
          isActive: true
        },
        {
          id: '3',
          name: 'Team Member 1',
          email: 'member1@company.com', 
          role: 'member',
          teamId: '1',
          organizationId: '1',
          avatar: null,
          createdAt: new Date().toISOString(),
          isActive: true
        },
        {
          id: '4',
          name: 'Team Member 2',
          email: 'member2@company.com',
          role: 'member', 
          teamId: '2',
          organizationId: '1',
          avatar: null,
          createdAt: new Date().toISOString(),
          isActive: true
        }
      ]);
    }

    if (!this.get(this.keys.teams)) {
      this.set(this.keys.teams, [
        {
          id: '1',
          name: 'Development Team',
          description: 'Frontend and Backend Development',
          leaderId: '2',
          organizationId: '1',
          memberIds: ['2', '3'],
          createdAt: new Date().toISOString(),
          isActive: true
        },
        {
          id: '2', 
          name: 'Design Team',
          description: 'UI/UX Design and Graphics',
          leaderId: '4',
          organizationId: '1',
          memberIds: ['4'],
          createdAt: new Date().toISOString(),
          isActive: true
        }
      ]);
    }

    if (!this.get(this.keys.organizations)) {
      this.set(this.keys.organizations, [
        {
          id: '1',
          name: 'Weekly Pulse Company',
          description: 'Main organization for weekly pulse reporting',
          adminIds: ['1'],
          teamIds: ['1', '2'],
          createdAt: new Date().toISOString(),
          isActive: true
        }
      ]);
    }

    if (!this.get(this.keys.templates)) {
      this.set(this.keys.templates, [
        {
          id: '1',
          title: 'Weekly Development Report',
          description: 'Standard template for development team weekly reports',
          fields: [
            { id: 'accomplishments', label: 'This Week\'s Accomplishments', type: 'textarea', required: true },
            { id: 'challenges', label: 'Challenges Faced', type: 'textarea', required: false },
            { id: 'next_week', label: 'Plans for Next Week', type: 'textarea', required: true },
            { id: 'blockers', label: 'Blockers/Support Needed', type: 'textarea', required: false },
            { id: 'team_collaboration', label: 'Team Collaboration', type: 'textarea', required: false }
          ],
          organizationId: '1',
          createdBy: '1',
          createdAt: new Date().toISOString(),
          isActive: true
        },
        {
          id: '2',
          title: 'Design Team Weekly Report', 
          description: 'Template for design team weekly reports',
          fields: [
            { id: 'designs_completed', label: 'Designs Completed', type: 'textarea', required: true },
            { id: 'design_reviews', label: 'Design Reviews & Feedback', type: 'textarea', required: false },
            { id: 'upcoming_projects', label: 'Upcoming Design Projects', type: 'textarea', required: true },
            { id: 'tools_learning', label: 'New Tools/Techniques Learned', type: 'textarea', required: false }
          ],
          organizationId: '1',
          createdBy: '1',
          createdAt: new Date().toISOString(),
          isActive: true
        }
      ]);
    }

    if (!this.get(this.keys.reports)) {
      this.set(this.keys.reports, [
        {
          id: '1',
          title: 'Week 40 - Development Report',
          templateId: '1',
          authorId: '3',
          teamId: '1',
          organizationId: '1',
          status: 'submitted',
          data: {
            accomplishments: 'Completed user authentication system, implemented dashboard layout, fixed critical bugs in payment processing',
            challenges: 'Debugging complex state management issues, integrating third-party API with rate limiting',
            next_week: 'Start working on reporting module, optimize database queries, conduct code reviews',
            blockers: 'Need access to production database for performance testing',
            team_collaboration: 'Great collaboration with design team on new UI components'
          },
          submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '2',
          title: 'Week 40 - Design Team Report',
          templateId: '2', 
          authorId: '4',
          teamId: '2',
          organizationId: '1',
          status: 'draft',
          data: {
            designs_completed: 'New dashboard mockups, mobile app wireframes, updated brand guidelines',
            design_reviews: 'Received feedback on dashboard design, incorporated user testing results',
            upcoming_projects: 'Landing page redesign, mobile app visual design, illustration system',
            tools_learning: 'Exploring new prototyping tools, advanced Figma techniques'
          },
          submittedAt: null,
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]);
    }

    if (!this.get(this.keys.currentUser)) {
      this.set(this.keys.currentUser, {
        id: '1',
        role: 'admin'
      });
    }

    if (!this.get(this.keys.chatHistory)) {
      this.set(this.keys.chatHistory, []);
    }
  }

  get(key) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error getting from localStorage:', error);
      return null;
    }
  }

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Error setting to localStorage:', error);
      return false;
    }
  }

  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error removing from localStorage:', error);
      return false;
    }
  }

  clear() {
    try {
      Object.values(this.keys).forEach(key => {
        localStorage.removeItem(key);
      });
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }

  // Helper methods for specific data types
  getReports() {
    return this.get(this.keys.reports) || [];
  }

  getUsers() {
    return this.get(this.keys.users) || [];
  }

  getTeams() {
    return this.get(this.keys.teams) || [];
  }

  getTemplates() {
    return this.get(this.keys.templates) || [];
  }

  getOrganizations() {
    return this.get(this.keys.organizations) || [];
  }

  getCurrentUser() {
    return this.get(this.keys.currentUser);
  }

  getChatHistory() {
    return this.get(this.keys.chatHistory) || [];
  }

  setCurrentUser(user) {
    return this.set(this.keys.currentUser, user);
  }

  addReport(report) {
    const reports = this.getReports();
    const newReport = {
      ...report,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    reports.push(newReport);
    this.set(this.keys.reports, reports);
    return newReport;
  }

  updateReport(reportId, updates) {
    const reports = this.getReports();
    const index = reports.findIndex(r => r.id === reportId);
    if (index !== -1) {
      reports[index] = {
        ...reports[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      this.set(this.keys.reports, reports);
      return reports[index];
    }
    return null;
  }

  deleteReport(reportId) {
    const reports = this.getReports();
    const filtered = reports.filter(r => r.id !== reportId);
    this.set(this.keys.reports, filtered);
    return true;
  }

  addUser(user) {
    const users = this.getUsers();
    const newUser = {
      ...user,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      isActive: true
    };
    users.push(newUser);
    this.set(this.keys.users, users);
    return newUser;
  }

  updateUser(userId, updates) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      this.set(this.keys.users, users);
      return users[index];
    }
    return null;
  }

  addChatMessage(message) {
    const chatHistory = this.getChatHistory();
    const newMessage = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...message
    };
    chatHistory.push(newMessage);
    this.set(this.keys.chatHistory, chatHistory);
    return newMessage;
  }
}

export default new LocalStorageService();
