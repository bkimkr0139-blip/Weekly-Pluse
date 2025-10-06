import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, FileText, Building, Mail, Phone,
  ClipboardList, CheckSquare, AlertTriangle, Settings
} from 'lucide-react';
import LogoutButton from '../components/LogoutButton';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    // 현재 사용자 정보 확인
    const user = JSON.parse(localStorage.getItem('current_user') || '{}');
    if (!user.id || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    setCurrentUser(user);

    // 데이터 로드
    loadData();
  }, [navigate]);

  const loadData = async () => {
    try {
      // 사용자 목록 로드
      const usersResponse = await fetch('http://193.122.107.159:3001/api/users');
      if (usersResponse.ok) {
        const data = await usersResponse.json();
        setUsers(data.users || []);
      }

      // 조직 목록 로드
      const orgsResponse = await fetch('http://193.122.107.159:3001/api/organizations');
      if (orgsResponse.ok) {
        const data = await orgsResponse.json();
        setOrganizations(data.organizations || []);
      }

      // 템플릿 목록 로드
      const templatesResponse = await fetch('http://193.122.107.159:3001/api/templates');
      if (templatesResponse.ok) {
        const data = await templatesResponse.json();
        setTemplates(data.templates || []);
      }
    } catch (error) {
      console.error('데이터 로드 오류:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'inactive': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStats = () => {
    return {
      totalUsers: users.length,
      activeUsers: users.filter(u => u.status === 'active').length,
      pendingUsers: users.filter(u => u.status === 'pending').length,
      totalOrganizations: organizations.length
    };
  };

  const renderStatCard = (icon, title, value, color = '#3b82f6') => (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      border: '1px solid #e5e7eb'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        {React.createElement(icon, { size: 24, style: { color } })}
        <h3 style={{ margin: 0, color: '#374151', fontWeight: '600' }}>{title}</h3>
      </div>
      <p style={{ fontSize: '32px', fontWeight: 'bold', margin: '0', color: '#111827' }}>
        {value}
      </p>
    </div>
  );

  const renderOverview = () => {
    const stats = getStats();
    
    return (
      <div style={{ padding: '24px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '24px',
          marginBottom: '32px'
        }}>
          {renderStatCard(Users, '총 사용자', stats.totalUsers)}
          {renderStatCard(CheckSquare, '활성 사용자', stats.activeUsers, '#10b981')}
          {renderStatCard(AlertTriangle, '승인 대기', stats.pendingUsers, '#f59e0b')}
          {renderStatCard(Building, '조직', stats.totalOrganizations, '#8b5cf6')}
        </div>
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* 헤더 */}
      <header style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '16px 24px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: '0 0 4px 0', fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>
              관리자 대시보드
            </h1>
            <p style={{ margin: 0, color: '#6b7280' }}>
              {currentUser?.name} | {currentUser?.organization}
              {currentUser?.department && ` - ${currentUser.department}`}
            </p>
          </div>
          <LogoutButton variant="ghost" />
        </div>
      </header>

      {/* 메인 내용 */}
      <main>
        {activeTab === 'overview' && renderOverview()}
      </main>
    </div>
  );
};

export default AdminDashboard;