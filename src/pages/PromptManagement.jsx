import React, { useState, useEffect } from 'react'
import dataService from '../services/dataService'

const PromptManagement = () => {
  const [triggers, setTriggers] = useState([])
  const [prefix, setPrefix] = useState('')
  const [newTrigger, setNewTrigger] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [organizations, setOrganizations] = useState([])
  const [templates, setTemplates] = useState([])
  const [organizationPrompts, setOrganizationPrompts] = useState({})
  const [selectedOrg, setSelectedOrg] = useState('')
  const [orgSystemPrompt, setOrgSystemPrompt] = useState('')
  const [orgTemplateId, setOrgTemplateId] = useState('')
  const [orgQuestions, setOrgQuestions] = useState([])
  const [newQuestion, setNewQuestion] = useState('')

  useEffect(() => {
    loadSettings()
    loadOrganizationData()
  }, [])

  const loadSettings = () => {
    const settings = dataService.getPromptSettings() || {
      triggers: ['보고서', '주간보고', '주간 보고', '보고', '작성', '써줘', '써줌', '정리', '리포트'],
      prefix: ''
    }
    setTriggers(settings.triggers)
    setPrefix(settings.prefix || '')
  }

  const loadOrganizationData = async () => {
    try {
      const orgsResponse = await fetch('http://193.122.107.159:3001/api/organizations')
      const templatesResponse = await fetch('http://193.122.107.159:3001/api/templates')
      
      const orgsData = await orgsResponse.json()
      const templatesData = await templatesResponse.json()
      
      setOrganizations(orgsData)
      setTemplates(templatesData)
      
      // 기존 조직별 프롬프트 설정 로드 (localStorage에서)
      const savedOrgPrompts = localStorage.getItem('organizationPrompts')
      if (savedOrgPrompts) {
        setOrganizationPrompts(JSON.parse(savedOrgPrompts))
      }
    } catch (error) {
      console.error('Failed to load organization data:', error)
    }
  }

  const handleAddTrigger = () => {
    if (newTrigger.trim() && !triggers.includes(newTrigger.trim())) {
      const updatedTriggers = [...triggers, newTrigger.trim()]
      setTriggers(updatedTriggers)
      setNewTrigger('')
      saveSettings(updatedTriggers, prefix)
    }
  }

  const handleRemoveTrigger = (triggerToRemove) => {
    const updatedTriggers = triggers.filter(t => t !== triggerToRemove)
    setTriggers(updatedTriggers)
    saveSettings(updatedTriggers, prefix)
  }

  const handleSavePrefix = () => {
    saveSettings(triggers, prefix)
  }

  const saveSettings = (updatedTriggers, updatedPrefix) => {
    setIsSaving(true)
    dataService.savePromptSettings({
      triggers: updatedTriggers,
      prefix: updatedPrefix
    })
    setTimeout(() => {
      setIsSaving(false)
      alert('설정이 저장되었습니다.')
    }, 500)
  }

  const handleSelectOrganization = (orgName) => {
    setSelectedOrg(orgName)
    const orgPrompt = organizationPrompts[orgName] || {}
    setOrgSystemPrompt(orgPrompt.systemPrompt || '')
    setOrgTemplateId(orgPrompt.templateId || '')
    setOrgQuestions(orgPrompt.questions || [])
  }

  const handleSaveOrganizationPrompt = () => {
    const updatedOrgPrompts = {
      ...organizationPrompts,
      [selectedOrg]: {
        systemPrompt: orgSystemPrompt,
        templateId: orgTemplateId,
        questions: orgQuestions
      }
    }
    
    setOrganizationPrompts(updatedOrgPrompts)
    localStorage.setItem('organizationPrompts', JSON.stringify(updatedOrgPrompts))
    alert(`${selectedOrg} 조직별 프롬프트가 저장되었습니다.`)
  }

  const handleAddQuestion = () => {
    if (newQuestion.trim() && !orgQuestions.includes(newQuestion.trim())) {
      setOrgQuestions([...orgQuestions, newQuestion.trim()])
      setNewQuestion('')
    }
  }

  const handleRemoveQuestion = (questionToRemove) => {
    setOrgQuestions(orgQuestions.filter(q => q !== questionToRemove))
  }

  const getDepartmentOrganizations = () => {
    return organizations.filter(org => org.type === 'department')
  }

  const getOrganizationPath = (org) => {
    let path = []
    let current = org
    
    while (current) {
      const typeIcon = current.type === 'company' ? '🏢' : current.type === 'division' ? '🏛️' : '📁'
      path.unshift(`${typeIcon}${current.name}`)
      current = organizations.find(o => o.id === current.parentId)
    }
    
    return path.join(' > ')
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>🎯 프롬프팅 관리</h1>
        <p style={{ color: '#6b7280', fontSize: '16px' }}>AI 도우미의 동작을 세밀하게 조정할 수 있습니다</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        
        {/* 일반 설정 */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>⚙️ 일반 설정</h2>
          
          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>
              프롬프트 프리픽스
            </label>
            <textarea
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="모든 AI 요청 앞에 추가될 공통 지시사항을 입력하세요"
              style={{
                width: '100%',
                minHeight: '100px',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
              모든 AI 응답에 공통으로 적용되는 기본 규칙을 설정합니다.
            </div>
            <button
              onClick={handleSavePrefix}
              disabled={isSaving}
              style={{
                marginTop: '10px',
                padding: '8px 16px',
                backgroundColor: isSaving ? '#9ca3af' : '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: isSaving ? 'not-allowed' : 'pointer',
                fontSize: '14px'
              }}
            >
              {isSaving ? '저장중...' : '프리픽스 저장'}
            </button>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>
              보고서 트리거 키워드
            </label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <input
                type="text"
                value={newTrigger}
                onChange={(e) => setNewTrigger(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTrigger()}
                placeholder="새 키워드 추가"
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
              <button
                onClick={handleAddTrigger}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                추가
              </button>
            </div>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {triggers.map((trigger, index) => (
                <span
                  key={index}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 10px',
                    backgroundColor: '#f3f4f6',
                    borderRadius: '20px',
                    fontSize: '13px'
                  }}
                >
                  {trigger}
                  <button
                    onClick={() => handleRemoveTrigger(trigger)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: '16px',
                      lineHeight: 1
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
              이 키워드들이 포함된 메시지는 보고서 작성으로 인식됩니다.
            </div>
          </div>
        </div>

        {/* 조직별 설정 */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>🏢 조직별 설정</h2>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>
              조직 선택
            </label>
            <select
              value={selectedOrg}
              onChange={(e) => handleSelectOrganization(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px'
              }}
            >
              <option value="">조직을 선택하세요</option>
              {getDepartmentOrganizations().map(org => (
                <option key={org.id} value={org.name}>
                  {getOrganizationPath(org)}
                </option>
              ))}
            </select>
          </div>

          {selectedOrg && (
            <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px', color: '#1f2937' }}>
                📝 {selectedOrg} 설정
              </h3>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold', fontSize: '13px' }}>
                  시스템 프롬프트
                </label>
                <textarea
                  value={orgSystemPrompt}
                  onChange={(e) => setOrgSystemPrompt(e.target.value)}
                  placeholder={`${selectedOrg}에 특화된 AI 시스템 프롬프트를 입력하세요`}
                  style={{
                    width: '100%',
                    minHeight: '80px',
                    padding: '8px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '13px',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold', fontSize: '13px' }}>
                  사용할 템플릿
                </label>
                <select
                  value={orgTemplateId}
                  onChange={(e) => setOrgTemplateId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 8px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '13px'
                  }}
                >
                  <option value="">템플릿 선택</option>
                  {templates.map(template => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold', fontSize: '13px' }}>
                  맞춤형 질문들
                </label>
                <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                  <input
                    type="text"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddQuestion()}
                    placeholder={`${selectedOrg}에 맞는 질문 추가`}
                    style={{
                      flex: 1,
                      padding: '6px 8px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '13px'
                    }}
                  />
                  <button
                    onClick={handleAddQuestion}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    추가
                  </button>
                </div>
                
                <div style={{ maxHeight: '120px', overflowY: 'auto' }}>
                  {orgQuestions.map((question, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 8px',
                        backgroundColor: '#f9fafb',
                        borderRadius: '4px',
                        marginBottom: '4px',
                        fontSize: '12px'
                      }}
                    >
                      <span style={{ flex: 1 }}>{question}</span>
                      <button
                        onClick={() => handleRemoveQuestion(question)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleSaveOrganizationPrompt}
                style={{
                  width: '100%',
                  padding: '8px 16px',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}
              >
                💾 {selectedOrg} 설정 저장
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 현재 설정 요약 */}
      <div style={{ 
        marginTop: '30px', 
        backgroundColor: '#f8fafc', 
        padding: '20px', 
        borderRadius: '12px', 
        border: '1px solid #e2e8f0' 
      }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>📊 현재 설정 요약</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '14px' }}>
          <div>
            <h4 style={{ fontWeight: 'bold', marginBottom: '8px' }}>일반 설정</h4>
            <p><strong>활성 트리거:</strong> {triggers.length}개</p>
            <p><strong>프리픽스:</strong> {prefix ? '설정됨' : '없음'}</p>
          </div>
          <div>
            <h4 style={{ fontWeight: 'bold', marginBottom: '8px' }}>조직별 설정</h4>
            <p><strong>설정된 조직:</strong> {Object.keys(organizationPrompts).length}개</p>
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              {Object.keys(organizationPrompts).map(org => (
                <div key={org}>• {org}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PromptManagement