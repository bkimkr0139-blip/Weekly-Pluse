const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(cors());
app.use(express.json());

// Initialize data file
async function initDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initialData = {
      users: [
        { id: '1', name: 'Admin User', email: 'admin@company.com', password: 'admin123', role: 'admin', teamId: '1', organizationId: '1', position: 'Administrator', phone: '010-1234-5678', status: 'active' },
        { id: '2', name: 'Manager Kim', email: 'manager@company.com', password: 'manager123', role: 'manager', teamId: '1', organizationId: '3', position: 'Team Leader', phone: '010-2345-6789', status: 'active' },
        { id: '3', name: 'User Lee', email: 'user1@company.com', password: 'user123', role: 'user', teamId: '1', organizationId: '5', position: 'Staff', phone: '010-3456-7890', status: 'active' }
      ],
      pending_users: [],
      teams: [
        { id: '1', name: 'Team A', managerId: '2', templateId: '1' },
        { id: '2', name: '영업팀', managerId: '2', templateId: '1' },
        { id: '3', name: '개발팀', managerId: '2', templateId: '1' },
        { id: '4', name: '연구개발팀', managerId: '2', templateId: '1' },
        { id: '5', name: '품질관리팀', managerId: '2', templateId: '1' }
      ],
      organizations: [
        { id: '1', name: 'Main Company', type: 'company', parentId: null },
        { id: '2', name: 'Sales Division', type: 'division', parentId: '1' },
        { id: '3', name: 'Marketing Dept', type: 'department', parentId: '2' },
        { id: '4', name: 'Tech Division', type: 'division', parentId: '1' },
        { id: '5', name: 'Development Dept', type: 'department', parentId: '4' }
      ],
      reports: [],
      templates: [
        { 
          id: '1', 
          name: 'Weekly Report', 
          isDefault: true,
          completedTasksTemplate: '완료한 업무를 입력하세요',
          plannedTasksTemplate: '예정된 업무를 입력하세요',
          description: '기본 주간 보고서 템플릿'
        }
      ]
    };
    await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2));
  }
}

// Read data
async function readData() {
  const data = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(data);
}

// Write data
async function writeData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// ===== USER ENDPOINTS =====

