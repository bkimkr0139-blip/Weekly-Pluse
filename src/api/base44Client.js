// Updated base44Client.js to use local implementations
// This file now serves as a compatibility layer
import * as localEntities from './localEntities.js';
import * as localIntegrations from './localIntegrations.js';

// Mock client that doesn't require external dependencies
export const base44 = {
  entities: {
    Report: localEntities.Report,
    SummaryReport: localEntities.SummaryReport,
    ChatHistory: localEntities.ChatHistory,
    ReportTemplate: localEntities.ReportTemplate,
    Organization: localEntities.Organization,
    Team: localEntities.Team,
    TeamReport: localEntities.TeamReport
  },
  auth: localEntities.User,
  integrations: {
    Core: localIntegrations.Core
  }
};

// For backwards compatibility, also create a mock createClient function
export const createClient = (config) => {
  console.log('Using local mock client instead of base44 SDK');
  return base44;
};
