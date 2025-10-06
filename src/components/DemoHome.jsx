import React from 'react'
import { useAuth } from '@/contexts/AuthContext.jsx'

const DemoHome = () => {
  const { user, users, switchUser, isAdmin, isTeamLeader, isMember } = useAuth()

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return '#dc2626'
      case 'team_leader':
        return '#2563eb'
      case 'member':
        return '#059669'
      default:
        return '#6b7280'
    }
  }

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin':
        return 'Admin'
      case 'team_leader':
        return 'Team Leader'
      case 'member':
        return 'Member'
      default:
        return 'User'
    }
  }

  return (
    <div style={{ 
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f8fafc',
      minHeight: '100vh'
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ 
          fontSize: '2rem', 
          fontWeight: 'bold', 
          color: '#1e40af', 
          marginBottom: '24px',
          textAlign: 'center'
        }}>
          🎉 Weekly Pulse - Independent System
        </h1>
        
        <div style={{ 
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '24px'
        }}>
          <h2 style={{ color: '#059669', marginBottom: '16px' }}>✅ System Status</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '8px' }}>✅ React is working</li>
            <li style={{ marginBottom: '8px' }}>✅ AuthProvider is loaded</li>
            <li style={{ marginBottom: '8px' }}>✅ User management active</li>
            <li style={{ marginBottom: '8px' }}>✅ Local storage system ready</li>
            <li style={{ marginBottom: '8px' }}>✅ No external dependencies</li>
          </ul>
        </div>

        {user && (
          <div style={{ 
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            marginBottom: '24px'
          }}>
            <h2 style={{ marginBottom: '16px' }}>👤 Current User</h2>
            <div style={{ 
              padding: '16px',
              backgroundColor: '#f0f9ff',
              borderRadius: '8px',
              border: '1px solid #0ea5e9'
            }}>
              <h3 style={{ margin: 0, color: '#1e40af' }}>{user.name}</h3>
              <p style={{ margin: '4px 0', color: '#6b7280' }}>{user.email}</p>
              <span style={{ 
                display: 'inline-block',
                padding: '4px 8px',
                backgroundColor: getRoleColor(user.role),
                color: 'white',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                {getRoleLabel(user.role)}
              </span>
            </div>
            
            <div style={{ marginTop: '16px' }}>
              <h4 style={{ marginBottom: '8px' }}>🔄 Switch User (Demo)</h4>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {users.map((demoUser) => (
                  <button
                    key={demoUser.id}
                    onClick={() => switchUser(demoUser.id)}
                    style={{
                      padding: '8px 12px',
                      border: user.id === demoUser.id ? '2px solid #0ea5e9' : '1px solid #d1d5db',
                      backgroundColor: user.id === demoUser.id ? '#0ea5e9' : 'white',
                      color: user.id === demoUser.id ? 'white' : '#374151',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: user.id === demoUser.id ? 'bold' : 'normal'
                    }}
                  >
                    {demoUser.name} ({getRoleLabel(demoUser.role)})
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div style={{ 
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '24px'
        }}>
          <h2 style={{ color: '#7c3aed', marginBottom: '16px' }}>🚀 Available Features</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
            <div style={{ 
              padding: '16px',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              backgroundColor: isAdmin() ? '#fef2f2' : '#f9fafb'
            }}>
              <h3 style={{ margin: '0 0 8px 0', color: '#dc2626' }}>🔧 Admin Dashboard</h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#6b7280' }}>
                System overview, user management, analytics
              </p>
              {!isAdmin() && (
                <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#dc2626' }}>
                  * Admin access required
                </p>
              )}
            </div>
            
            <div style={{ 
              padding: '16px',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              backgroundColor: '#fefce8'
            }}>
              <h3 style={{ margin: '0 0 8px 0', color: '#ca8a04' }}>📝 My Reports</h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#6b7280' }}>
                Create, edit, and submit weekly reports
              </p>
            </div>
            
            <div style={{ 
              padding: '16px',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              backgroundColor: isTeamLeader() || isAdmin() ? '#f0f9ff' : '#f9fafb'
            }}>
              <h3 style={{ margin: '0 0 8px 0', color: '#0ea5e9' }}>👥 Team Management</h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#6b7280' }}>
                Manage teams and team reports
              </p>
              {!isTeamLeader() && !isAdmin() && (
                <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#dc2626' }}>
                  * Team Leader access required
                </p>
              )}
            </div>
            
            <div style={{ 
              padding: '16px',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              backgroundColor: '#f0fdf4'
            }}>
              <h3 style={{ margin: '0 0 8px 0', color: '#059669' }}>🤖 AI Assistant</h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#6b7280' }}>
                Get AI-powered report suggestions and analysis
              </p>
            </div>
          </div>
        </div>

        <div style={{ 
          textAlign: 'center',
          padding: '20px',
          backgroundColor: '#ecfdf5',
          borderRadius: '12px',
          border: '1px solid #10b981'
        }}>
          <h2 style={{ color: '#059669', margin: '0 0 8px 0' }}>🎯 Ready to Test!</h2>
          <p style={{ margin: 0, color: '#047857' }}>
            Switch between users to test different access levels and functionality
          </p>
        </div>
      </div>
    </div>
  )
}

export default DemoHome
