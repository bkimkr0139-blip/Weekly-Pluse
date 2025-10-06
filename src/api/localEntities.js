// Local entities that replace base44 entities
import localStorageService from '../services/localStorageService.js';

// Mock API responses with delays to simulate real API calls
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const API_BASE = 'http://193.122.107.159:3001/api';

export const Report = {
  async find(query = {}) {
    try {
      const response = await fetch(`${API_BASE}/reports`);
      if (!response.ok) throw new Error('Failed to fetch reports');
      let reports = await response.json();
      
      // Apply client-side filters
      if (query.authorId || query.created_by) {
        const authorId = query.authorId || query.created_by;
        reports = reports.filter(r => r.authorId === authorId || r.created_by === authorId);
      }
      if (query.teamId) {
        reports = reports.filter(r => r.teamId === query.teamId);
      }
      if (query.status) {
        reports = reports.filter(r => r.status === query.status);
      }
      if (query.organizationId) {
        reports = reports.filter(r => r.organizationId === query.organizationId);
      }
      
      console.log('Report.find() returned:', reports.length, 'reports', query);
      return reports;
    } catch (error) {
      console.error('Report.find() error:', error);
      return [];
    }
  },

  async filter(query = {}) {
    return this.find(query);
  },

  async findById(id) {
    try {
      const reports = await this.find();
      return reports.find(r => r.id === id);
    } catch (error) {
      console.error('Report.findById() error:', error);
      return null;
    }
  },

  async create(data) {
    try {
      const currentUser = JSON.parse(localStorage.getItem('current_user') || '{}');
      const reportData = {
        ...data,
        authorId: data.authorId || currentUser.id,
        created_by: data.created_by || currentUser.email,
        status: data.status || 'draft'
      };
      
      const response = await fetch(`${API_BASE}/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportData)
      });
      
      if (!response.ok) throw new Error('Failed to create report');
      const report = await response.json();
      console.log('Report.create() success:', report);
      return report;
    } catch (error) {
      console.error('Report.create() error:', error);
      throw error;
    }
  },

  async update(id, data) {
    try {
      const response = await fetch(`${API_BASE}/reports/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) throw new Error('Failed to update report');
      const result = await response.json();
      console.log('Report.update() success:', result);
      return result.report;
    } catch (error) {
      console.error('Report.update() error:', error);
      throw error;
    }
  },

  async delete(id) {
    try {
      const response = await fetch(`${API_BASE}/reports/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete report');
      console.log('Report.delete() success:', id);
      return true;
    } catch (error) {
      console.error('Report.delete() error:', error);
      throw error;
    }
  }
};

export const SummaryReport = {
  async generate(reportIds) {
    await delay(500);
    const reports = localStorageService.getReports().filter(r => reportIds.includes(r.id));
    
    // Generate a mock summary
    return {
      id: Date.now().toString(),
      title: 'Weekly Team Summary',
      reports: reportIds,
      summary: {
        totalReports: reports.length,
        completedTasks: Math.floor(Math.random() * 20) + 10,
        ongoingProjects: Math.floor(Math.random() * 10) + 3,
        teamCollaboration: 'Excellent team collaboration noted across all reports',
        keyAccomplishments: reports.flatMap(r => r.data.accomplishments ? [r.data.accomplishments] : []).join('; '),
        upcomingGoals: reports.flatMap(r => r.data.next_week ? [r.data.next_week] : []).join('; ')
      },
      generatedAt: new Date().toISOString()
    };
  }
};

export const ChatHistory = {
  async find(query = {}) {
    await delay(200);
    let chatHistory = localStorageService.getChatHistory();
    
    if (query.userId) {
      chatHistory = chatHistory.filter(c => c.userId === query.userId);
    }
    
    return chatHistory;
  },

  async create(message) {
    await delay(300);
    return localStorageService.addChatMessage(message);
  }
};

export const ReportTemplate = {
  async find(query = {}) {
    await delay(200);
    let templates = localStorageService.getTemplates();
    
    if (query.organizationId) {
      templates = templates.filter(t => t.organizationId === query.organizationId);
    }
    if (query.isActive !== undefined) {
      templates = templates.filter(t => t.isActive === query.isActive);
    }
    
    return templates;
  },

  async findById(id) {
    await delay(200);
    const templates = localStorageService.getTemplates();
    return templates.find(t => t.id === id);
  },

  async create(data) {
    await delay(400);
    const templates = localStorageService.getTemplates();
    const newTemplate = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      isActive: true
    };
    templates.push(newTemplate);
    localStorageService.set(localStorageService.keys.templates, templates);
    return newTemplate;
  },

  async update(id, data) {
    await delay(300);
    const templates = localStorageService.getTemplates();
    const index = templates.findIndex(t => t.id === id);
    if (index !== -1) {
      templates[index] = { ...templates[index], ...data };
      localStorageService.set(localStorageService.keys.templates, templates);
      return templates[index];
    }
    return null;
  }
};

export const Organization = {
  async find(query = {}) {
    await delay(200);
    let organizations = localStorageService.getOrganizations();
    
    if (query.isActive !== undefined) {
      organizations = organizations.filter(o => o.isActive === query.isActive);
    }
    
    return organizations;
  },

  async findById(id) {
    await delay(200);
    const organizations = localStorageService.getOrganizations();
    return organizations.find(o => o.id === id);
  }
};

export const Team = {
  async find(query = {}) {
    await delay(200);
    let teams = localStorageService.getTeams();
    
    if (query.organizationId) {
      teams = teams.filter(t => t.organizationId === query.organizationId);
    }
    if (query.isActive !== undefined) {
      teams = teams.filter(t => t.isActive === query.isActive);
    }
    
    return teams;
  },

  async findById(id) {
    await delay(200);
    const teams = localStorageService.getTeams();
    return teams.find(t => t.id === id);
  },

  async create(data) {
    await delay(400);
    const teams = localStorageService.getTeams();
    const newTeam = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      isActive: true,
      memberIds: data.memberIds || []
    };
    teams.push(newTeam);
    localStorageService.set(localStorageService.keys.teams, teams);
    return newTeam;
  },

  async update(id, data) {
    await delay(300);
    const teams = localStorageService.getTeams();
    const index = teams.findIndex(t => t.id === id);
    if (index !== -1) {
      teams[index] = { ...teams[index], ...data };
      localStorageService.set(localStorageService.keys.teams, teams);
      return teams[index];
    }
    return null;
  }
};

export const TeamReport = {
  async findByTeam(teamId) {
    await delay(300);
    const reports = localStorageService.getReports();
    return reports.filter(r => r.teamId === teamId);
  }
};

// Auth service replacement
export const User = {
  async getCurrentUser() {
    await delay(200);
    // localStorage에서 직접 current_user 읽기
    const currentUserStr = localStorage.getItem('current_user');
    if (!currentUserStr) return null;
    
    try {
      const currentUser = JSON.parse(currentUserStr);
      console.log('User.getCurrentUser() returned:', currentUser);
      return currentUser;
    } catch (error) {
      console.error('Error parsing current_user:', error);
      return null;
    }
  },

  async find(query = {}) {
    await delay(200);
    let users = localStorageService.getUsers();
    
    if (query.teamId) {
      users = users.filter(u => u.teamId === query.teamId);
    }
    if (query.organizationId) {
      users = users.filter(u => u.organizationId === query.organizationId);
    }
    if (query.role) {
      users = users.filter(u => u.role === query.role);
    }
    if (query.isActive !== undefined) {
      users = users.filter(u => u.isActive === query.isActive);
    }
    
    return users;
  },

  async findById(id) {
    await delay(200);
    const users = localStorageService.getUsers();
    return users.find(u => u.id === id);
  },

  async create(data) {
    await delay(400);
    return localStorageService.addUser(data);
  },

  async update(id, data) {
    await delay(300);
    return localStorageService.updateUser(id, data);
  },

  async login(credentials) {
    await delay(500);
    const users = localStorageService.getUsers();
    const user = users.find(u => u.email === credentials.email);
    
    if (user) {
      localStorageService.setCurrentUser({ id: user.id, role: user.role });
      return { user, token: 'mock-jwt-token' };
    }
    throw new Error('Invalid credentials');
  },

  async logout() {
    await delay(200);
    localStorageService.setCurrentUser(null);
    return true;
  },

  switchUser(userId) {
    const users = localStorageService.getUsers();
    const user = users.find(u => u.id === userId);
    if (user) {
      localStorageService.setCurrentUser({ id: user.id, role: user.role });
      return user;
    }
    return null;
  }
};
