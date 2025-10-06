import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext.jsx'

const SimpleLayout = ({ children }) => {
  const location = useLocation()
  const { user, users, switchUser, isAdmin, isTeamLeader } = useAuth()

  const navItems = [
    { path: '/aiassistant', label: '🤖 AI 도우미', roles: ['admin', 'team_leader', 'member'] },
    { path: '/myreports', label: '📝 내 보고서', roles: ['admin', 'team_leader', 'member'] },
    { path: '/admindashboard', label: '🔧 관리자 대시보드', roles: ['admin'] },
    { path: '/organization', label: '🏢 조직 관리', roles: ['admin'] },
    { path: '/teammanagement', label: '👥 멤버 관리', roles: ['admin', 'team_leader'] },
    { path: '/templatemanagement', label: '📋 템플릿 관리', roles: ['admin'] },
  ]

  const hasAccess = (roles) => {
    if (!user) return false
    return roles.includes(user.role)
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Arial, sans-serif' }}>
      {/* Sidebar */}
      <div style={{ 
        width: '250px', 
        backgroundColor: '#1e293b', 
        color: 'white',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <h2 style={{ marginBottom: '30px', fontSize: '20px', fontWeight: 'bold' }}>
          🎯 Weekly Pulse
        </h2>

        {/* User Info */}
        {user && (
          <div style={{ 
            marginBottom: '30px', 
            padding: '15px', 
            backgroundColor: '#334155',
            borderRadius: '8px'
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>{user.name}</div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '10px' }}>
              {user.email}
            </div>
            <div style={{ 
              display: 'inline-block',
              padding: '4px 8px',
              backgroundColor: user.role === 'admin' ? '#dc2626' : user.role === 'team_leader' ? '#2563eb' : '#059669',
              borderRadius: '4px',
              fontSize: '11px',
              fontWeight: 'bold'
            }}>
              {user.role === 'admin' ? 'Admin' : user.role === 'team_leader' ? 'Team Leader' : 'Member'}
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav style={{ flex: 1 }}>
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'block',
                padding: '12px 16px',
                marginBottom: '8px',
                color: 'white',
                textDecoration: 'none',
                backgroundColor: location.pathname === item.path ? '#3b82f6' : 'transparent',
                borderRadius: '6px',
                opacity: hasAccess(item.roles) ? 1 : 0.5,
                pointerEvents: hasAccess(item.roles) ? 'auto' : 'none',
                transition: 'all 0.2s'
              }}
            >
              {item.label}
              {!hasAccess(item.roles) && ' 🔒'}
            </Link>
          ))}
        </nav>

        {/* User Switcher */}
        <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #475569' }}>
          <div style={{ fontSize: '12px', marginBottom: '10px', color: '#94a3b8' }}>
            🔄 Switch User (Demo)
          </div>
          {users.map(demoUser => (
            <button
              key={demoUser.id}
              onClick={() => switchUser(demoUser.id)}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '4px',
                border: user?.id === demoUser.id ? '2px solid #3b82f6' : '1px solid #475569',
                backgroundColor: user?.id === demoUser.id ? '#1e40af' : '#334155',
                color: 'white',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                textAlign: 'left'
              }}
            >
              {demoUser.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, backgroundColor: '#f1f5f9', overflowY: 'auto' }}>
        <div style={{ padding: '30px' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export default SimpleLayout