// Get all users
app.get('/api/users', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user by email
app.get('/api/users/email/:email', async (req, res) => {
  try {
    const data = await readData();
    const user = data.users.find(u => u.email === req.params.email);
    const pendingUser = data.pending_users.find(u => u.email === req.params.email);
    res.json(user || pendingUser || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const data = await readData();
    
    const user = data.users.find(u => u.email === email);
    
    if (!user) {
      return res.status(404).json({ error: '등록되지 않은 이메일입니다' });
    }
    
    if (user.status === 'pending') {
      return res.status(403).json({ error: '관리자 승인 대기 중입니다' });
    }
    
    if (user.password !== password) {
      return res.status(401).json({ error: '비밀번호가 일치하지 않습니다' });
    }
    
    // 비밀번호 제외하고 반환
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register new user
app.post('/api/register', async (req, res) => {
  try {
    const userData = req.body;
    const data = await readData();
    
    // Check if email already exists
    const existingUser = data.users.find(u => u.email === userData.email);
    const existingPending = data.pending_users.find(u => u.email === userData.email);
    
    if (existingUser || existingPending) {
      return res.status(400).json({ error: '이미 등록된 이메일입니다' });
    }
    
    const newUser = {
      ...userData,
      id: Date.now().toString(),
      status: 'pending',
      created_at: new Date().toISOString()
    };
    
    data.pending_users.push(newUser);
    await writeData(data);
    
    res.status(201).json({ message: '회원가입이 완료되었습니다. 관리자 승인을 기다려주세요.', user: newUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get pending users
app.get('/api/users/pending', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.pending_users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Approve user
app.post('/api/users/approve/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { teamId, organizationId } = req.body;
    const data = await readData();
    
    const userIndex = data.pending_users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다' });
    }
    
    const user = data.pending_users[userIndex];
    
    // Remove from pending
    data.pending_users.splice(userIndex, 1);
    
    // Add to active users
    const newUser = {
      ...user,
      status: 'active',
      approved_at: new Date().toISOString(),
      teamId: teamId || user.teamId,
      organizationId: organizationId || user.organizationId
    };
    
    data.users.push(newUser);
    await writeData(data);
    
    res.json({ message: '사용자가 승인되었습니다', user: newUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reject user
app.post('/api/users/reject/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const data = await readData();
    
    const userIndex = data.pending_users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다' });
    }
    
    data.pending_users.splice(userIndex, 1);
    await writeData(data);
    
    res.json({ message: '사용자가 거부되었습니다' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user
app.put('/api/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const userData = req.body;
    const data = await readData();
    
    const userIndex = data.users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다' });
    }
    
    // 기존 데이터 유지하면서 업데이트
    data.users[userIndex] = {
      ...data.users[userIndex],
      ...userData,
      id: userId,  // ID는 변경 불가
      updated_at: new Date().toISOString()
    };
    
    await writeData(data);
    
    res.json({ message: '사용자 정보가 업데이트되었습니다', user: data.users[userIndex] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user
app.delete('/api/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const data = await readData();
    
    const userIndex = data.users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다' });
    }
    
    data.users.splice(userIndex, 1);
    await writeData(data);
    
    res.json({ message: '사용자가 삭제되었습니다' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== TEAMS ENDPOINTS =====
app.get('/api/teams', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== ORGANIZATIONS ENDPOINTS =====
app.get('/api/organizations', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.organizations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== REPORTS ENDPOINTS =====
app.get('/api/reports', async (req, res) => {
  try {
    const data = await readData();
    // 리포트에 사용자 정보 추가
    const reportsWithUserInfo = data.reports.map(report => {
      const user = data.users.find(u => u.id === report.userId || u.id === report.authorId);
      return {
        ...report,
        authorName: user ? user.name : '알 수 없음',
        authorEmail: user ? user.email : report.created_by || ''
      };
    });
    res.json(reportsWithUserInfo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/reports', async (req, res) => {
  try {
    const reportData = req.body;
    const data = await readData();
    
    // 사용자 정보 가져오기
    const user = data.users.find(u => u.id === reportData.userId || u.id === reportData.authorId);
    
    const newReport = {
      ...reportData,
      id: Date.now().toString(),
      authorName: user ? user.name : '알 수 없음',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    data.reports.push(newReport);
    await writeData(data);
    
    res.status(201).json(newReport);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update report
app.put('/api/reports/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;
    const reportData = req.body;
    const data = await readData();
    
    const reportIndex = data.reports.findIndex(r => r.id === reportId);
    
    if (reportIndex === -1) {
      return res.status(404).json({ error: '보고서를 찾을 수 없습니다' });
    }
    
    data.reports[reportIndex] = {
      ...data.reports[reportIndex],
      ...reportData,
      id: reportId,
      updatedAt: new Date().toISOString()
    };
    
    await writeData(data);
    
    res.json({ message: '보고서가 업데이트되었습니다', report: data.reports[reportIndex] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete report
app.delete('/api/reports/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;
    const data = await readData();
    
    const reportIndex = data.reports.findIndex(r => r.id === reportId);
    
    if (reportIndex === -1) {
      return res.status(404).json({ error: '보고서를 찾을 수 없습니다' });
    }
    
    data.reports.splice(reportIndex, 1);
    await writeData(data);
    
    res.json({ message: '보고서가 삭제되었습니다' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk update reports (for status changes)
app.post('/api/reports/bulk-update', async (req, res) => {
  try {
    const { reportIds, updates } = req.body;
    const data = await readData();
    
    reportIds.forEach(reportId => {
      const reportIndex = data.reports.findIndex(r => r.id === reportId);
      if (reportIndex !== -1) {
        data.reports[reportIndex] = {
          ...data.reports[reportIndex],
          ...updates,
          updatedAt: new Date().toISOString()
        };
      }
    });
    
    await writeData(data);
    
    res.json({ message: `${reportIds.length}개의 보고서가 업데이트되었습니다` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== TEMPLATES ENDPOINTS =====
app.get('/api/templates', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.templates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Organization prompts endpoint\napp.get(" /api/organization-prompts, async (req, res) => {\n try {\n const data = await readData();\n res.json(data.organizationPrompts || {});\n } catch (error) {\n res.status(500).json({ error: error.message });\n }\n});\n


// ===== EMAIL VERIFICATION ENDPOINTS =====
const verificationCodes = new Map(); // 메모리에 인증 코드 저장 (10분 후 자동 삭제)

app.post('/api/send-verification-code', async (req, res) => {
  try {
    const { email, name } = req.body;
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10분
    
    verificationCodes.set(email, { code, expiresAt });
    
    // 10분 후 자동 삭제
    setTimeout(() => verificationCodes.delete(email), 10 * 60 * 1000);
    
    // 이메일 서버로 전달
    const emailResponse = await fetch('http://localhost:3006/api/send-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, name })
    });
    
    if (!emailResponse.ok) {
      throw new Error('이메일 발송 실패');
    }
    
    res.json({ success: true, message: '인증 코드가 발송되었습니다' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/verify-code', (req, res) => {
  try {
    const { email, code } = req.body;
    const stored = verificationCodes.get(email);
    
    if (!stored) {
      return res.status(400).json({ success: false, message: '인증 코드가 만료되었거나 존재하지 않습니다' });
    }
    
    if (Date.now() > stored.expiresAt) {
      verificationCodes.delete(email);
      return res.status(400).json({ success: false, message: '인증 코드가 만료되었습니다' });
    }
    
    if (stored.code !== code) {
      return res.status(400).json({ success: false, message: '인증 코드가 일치하지 않습니다' });
    }
    
    verificationCodes.delete(email);
    res.json({ success: true, message: '인증이 성공했습니다' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== PASSWORD RESET ENDPOINTS =====
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const data = await readData();
    
    // 사용자 찾기
    const user = data.users.find(u => u.email === email);
    
    if (!user) {
      // 보안상 이유로 사용자가 없어도 성공 메시지 반환
      return res.json({ success: true, message: '임시 비밀번호가 이메일로 발송되었습니다' });
    }
    
    // 임시 비밀번호 생성 (8자리)
    const tempPassword = Math.random().toString(36).slice(-8);
    
    // 사용자 비밀번호 업데이트
    const userIndex = data.users.findIndex(u => u.email === email);
    data.users[userIndex].password = tempPassword;
    data.users[userIndex].passwordResetRequired = true;
    data.users[userIndex].passwordResetAt = new Date().toISOString();
    await writeData(data);
    
    // 이메일 서버로 임시 비밀번호 전송
    const emailResponse = await fetch('http://localhost:3006/api/send-temp-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        email, 
        name: user.name,
        tempPassword 
      })
    });
    
    if (!emailResponse.ok) {
      throw new Error('이메일 발송 실패');
    }
    
    res.json({ success: true, message: '임시 비밀번호가 이메일로 발송되었습니다' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== EMAIL SENDING ENDPOINTS =====
app.post('/api/send-report-email', async (req, res) => {
  try {
    const { reportId, recipients, senderName } = req.body;
    const data = await readData();
    const report = data.reports.find(r => r.id === reportId);
    
    if (!report) {
      return res.status(404).json({ error: '보고서를 찾을 수 없습니다' });
    }
    
    const emailResponse = await fetch('http://localhost:3006/api/send-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipients, report, senderName })
    });
    
    if (!emailResponse.ok) {
      throw new Error('이메일 발송 실패');
    }
    
    const result = await emailResponse.json();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Initialize and start server
initDataFile().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`API Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize data file:', err);
  process.exit(1);
});
