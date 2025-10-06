// Weekly Pulse Data Service
class DataService {
  constructor() {
    this.keys = {
      reports: 'wp_reports',
      users: 'wp_users',
      teams: 'wp_teams',
      templates: 'wp_templates',
      organizations: 'wp_organizations',
      currentUser: 'wp_current_user',
      chatHistory: 'wp_chat_history'
    }
    this.initializeData()
  }

  initializeData() {
    if (!this.get(this.keys.organizations)) {
      this.set(this.keys.organizations, [
        { id: '1', name: 'Main Company', type: 'company', parentId: null },
        { id: '2', name: 'Sales Division', type: 'division', parentId: '1' },
        { id: '3', name: 'Marketing Dept', type: 'department', parentId: '2' },
        { id: '4', name: 'Tech Division', type: 'division', parentId: '1' },
        { id: '5', name: 'Development Dept', type: 'department', parentId: '4' }
      ])
    }
    if (!this.get(this.keys.users)) {
      this.set(this.keys.users, [
        { id: '1', name: 'Admin User', email: 'admin@company.com', password: 'admin123', role: 'admin', teamId: '1', organizationId: '1', position: 'Administrator', phone: '010-1234-5678' },
        { id: '2', name: 'Manager Kim', email: 'manager@company.com', password: 'manager123', role: 'manager', teamId: '1', organizationId: '3', position: 'Team Leader', phone: '010-2345-6789' },
        { id: '3', name: 'User Lee', email: 'user1@company.com', password: 'user123', role: 'user', teamId: '1', organizationId: '5', position: 'Staff', phone: '010-3456-7890' }
      ])
    }
    if (!this.get(this.keys.teams)) {
      this.set(this.keys.teams, [
        { id: '1', name: 'Team A', managerId: '2', templateId: '1' },
        { id: '2', name: '영업팀', managerId: '2', templateId: '1' },
        { id: '3', name: '개발팀', managerId: '2', templateId: '1' },
        { id: '4', name: '연구개발팀', managerId: '2', templateId: '1' },
        { id: '5', name: '품질관리팀', managerId: '2', templateId: '1' }
      ])
    }
    if (!this.get(this.keys.templates)) {
      this.set(this.keys.templates, [
        { 
          id: '1', 
          name: 'Weekly Report', 
          isDefault: true,
          completedTasksTemplate: '완료한 업무를 입력하세요',
          plannedTasksTemplate: '예정된 업무를 입력하세요',
          description: '기본 주간 보고서 템플릿'
        }
      ])
    }
    if (!this.get(this.keys.reports)) {
      this.set(this.keys.reports, [])
    }
    if (!this.get(this.keys.chatHistory)) {
      this.set(this.keys.chatHistory, [])
    }
    if (!this.get(this.keys.currentUser)) {
      this.set(this.keys.currentUser, { id: '1', role: 'admin' })
    }
  }

