import React, { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext.jsx'
import { Report, ReportTemplate } from '@/api/entities.js'

const MyReportsPage = () => {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingReport, setEditingReport] = useState(null)
  const [formData, setFormData] = useState({})

  useEffect(() => {
    loadData()
  }, [user])

  const loadData = async () => {
    if (!user) return
    try {
      const [userReports, allTemplates] = await Promise.all([
        Report.find({ authorId: user.id }),
        ReportTemplate.find({ organizationId: user.organizationId })
      ])
      setReports(userReports)
      setTemplates(allTemplates)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateReport = (template) => {
    setEditingReport(null)
    const initialData = {}
    template.fields.forEach(field => {
      initialData[field.id] = ''
    })
    setFormData({ templateId: template.id, data: initialData, title: 'New Weekly Report' })
    setShowForm(true)
  }

  const handleSaveReport = async () => {
    try {
      if (editingReport) {
        await Report.update(editingReport.id, formData)
      } else {
        await Report.create({
          ...formData,
          authorId: user.id,
          teamId: user.teamId,
          organizationId: user.organizationId,
          status: 'draft'
        })
      }
      await loadData()
      setShowForm(false)
      setFormData({})
    } catch (error) {
      console.error('Error saving report:', error)
    }
  }

  const handleSubmitReport = async (reportId) => {
    try {
      await Report.update(reportId, { status: 'submitted', submittedAt: new Date().toISOString() })
      await loadData()
    } catch (error) {
      console.error('Error submitting report:', error)
    }
  }

  const handleDeleteReport = async (reportId) => {
    if (confirm('정말 삭제하시겠습니까?')) {
      try {
        await Report.delete(reportId)
        await loadData()
      } catch (error) {
        console.error('Error deleting report:', error)
      }
    }
  }

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading...</div>
  }

  if (showForm) {
    const template = templates.find(t => t.id === formData.templateId)
    return (
      <div style={{ maxWidth: '800px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
          {editingReport ? '보고서 수정' : '새 보고서 작성'}
        </h1>
        
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>제목</label>
            <input
              type='text'
              value={formData.title || ''}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
            />
          </div>

          {template?.fields.map(field => (
            <div key={field.id} style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                {field.label} {field.required && <span style={{ color: '#dc2626' }}>*</span>}
              </label>
              <textarea
                value={formData.data?.[field.id] || ''}
                onChange={(e) => setFormData({
                  ...formData, 
                  data: {...formData.data, [field.id]: e.target.value}
                })}
                rows={4}
                style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
              />
            </div>
          ))}

          <div style={{ display: 'flex', gap: '10px', marginTop: '30px' }}>
            <button
              onClick={handleSaveReport}
              style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
            >
              💾 저장
            </button>
            <button
              onClick={() => { setShowForm(false); setFormData({}) }}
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
        <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>📝 내 보고서</h1>
      </div>

      {/* Templates */}
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>템플릿 선택</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px' }}>
          {templates.map(template => (
            <div key={template.id} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontWeight: 'bold', marginBottom: '8px' }}>{template.title}</h3>
              <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '15px' }}>{template.description}</p>
              <button
                onClick={() => handleCreateReport(template)}
                style={{ width: '100%', padding: '8px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
              >
                + 새 보고서 작성
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Reports List */}
      <div>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>
          내 보고서 ({reports.length}개)
        </h2>
        <div style={{ display: 'grid', gap: '15px' }}>
          {reports.map(report => (
            <div key={report.id} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontWeight: 'bold', marginBottom: '8px' }}>{report.title}</h3>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '10px' }}>
                    작성일: {new Date(report.createdAt).toLocaleDateString()}
                  </div>
                  <span style={{ 
                    display: 'inline-block',
                    padding: '4px 8px',
                    backgroundColor: report.status === 'submitted' ? '#059669' : '#f59e0b',
                    color: 'white',
                    borderRadius: '4px',
                    fontSize: '12px'
                  }}>
                    {report.status === 'submitted' ? '✅ 제출됨' : '📝 작성중'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {report.status === 'draft' && (
                    <>
                      <button
                        onClick={() => {
                          setEditingReport(report)
                          setFormData(report)
                          setShowForm(true)
                        }}
                        style={{ padding: '6px 12px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}
                      >
                        수정
                      </button>
                      <button
                        onClick={() => handleSubmitReport(report.id)}
                        style={{ padding: '6px 12px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}
                      >
                        제출
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => handleDeleteReport(report.id)}
                    style={{ padding: '6px 12px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          ))}
          {reports.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              아직 작성된 보고서가 없습니다. 위 템플릿을 선택하여 새 보고서를 작성해보세요!
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MyReportsPage
