import React, { useState, useEffect } from 'react'
import dataService from '../services/dataService'

const OrganizationManagement = () => {
  const [organizations, setOrganizations] = useState([])
  const [teams, setTeams] = useState([])
  const [editingOrg, setEditingOrg] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: '', type: 'department', parentId: null })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setOrganizations(dataService.getOrganizations())
    setTeams(dataService.getTeams())
  }

  const handleSave = () => {
    if (editingOrg) {
      dataService.saveOrganization({ ...editingOrg, ...formData })
    } else {
      dataService.saveOrganization(formData)
    }
    loadData()
    setShowForm(false)
    setEditingOrg(null)
    setFormData({ name: '', type: 'department', parentId: null })
  }

  const handleEdit = (org) => {
    setEditingOrg(org)
    setFormData({ name: org.name, type: org.type, parentId: org.parentId })
    setShowForm(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Delete this organization?')) {
      dataService.deleteOrganization(id)
      loadData()
    }
  }

  const renderTree = (parentId = null, level = 0) => {
    const children = organizations.filter(o => o.parentId === parentId)
    return children.map(org => (
      <div key={org.id} style={{ marginLeft: `${level * 30}px`, marginBottom: '10px' }}>
        <div style={{
          padding: '15px',
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '5px' }}>
              {org.type === 'company' ? '🏢' : org.type === 'division' ? '🏛️' : '📁'} {org.name}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>
              {org.type === 'company' ? 'Company' : org.type === 'division' ? 'Division' : 'Department'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => handleEdit(org)}
              style={{ padding: '6px 12px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              수정
            </button>
            {org.type !== 'company' && (
              <button
                onClick={() => handleDelete(org.id)}
                style={{ padding: '6px 12px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                삭제
              </button>
            )}
          </div>
        </div>
        {renderTree(org.id, level + 1)}
      </div>
    ))
  }

  if (showForm) {
    return (
      <div style={{ maxWidth: '600px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
          {editingOrg ? '조직 수정' : '새 조직 추가'}
        </h1>
        
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>조직명</label>
            <input
              type='text'
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>조직 유형</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
            >
              <option value='company'>Company</option>
              <option value='division'>Division</option>
              <option value='department'>Department</option>
            </select>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>상위 조직</label>
            <select
              value={formData.parentId || ''}
              onChange={(e) => setFormData({ ...formData, parentId: e.target.value || null })}
              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
            >
              <option value=''>없음 (최상위)</option>
              {organizations.map(org => (
                <option key={org.id} value={org.id}>{org.name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '30px' }}>
            <button
              onClick={handleSave}
              style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
            >
              💾 저장
            </button>
            <button
              onClick={() => { setShowForm(false); setEditingOrg(null); setFormData({ name: '', type: 'department', parentId: null }) }}
              style={{ padding: '10px 20px', backgroundColor: '#6b7280', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
            >
              취소
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>🏢 조직 관리</h1>
        <button
          onClick={() => setShowForm(true)}
          style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' }}
        >
          + 새 조직 추가
        </button>
      </div>

      <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '10px', fontWeight: 'bold' }}>📊 조직 계층 구조</h3>
        <p style={{ fontSize: '14px', color: '#6b7280' }}>
          Company {'>'} Division {'>'} Department 순서로 조직을 구성할 수 있습니다.
        </p>
      </div>

      <div>
        {renderTree()}
      </div>

      {organizations.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          조직이 없습니다. 새 조직을 추가해주세요.
        </div>
      )}
    </div>
  )
}

export default OrganizationManagement
