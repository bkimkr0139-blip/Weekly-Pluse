import React, { useState, useEffect } from 'react'
import dataService from '../services/dataService'
import { Check, X, Clock, Mail, User as UserIcon, Calendar, Building2 } from 'lucide-react'

const UserApproval = () => {
  const [pendingUsers, setPendingUsers] = useState([])
  const [organizations, setOrganizations] = useState([])
  const [message, setMessage] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // API로 pending users 가져오기
      const usersResponse = await fetch('http://193.122.107.159:3001/api/users/pending')
      const users = await usersResponse.json()
      setPendingUsers(users)
      
      // API로 organizations 가져오기
      const orgsResponse = await fetch('http://193.122.107.159:3001/api/organizations')
      const orgs = await orgsResponse.json()
      setOrganizations(orgs)
    } catch (error) {
      console.error('Failed to load data:', error)
      setMessage('데이터를 불러오는 중 오류가 발생했습니다.')
    }
  }

  const getOrganizationName = (orgId) => {
    const org = organizations.find(o => o.id === orgId)
    return org ? org.name : '알 수 없음'
  }

  const handleApprove = async (user) => {
    if (!confirm(`${user.full_name}님을 승인하시겠습니까?`)) return

    setIsProcessing(true)
    try {
      // API로 사용자 승인
      const orgId = user.organizationId || user.organization_id
      
      // 팀 목록 가져오기
      const teamsResponse = await fetch('http://193.122.107.159:3001/api/teams')
      const teams = await teamsResponse.json()
      const defaultTeam = teams.length > 0 ? teams[0].id : null
      
      const response = await fetch(`http://193.122.107.159:3001/api/users/approve/${user.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          teamId: defaultTeam,
          organizationId: orgId
        })
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        alert('승인 처리 중 오류가 발생했습니다: ' + (data.error || 'Unknown error'))
        return
      }
      
      setMessage(`✅ ${user.full_name}님이 승인되었습니다`)
      
      loadData()
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Approve error:', error)
      alert('승인 처리 중 오류가 발생했습니다: ' + error.message)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReject = async (user) => {
    if (!confirm(`${user.full_name}님의 가입을 거부하시겠습니까?`)) return

    setIsProcessing(true)
    try {
      // API로 사용자 거부
      const response = await fetch(`http://193.122.107.159:3001/api/users/reject/${user.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        alert('거부 처리 중 오류가 발생했습니다: ' + (data.error || 'Unknown error'))
        return
      }
      
      setMessage(`${user.full_name}님의 가입이 거부되었습니다`)
      loadData()
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Reject error:', error)
      alert('거부 처리 중 오류가 발생했습니다: ' + error.message)
    } finally {
      setIsProcessing(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px', color: '#0f172a' }}>
          사용자 승인
        </h1>
        <p style={{ color: '#64748b', fontSize: '14px' }}>
          가입 신청 사용자를 검토하고 승인/거부하세요
        </p>
      </div>

      {message && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: '#f0fdf4',
          border: '1px solid #86efac',
          borderRadius: '8px',
          marginBottom: '24px',
          fontSize: '14px',
          color: '#166534'
        }}>
          {message}
        </div>
      )}

      {pendingUsers.length === 0 ? (
        <div style={{
          backgroundColor: 'white',
          padding: '48px 32px',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          textAlign: 'center'
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            backgroundColor: '#f1f5f9',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px'
          }}>
            <Clock size={28} color="#94a3b8" />
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
            승인 대기 중인 사용자가 없습니다
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            새로운 가입 신청이 있으면 여기에 표시됩니다
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {pendingUsers.map(user => (
            <div
              key={user.id}
              style={{
                backgroundColor: 'white',
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '16px' }}>
                {/* 사용자 정보 */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      backgroundColor: '#eef2ff',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <UserIcon size={24} color="#6366f1" />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', marginBottom: '4px' }}>
                        {user.full_name}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748b', fontSize: '14px' }}>
                        <Mail size={14} />
                        {user.email}
                      </div>
                    </div>
                  </div>

                  {/* 추가 정보 */}
                  <div style={{ 
                    marginLeft: '60px', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '8px',
                    backgroundColor: '#f8fafc',
                    padding: '12px 16px',
                    borderRadius: '8px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Building2 size={16} color="#64748b" />
                      <span style={{ fontSize: '14px', color: '#475569', fontWeight: '500' }}>
                        소속 조직: <strong>{getOrganizationName(user.organization_id)}</strong>
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Calendar size={16} color="#64748b" />
                      <span style={{ fontSize: '14px', color: '#64748b' }}>
                        신청일: {formatDate(user.created_at)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 액션 버튼 */}
                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                  <button
                    onClick={() => handleApprove(user)}
                    disabled={isProcessing}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '12px 24px',
                      backgroundColor: isProcessing ? '#e2e8f0' : '#10b981',
                      color: isProcessing ? '#94a3b8' : 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: isProcessing ? 'not-allowed' : 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      if (!isProcessing) e.currentTarget.style.backgroundColor = '#059669'
                    }}
                    onMouseLeave={(e) => {
                      if (!isProcessing) e.currentTarget.style.backgroundColor = '#10b981'
                    }}
                  >
                    <Check size={18} />
                    승인
                  </button>

                  <button
                    onClick={() => handleReject(user)}
                    disabled={isProcessing}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '12px 24px',
                      backgroundColor: 'white',
                      color: '#ef4444',
                      border: '2px solid #fecaca',
                      borderRadius: '8px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: isProcessing ? 'not-allowed' : 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      if (!isProcessing) {
                        e.currentTarget.style.backgroundColor = '#fef2f2'
                        e.currentTarget.style.borderColor = '#ef4444'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isProcessing) {
                        e.currentTarget.style.backgroundColor = 'white'
                        e.currentTarget.style.borderColor = '#fecaca'
                      }
                    }}
                  >
                    <X size={18} />
                    거부
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default UserApproval
