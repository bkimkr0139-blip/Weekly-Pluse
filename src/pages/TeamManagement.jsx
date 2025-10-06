import React, { useState, useEffect } from 'react'
import dataService from '../services/dataService'

const TeamManagement = () => {
  const [users, setUsers] = useState([])
  const [organizations, setOrganizations] = useState([])
  const [editingUser, setEditingUser] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showCsvUpload, setShowCsvUpload] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', role: 'user', organizationId: '', position: '', phone: '' })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // API로 users 가져오기
      const usersResponse = await fetch('http://193.122.107.159:3001/api/users')
      const usersData = await usersResponse.json()
      setUsers(usersData)
      
      // API로 organizations 가져오기
      const orgsResponse = await fetch('http://193.122.107.159:3001/api/organizations')
      const orgsData = await orgsResponse.json()
      setOrganizations(orgsData)
    } catch (error) {
      console.error('Failed to load data:', error)
    }
  }

  // 조직도를 계층적으로 렌더링하는 함수
  const renderOrganizationOptions = (parentId = null, level = 0) => {
    const children = organizations.filter(o => o.parentId === parentId)
    const options = []
    
    children.forEach(org => {
      const indent = '  '.repeat(level)
      const typeLabel = org.type === 'company' ? '🏢' : org.type === 'division' ? '🏬' : '🏛️'
      options.push(
        <option key={org.id} value={org.id}>
          {indent}{typeLabel} {org.name}
        </option>
      )
      // 재귀적으로 하위 조직 추가
      options.push(...renderOrganizationOptions(org.id, level + 1))
    })
    
    return options
  }

  // 조직 이름을 계층적으로 표시하는 함수
  const getOrganizationPath = (orgId) => {
    if (!orgId) return '-'
    
    const org = organizations.find(o => o.id === orgId)
    if (!org) return '-'
    
    let path = []
    let current = org
    
    while (current) {
      const typeIcon = current.type === 'company' ? '🏢' : current.type === 'division' ? '🏬' : '🏛️'
      path.unshift(`${typeIcon}${current.name}`)
      current = organizations.find(o => o.id === current.parentId)
    }
    
    return path.join(' > ')
  }

  const handleSave = async () => {
    try {
      if (editingUser) {
        // 사용자 업데이트
        const response = await fetch(`http://193.122.107.159:3001/api/users/${editingUser.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        })
        
        if (!response.ok) {
          const data = await response.json()
          alert('업데이트 중 오류가 발생했습니다: ' + (data.error || 'Unknown error'))
          return
        }
      } else {
        // 새 사용자 추가 (로컬만 - API는 회원가입으로만 가능)
        alert('새 팀원 추가는 회원가입 페이지를 통해서만 가능합니다.')
        return
      }
      
      await loadData()
      setShowForm(false)
      setEditingUser(null)
      setFormData({ name: '', email: '', role: 'user', organizationId: '', position: '', phone: '' })
    } catch (error) {
      console.error('Save error:', error)
      alert('저장 중 오류가 발생했습니다: ' + error.message)
    }
  }

  const handleEdit = (user) => {
    setEditingUser(user)
    setFormData({ 
      name: user.name || user.full_name || '', 
      email: user.email, 
      role: user.role, 
      organizationId: user.organizationId || user.organization_id || '',
      position: user.position || '', 
      phone: user.phone || '' 
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('이 팀원을 삭제하시겠습니까?')) return
    
    try {
      const response = await fetch(`http://193.122.107.159:3001/api/users/${id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        const data = await response.json()
        alert('삭제 중 오류가 발생했습니다: ' + (data.error || 'Unknown error'))
        return
      }
      
      await loadData()
    } catch (error) {
      console.error('Delete error:', error)
      alert('삭제 중 오류가 발생했습니다: ' + error.message)
    }
  }

  const handleCsvUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const csv = event.target.result
      const lines = csv.split('\n').filter(line => line.trim())
      
      // Skip header
      for (let i = 1; i < lines.length; i++) {
        const [name, email, position, organization, phone] = lines[i].split(',').map(s => s.trim())
        if (name && email) {
          dataService.saveUser({
            name,
            email,
            position: position || 'Staff',
            organizationId: organization || '',
            phone: phone || '',
            role: 'user'
          })
        }
      }
      
      loadData()
      setShowCsvUpload(false)
      alert('CSV 업로드가 완료되었습니다!')
    }
    reader.readAsText(file)
  }

  if (showForm) {
    return (
      <div style={{ maxWidth: '600px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
          {editingUser ? '팀원 수정' : '새 팀원 추가'}
        </h1>
        
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          {editingUser && (
            <div style={{ marginBottom: '20px', padding: '12px', backgroundColor: '#f0f9ff', borderRadius: '8px', border: '1px solid #bae6fd' }}>
              <div style={{ fontSize: '13px', color: '#0369a1', marginBottom: '8px', fontWeight: '600' }}>
                📋 가입 정보
              </div>
              <div style={{ fontSize: '13px', color: '#475569', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div><strong>이메일:</strong> {editingUser.email}</div>
                <div><strong>이름:</strong> {editingUser.name || editingUser.full_name || '-'}</div>
                <div><strong>가입일:</strong> {editingUser.created_at ? new Date(editingUser.created_at).toLocaleDateString('ko-KR') : '-'}</div>
                <div><strong>승인일:</strong> {editingUser.approved_at ? new Date(editingUser.approved_at).toLocaleDateString('ko-KR') : '-'}</div>
              </div>
            </div>
          )}

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>이름</label>
            <input
              type='text'
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>이메일</label>
            <input
              type='email'
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
              disabled={editingUser ? true : false}
            />
            {editingUser && (
              <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                이메일은 수정할 수 없습니다
              </div>
            )}
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>직급</label>
            <input
              type='text'
              value={formData.position}
              onChange={(e) => setFormData({ ...formData, position: e.target.value })}
              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
              placeholder="예: 대리, 과장, 부장"
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>전화번호</label>
            <input
              type='text'
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
              placeholder="010-0000-0000"
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>역할</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
            >
              <option value='user'>User</option>
              <option value='manager'>Manager</option>
              <option value='admin'>Admin</option>
            </select>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>소속부서</label>
            <select
              value={formData.organizationId}
              onChange={(e) => setFormData({ ...formData, organizationId: e.target.value })}
              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
            >
              <option value=''>부서 선택 안함</option>
              {renderOrganizationOptions()}
            </select>
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              💡 조직도에서 설정된 부서 목록입니다. 조직도 관리에서 부서를 추가/수정할 수 있습니다.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button
              onClick={handleSave}
              style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
            >
              💾 저장
            </button>
            <button
              onClick={() => { setShowForm(false); setEditingUser(null) }}
              style={{ padding: '10px 20px', backgroundColor: '#6b7280', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
            >
              취소
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (showCsvUpload) {
    return (
      <div style={{ maxWidth: '600px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>CSV 파일 업로드</h1>
        
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ backgroundColor: '#fef3c7', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #fbbf24' }}>
            <h3 style={{ marginBottom: '10px', fontWeight: 'bold' }}>📋 CSV 형식</h3>
            <p style={{ fontSize: '14px', marginBottom: '10px' }}>첫 줄은 헤더이며, 다음 형식으로 작성해주세요:</p>
            <code style={{ display: 'block', backgroundColor: '#white', padding: '10px', borderRadius: '4px', fontSize: '12px' }}>
              name, email, position, organization, phone
            </code>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>CSV 파일 선택</label>
            <input
              type='file'
              accept='.csv'
              onChange={handleCsvUpload}
              style={{ width: '100%', padding: '10px', border: '2px dashed #d1d5db', borderRadius: '4px' }}
            />
          </div>

          <button
            onClick={() => setShowCsvUpload(false)}
            style={{ padding: '10px 20px', backgroundColor: '#6b7280', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
          >
            취소
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>👥 팀원 관리</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setShowCsvUpload(true)}
            style={{ padding: '10px 20px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' }}
          >
            📤 CSV 업로드
          </button>
          <button
            onClick={() => setShowForm(true)}
            style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' }}
          >
            + 새 팀원 추가
          </button>
        </div>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>이름</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>이메일</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>직급</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>역할</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>소속부서</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>가입일</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>작업</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => {
              return (
                <tr key={user.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '12px' }}>{user.name || user.full_name || '-'}</td>
                  <td style={{ padding: '12px' }}>{user.email}</td>
                  <td style={{ padding: '12px' }}>{user.position || '-'}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      backgroundColor: user.role === 'admin' ? '#fecaca' : user.role === 'manager' ? '#bfdbfe' : '#d1fae5',
                      color: user.role === 'admin' ? '#dc2626' : user.role === 'manager' ? '#2563eb' : '#059669'
                    }}>
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '12px', fontSize: '13px' }}>
                    {getOrganizationPath(user.organizationId || user.organization_id)}
                  </td>
                  <td style={{ padding: '12px', fontSize: '13px', color: '#6b7280' }}>
                    {user.created_at ? new Date(user.created_at).toLocaleDateString('ko-KR') : '-'}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleEdit(user)}
                        style={{ padding: '4px 8px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                      >
                        수정
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        style={{ padding: '4px 8px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {users.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          팀원이 없습니다. 새 팀원을 추가하거나 CSV 파일로 일괄 등록하세요.
        </div>
      )}
    </div>
  )
}

export default TeamManagement