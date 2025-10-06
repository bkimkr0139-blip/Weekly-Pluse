import React, { useState, useEffect } from 'react'
import dataService from '../services/dataService'

const TemplateManagement = () => {
  const [templates, setTemplates] = useState([])
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [activeTab, setActiveTab] = useState('edit')
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    completedTasksTemplate: '',
    plannedTasksTemplate: '',
    isDefault: false
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setTemplates(dataService.getTemplates())
  }

  const handleSave = () => {
    if (!formData.name.trim()) {
      alert('템플릿 이름을 입력해주세요.')
      return
    }

    if (editingTemplate) {
      dataService.saveTemplate({ ...editingTemplate, ...formData })
    } else {
      dataService.saveTemplate(formData)
    }
    loadData()
    handleCancel()
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingTemplate(null)
    setFormData({
      name: '',
      description: '',
      completedTasksTemplate: '',
      plannedTasksTemplate: '',
      isDefault: false
    })
    setActiveTab('edit')
  }

  const handleEdit = (template) => {
    setEditingTemplate(template)
    setFormData({
      name: template.name,
      description: template.description || '',
      completedTasksTemplate: template.completedTasksTemplate || '',
      plannedTasksTemplate: template.plannedTasksTemplate || '',
      isDefault: template.isDefault || false
    })
    setShowForm(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('이 템플릿을 삭제하시겠습니까?')) {
      dataService.deleteTemplate(id)
      loadData()
    }
  }

  const handleSetDefault = (id) => {
    dataService.setDefaultTemplate(id)
    loadData()
  }

  if (showForm) {
    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
          {editingTemplate ? '템플릿 수정' : '새 템플릿 추가'}
        </h1>

        {/* Tab Navigation */}
        <div style={{ marginBottom: '20px', borderBottom: '2px solid #e5e7eb' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setActiveTab('edit')}
              style={{
                padding: '10px 20px',
                border: 'none',
                backgroundColor: 'transparent',
                borderBottom: activeTab === 'edit' ? '3px solid #3b82f6' : 'none',
                color: activeTab === 'edit' ? '#3b82f6' : '#6b7280',
                fontWeight: activeTab === 'edit' ? 'bold' : 'normal',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              ✏️ 편집
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              style={{
                padding: '10px 20px',
                border: 'none',
                backgroundColor: 'transparent',
                borderBottom: activeTab === 'preview' ? '3px solid #3b82f6' : 'none',
                color: activeTab === 'preview' ? '#3b82f6' : '#6b7280',
                fontWeight: activeTab === 'preview' ? 'bold' : 'normal',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              👁️ 미리보기
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          {/* Edit Form */}
          {activeTab === 'edit' && (
            <div style={{ flex: 1, backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                  템플릿 이름 *
                </label>
                <input
                  type='text'
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder='예: 주간 업무 보고서'
                  style={{ width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '14px' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                  설명
                </label>
                <input
                  type='text'
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder='템플릿에 대한 간단한 설명'
                  style={{ width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '14px' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                  완료 업무 섹션 안내문
                </label>
                <textarea
                  value={formData.completedTasksTemplate}
                  onChange={(e) => setFormData({ ...formData, completedTasksTemplate: e.target.value })}
                  placeholder='예: 이번 주 완료한 주요 업무를 입력하세요'
                  rows='4'
                  style={{ width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '14px', resize: 'vertical' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                  예정 업무 섹션 안내문
                </label>
                <textarea
                  value={formData.plannedTasksTemplate}
                  onChange={(e) => setFormData({ ...formData, plannedTasksTemplate: e.target.value })}
                  placeholder='예: 다음 주 예정된 업무를 입력하세요'
                  rows='4'
                  style={{ width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '14px', resize: 'vertical' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type='checkbox'
                    checked={formData.isDefault}
                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <span style={{ fontWeight: 'bold' }}>기본 템플릿으로 설정</span>
                </label>
                <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px', marginLeft: '26px' }}>
                  기본 템플릿은 AI 도우미에서 자동으로 선택됩니다
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '30px' }}>
                <button
                  onClick={handleSave}
                  style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  💾 저장
                </button>
                <button
                  onClick={handleCancel}
                  style={{ padding: '10px 20px', backgroundColor: '#6b7280', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                >
                  취소
                </button>
              </div>
            </div>
          )}

          {/* Preview */}
          {activeTab === 'preview' && (
            <div style={{ flex: 1, backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
                📄 {formData.name || '템플릿 미리보기'}
              </h2>

              {formData.description && (
                <div style={{ padding: '10px', backgroundColor: '#f0f9ff', borderRadius: '6px', marginBottom: '20px', border: '1px solid #bfdbfe' }}>
                  <p style={{ fontSize: '14px', color: '#1e40af' }}>{formData.description}</p>
                </div>
              )}

              <div style={{ marginBottom: '30px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px', color: '#059669' }}>
                  ✅ 완료 업무
                </h3>
                <div style={{ padding: '15px', backgroundColor: '#f9fafb', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
                  <p style={{ fontSize: '14px', color: '#6b7280', fontStyle: 'italic' }}>
                    {formData.completedTasksTemplate || '완료한 업무 안내문이 여기에 표시됩니다'}
                  </p>
                </div>
              </div>

              <div style={{ marginBottom: '30px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px', color: '#3b82f6' }}>
                  📋 예정 업무
                </h3>
                <div style={{ padding: '15px', backgroundColor: '#f9fafb', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
                  <p style={{ fontSize: '14px', color: '#6b7280', fontStyle: 'italic' }}>
                    {formData.plannedTasksTemplate || '예정된 업무 안내문이 여기에 표시됩니다'}
                  </p>
                </div>
              </div>

              {formData.isDefault && (
                <div style={{ padding: '10px', backgroundColor: '#fef3c7', borderRadius: '6px', border: '1px solid #fbbf24' }}>
                  <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#92400e' }}>
                    ⭐ 기본 템플릿으로 설정됩니다
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>📋 템플릿 관리</h1>
        <button
          onClick={() => setShowForm(true)}
          style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}
        >
          + 새 템플릿 추가
        </button>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', width: '30%' }}>템플릿 이름</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', width: '35%' }}>설명</th>
              <th style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold', width: '15%' }}>기본 템플릿</th>
              <th style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold', width: '20%' }}>작업</th>
            </tr>
          </thead>
          <tbody>
            {templates.map(template => (
              <tr key={template.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: '12px' }}>
                  <div style={{ fontWeight: 'bold' }}>{template.name}</div>
                </td>
                <td style={{ padding: '12px' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>
                    {template.description || '-'}
                  </div>
                </td>
                <td style={{ padding: '12px', textAlign: 'center' }}>
                  {template.isDefault ? (
                    <span style={{ 
                      padding: '4px 12px', 
                      backgroundColor: '#fef3c7', 
                      color: '#92400e', 
                      borderRadius: '12px', 
                      fontSize: '12px', 
                      fontWeight: 'bold' 
                    }}>
                      ⭐ 기본
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSetDefault(template.id)}
                      style={{ 
                        padding: '4px 12px', 
                        backgroundColor: '#f3f4f6', 
                        color: '#6b7280', 
                        border: '1px solid #d1d5db', 
                        borderRadius: '4px', 
                        cursor: 'pointer', 
                        fontSize: '12px' 
                      }}
                    >
                      기본 설정
                    </button>
                  )}
                </td>
                <td style={{ padding: '12px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <button
                      onClick={() => handleEdit(template)}
                      style={{ padding: '6px 12px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                    >
                      수정
                    </button>
                    <button
                      onClick={() => handleDelete(template.id)}
                      disabled={template.isDefault && templates.length === 1}
                      style={{ 
                        padding: '6px 12px', 
                        backgroundColor: template.isDefault && templates.length === 1 ? '#d1d5db' : '#dc2626', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px', 
                        cursor: template.isDefault && templates.length === 1 ? 'not-allowed' : 'pointer', 
                        fontSize: '12px' 
                      }}
                    >
                      삭제
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {templates.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          템플릿이 없습니다. 새 템플릿을 추가해주세요.
        </div>
      )}

      {/* Info Box */}
      <div style={{ 
        marginTop: '20px', 
        padding: '15px', 
        backgroundColor: '#f0f9ff', 
        borderRadius: '8px',
        border: '1px solid #bfdbfe'
      }}>
        <h3 style={{ marginBottom: '10px', fontWeight: 'bold', color: '#1e40af' }}>💡 템플릿 관리 안내</h3>
        <ul style={{ fontSize: '14px', lineHeight: '1.8', paddingLeft: '20px', color: '#1e40af' }}>
          <li>템플릿은 보고서 작성 시 구조와 안내문을 제공합니다</li>
          <li>기본 템플릿은 AI 도우미에서 자동으로 선택됩니다</li>
          <li>완료/예정 업무 안내문은 사용자에게 작성 가이드를 제공합니다</li>
          <li>미리보기 탭에서 실제 보고서 화면을 확인할 수 있습니다</li>
        </ul>
      </div>
    </div>
  )
}

export default TemplateManagement