  get(key) {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch (e) {
      return null
    }
  }

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (e) {
      return false
    }
  }

  getUsers() { return this.get(this.keys.users) || [] }
  saveUser(user) {
    const users = this.getUsers()
    const index = users.findIndex(u => u.id === user.id)
    if (index >= 0) {
      users[index] = { ...users[index], ...user }
    } else {
      user.id = Date.now().toString()
      users.push(user)
    }
    this.set(this.keys.users, users)
    return user
  }
  deleteUser(id) {
    const users = this.getUsers().filter(u => u.id !== id)
    this.set(this.keys.users, users)
  }
  getCurrentUser() {
    const current = this.get(this.keys.currentUser)
    return current ? this.getUsers().find(u => u.id === current.id) : null
  }
  setCurrentUser(userId) {
    const user = this.getUsers().find(u => u.id === userId)
    if (user) {
      this.set(this.keys.currentUser, { id: user.id, role: user.role })
      return user
    }
    return null
  }

  getReports() { return this.get(this.keys.reports) || [] }
  getReportsByUser(userId) { return this.getReports().filter(r => r.authorId === userId) }
  getReportsByStatus(status) { return this.getReports().filter(r => r.status === status) }
  getReportsByTeam(teamId) { 
    const users = this.getUsers().filter(u => u.teamId === teamId)
    const userIds = users.map(u => u.id)
    return this.getReports().filter(r => userIds.includes(r.authorId))
  }
  saveReport(report) {
    const reports = this.getReports()
    const index = reports.findIndex(r => r.id === report.id)
    const timestamp = new Date().toISOString()
    if (index >= 0) {
      reports[index] = { ...reports[index], ...report, updatedAt: timestamp }
    } else {
      report.id = Date.now().toString()
      report.createdAt = timestamp
      report.updatedAt = timestamp
      reports.push(report)
    }
    this.set(this.keys.reports, reports)
    return report
  }
  deleteReport(id) {
    const reports = this.getReports().filter(r => r.id !== id)
    this.set(this.keys.reports, reports)
  }
  bulkUpdateReports(ids, updates) {
    const reports = this.getReports()
    ids.forEach(id => {
      const index = reports.findIndex(r => r.id === id)
      if (index >= 0) {
        reports[index] = { ...reports[index], ...updates, updatedAt: new Date().toISOString() }
      }
    })
    this.set(this.keys.reports, reports)
  }

  getTeams() { return this.get(this.keys.teams) || [] }
  getTeamByName(name) {
    const teams = this.getTeams()
    return teams.find(t => t.name.includes(name) || name.includes(t.name))
  }
  
  getTemplates() { return this.get(this.keys.templates) || [] }
  getDefaultTemplate() { 
    const templates = this.getTemplates()
    return templates.find(t => t.isDefault) || templates[0]
  }
  saveTemplate(template) {
    const templates = this.getTemplates()
    const index = templates.findIndex(t => t.id === template.id)
    
    if (template.isDefault) {
      templates.forEach(t => { t.isDefault = false })
    }
    
    if (index >= 0) {
      templates[index] = { ...templates[index], ...template }
    } else {
      template.id = Date.now().toString()
      templates.push(template)
    }
    this.set(this.keys.templates, templates)
    return template
  }
  deleteTemplate(id) {
    const templates = this.getTemplates().filter(t => t.id !== id)
    if (templates.length > 0 && !templates.some(t => t.isDefault)) {
      templates[0].isDefault = true
    }
    this.set(this.keys.templates, templates)
  }
  setDefaultTemplate(id) {
    const templates = this.getTemplates()
    templates.forEach(t => {
      t.isDefault = t.id === id
    })
    this.set(this.keys.templates, templates)
  }
  
  getOrganizations() { return this.get(this.keys.organizations) || [] }
  saveOrganization(org) {
    const orgs = this.getOrganizations()
    const index = orgs.findIndex(o => o.id === org.id)
    if (index >= 0) {
      orgs[index] = { ...orgs[index], ...org }
    } else {
      org.id = Date.now().toString()
      orgs.push(org)
    }
    this.set(this.keys.organizations, orgs)
    return org
  }
  deleteOrganization(id) {
    const orgs = this.getOrganizations().filter(o => o.id !== id)
    this.set(this.keys.organizations, orgs)
  }
  
  getChatHistory() { return this.get(this.keys.chatHistory) || [] }
  addChatMessage(message) {
    const history = this.getChatHistory()
    message.id = Date.now().toString()
    message.timestamp = new Date().toISOString()
    history.push(message)
    this.set(this.keys.chatHistory, history)
    return message
  }

  generateAISummary(text) {
    return text.split('\n').filter(line => line.trim()).map(line => {
      return line.replace(/하였습니다|했습니다|입니다|됩니다/g, '').trim()
    }).join(', ')
  }

  exportToCSV(reports) {
    const headers = ['계약처', '진행직', '업무구분', '계약명', '진행내용', '등록일자']
    let csv = headers.join(',') + '\n'
    reports.forEach(r => {
      const row = [r.client || '', r.assignee || '', r.type || '', r.contract || '', r.progress || '', r.createdAt || '']
      csv += row.map(cell => `"${cell}"`).join(',') + '\n'
    })
    return csv
  }

  // Prompt Management Functions
  getPromptSettings() {
    const settings = this.get('prompt_settings')
    return settings || {
      triggers: ['보고서', '주간보고', '주간 보고', '보고', '작성', '써줘', '써줌', '정리', '리포트'],
      prefix: ''
    }
  }

  savePromptSettings(settings) {
    this.set('prompt_settings', settings)
  }

  getReportTriggers() {
    const settings = this.getPromptSettings()
    return settings.triggers || []
  }

  // AI Prompts Management Functions
  getDefaultAIPrompts() {
    return {
      generalQuestion: `당신은 친절하고 전문적인 AI 어시스턴트입니다. 
사용자의 질문에 정확하고 유용한 답변을 제공하세요.
답변은 한국어로 작성하며, 친근하고 이해하기 쉽게 설명해주세요.
업무와 관련된 조언이나 일반적인 지식 질문 모두 도움을 드릴 수 있습니다.`,
      
      reportFormatting: `당신은 업무 보고서를 간결하게 정리하는 전문가입니다.

다음 원칙을 반드시 지켜주세요:
1. 사용자가 입력한 사실만 기록하고, 추측이나 해석을 추가하지 마세요
2. 존재하지 않는 정보를 절대 추가하지 마세요
3. "~하였습니다", "~했습니다" 등 서술형 표현을 제거하세요
4. 간결한 명사형/체언 종결 형태로 작성하세요
5. 불필요한 수식어를 제거하세요
6. 각 항목은 "-"로 시작하는 불릿 포인트 형식으로 작성하세요

좋은 예시:
- 서울항공화물 사전영업 추진
- 고객 요구사항 분석 완료
- 프로젝트 일정 수립

나쁨 예시:
- 서울항공화물과 사전영업 계약을 체결하였습니다
- 고객의 요구사항을 상세히 분석하여 완료하였습니다`,
      
      reportAnalysis: `당신은 업무 보고서를 분석하는 전문 애널리스트입니다.
여러 팀의 보고서를 종합하여 핵심 인사이트를 도출하세요.

분석 관점:
1. 전체 팀의 주요 성과와 진행 상황
2. 공통적으로 나타나는 이슈나 패턴
3. 부서 간 협업이 필요한 영역
4. 리스크 요인 및 개선 제안

답변 형식:
- 간결하고 명확한 요약
- 데이터 기반의 객관적 분석
- 실행 가능한 인사이트 제공`
    }
  }

  getAIPrompts() {
    const prompts = this.get('ai_prompts')
    if (!prompts) {
      const defaultPrompts = this.getDefaultAIPrompts()
      this.set('ai_prompts', defaultPrompts)
      return defaultPrompts
    }
    return prompts
  }

  saveAIPrompts(prompts) {
    this.set('ai_prompts', prompts)
  }

  getGeneralQuestionPrompt() {
    const prompts = this.getAIPrompts()
    return prompts.generalQuestion || this.getDefaultAIPrompts().generalQuestion
  }

  getReportFormattingPrompt() {
    const prompts = this.getAIPrompts()
    return prompts.reportFormatting || this.getDefaultAIPrompts().reportFormatting
  }

  getReportAnalysisPrompt() {
    const prompts = this.getAIPrompts()
    return prompts.reportAnalysis || this.getDefaultAIPrompts().reportAnalysis
  }
  // User Management Functions
  getPendingUsers() {
    const users = this.get('pending_users') || []
    return users
  }

  registerPendingUser(user) {
    const pendingUsers = this.getPendingUsers()
    user.id = Date.now().toString()
    user.status = 'pending'
    user.created_at = new Date().toISOString()
    pendingUsers.push(user)
    this.set('pending_users', pendingUsers)
    return user
  }

  getUserByEmail(email) {
    // 활성 사용자 체크
    const users = this.get(this.keys.users) || []
    const activeUser = users.find(u => u.email === email)
    if (activeUser) return activeUser
    
    // 대기 중인 사용자 체크
    const pendingUsers = this.getPendingUsers()
    const pendingUser = pendingUsers.find(u => u.email === email)
    return pendingUser
  }

  approveUser(userId, teamId = null, organizationId = null) {
    const pendingUsers = this.getPendingUsers()
    const userIndex = pendingUsers.findIndex(u => u.id === userId)
    
    if (userIndex === -1) {
      throw new Error('사용자를 찾을 수 없습니다')
    }
    
    const user = pendingUsers[userIndex]
    
    // pending_users에서 제거
    pendingUsers.splice(userIndex, 1)
    this.set('pending_users', pendingUsers)
    
    // 활성 사용자로 추가
    const activeUsers = this.get(this.keys.users) || []
    const newUser = {
      ...user,
      status: 'active',
      approved_at: new Date().toISOString(),
      team_id: teamId,
      organization_id: organizationId
    }
    delete newUser.password // 보안을 위해 비밀번호 제거 (실제로는 해싱 필요)
    
    activeUsers.push(newUser)
    this.set(this.keys.users, activeUsers)
    
    return newUser
  }

  rejectUser(userId, reason = '') {
    const pendingUsers = this.getPendingUsers()
    const userIndex = pendingUsers.findIndex(u => u.id === userId)
    
    if (userIndex === -1) {
      throw new Error('사용자를 찾을 수 없습니다')
    }
    
    // 거부된 사용자 기록 (선택사항)
    const rejectedUsers = this.get('rejected_users') || []
    const user = pendingUsers[userIndex]
    rejectedUsers.push({
      ...user,
      status: 'rejected',
      rejected_at: new Date().toISOString(),
      reject_reason: reason
    })
    this.set('rejected_users', rejectedUsers)
    
    // pending_users에서 제거
    pendingUsers.splice(userIndex, 1)
    this.set('pending_users', pendingUsers)
    
    return true
  }

  updateUserTeam(userId, teamId, organizationId) {
    const users = this.get(this.keys.users) || []
    const userIndex = users.findIndex(u => u.id === userId)
    
    if (userIndex === -1) {
      throw new Error('사용자를 찾을 수 없습니다')
    }
    
    users[userIndex].team_id = teamId
    users[userIndex].organization_id = organizationId
    users[userIndex].updated_at = new Date().toISOString()
    
    this.set(this.keys.users, users)
    return users[userIndex]
  }

  updateUserRole(userId, role) {
    const users = this.get(this.keys.users) || []
    const userIndex = users.findIndex(u => u.id === userId)
    
    if (userIndex === -1) {
      throw new Error('사용자를 찾을 수 없습니다')
    }
    
    users[userIndex].role = role
    users[userIndex].updated_at = new Date().toISOString()
    
    this.set(this.keys.users, users)
    return users[userIndex]
  }

  getPendingUsersCount() {
    return this.getPendingUsers().length
  }

}

export default new DataService()

