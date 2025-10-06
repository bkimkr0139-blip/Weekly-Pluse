import React, { useState, useEffect } from 'react'
import dataService from '../services/dataService'
import { Save, RefreshCw, Info } from 'lucide-react'

const AIPromptManagement = () => {
  const [prompts, setPrompts] = useState({
    generalQuestion: '',
    reportFormatting: '',
    reportAnalysis: ''
  })
  
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  useEffect(() => {
    loadPrompts()
  }, [])

  const loadPrompts = () => {
    const savedPrompts = dataService.getAIPrompts()
    setPrompts(savedPrompts)
  }

  const handleSave = () => {
    setIsSaving(true)
    try {
      dataService.saveAIPrompts(prompts)
      setSaveMessage('✅ 저장되었습니다!')
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (error) {
      setSaveMessage('❌ 저장 실패: ' + error.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    if (confirm('기본 프롬프트로 초기화하시겠습니까?')) {
      const defaultPrompts = dataService.getDefaultAIPrompts()
      setPrompts(defaultPrompts)
      dataService.saveAIPrompts(defaultPrompts)
      setSaveMessage('✅ 기본값으로 초기화되었습니다!')
      setTimeout(() => setSaveMessage(''), 3000)
    }
  }

  const handleChange = (field, value) => {
    setPrompts(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '10px' }}>
          🤖 AI 프롬프트 관리
        </h1>
        <p style={{ color: '#64748b', fontSize: '14px' }}>
          AI 도우미의 각 기능별 시스템 프롬프트를 관리합니다. 프롬프트를 수정하여 AI의 응답 스타일과 동작을 조정할 수 있습니다.
        </p>
      </div>

      {/* Alert Message */}
      {saveMessage && (
        <div style={{
          padding: '15px 20px',
          backgroundColor: saveMessage.startsWith('✅') ? '#dcfce7' : '#fee2e2',
          border: `1px solid ${saveMessage.startsWith('✅') ? '#86efac' : '#fca5a5'}`,
          borderRadius: '8px',
          marginBottom: '20px',
          fontSize: '14px',
          fontWeight: '500'
        }}>
          {saveMessage}
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
        <button
          onClick={handleSave}
          disabled={isSaving}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: isSaving ? 'not-allowed' : 'pointer',
            fontWeight: '600',
            fontSize: '14px',
            opacity: isSaving ? 0.6 : 1
          }}
        >
          <Save size={16} />
          {isSaving ? '저장 중...' : '저장'}
        </button>
        
        <button
          onClick={handleReset}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            backgroundColor: '#f1f5f9',
            color: '#475569',
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px'
          }}
        >
          <RefreshCw size={16} />
          초기화
        </button>
      </div>

      {/* General Question Prompt */}
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <div style={{ marginBottom: '15px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            💬 일반 질문 프롬프트
          </h3>
          <div style={{
            display: 'flex',
            alignItems: 'start',
            gap: '8px',
            padding: '12px',
            backgroundColor: '#eff6ff',
            borderRadius: '8px',
            fontSize: '13px',
            color: '#1e40af',
            marginBottom: '12px'
          }}>
            <Info size={16} style={{ marginTop: '2px', flexShrink: 0 }} />
            <span>
              사용자의 일반적인 질문에 답변할 때 사용되는 프롬프트입니다. AI의 역할, 어조, 답변 스타일을 정의합니다.
            </span>
          </div>
        </div>
        
        <textarea
          value={prompts.generalQuestion}
          onChange={(e) => handleChange('generalQuestion', e.target.value)}
          placeholder="일반 질문 시스템 프롬프트를 입력하세요..."
          style={{
            width: '100%',
            minHeight: '200px',
            padding: '12px',
            border: '2px solid #e5e7eb',
            borderRadius: '8px',
            fontSize: '14px',
            fontFamily: 'monospace',
            lineHeight: '1.6',
            resize: 'vertical'
          }}
        />
      </div>

      {/* Report Formatting Prompt */}
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <div style={{ marginBottom: '15px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📝 보고서 포맷팅 프롬프트
          </h3>
          <div style={{
            display: 'flex',
            alignItems: 'start',
            gap: '8px',
            padding: '12px',
            backgroundColor: '#eff6ff',
            borderRadius: '8px',
            fontSize: '13px',
            color: '#1e40af',
            marginBottom: '12px'
          }}>
            <Info size={16} style={{ marginTop: '2px', flexShrink: 0 }} />
            <span>
              사용자가 입력한 업무 내용을 간결한 보고서 형식으로 정리할 때 사용됩니다. 작성 규칙과 예시를 포함하세요.
            </span>
          </div>
        </div>
        
        <textarea
          value={prompts.reportFormatting}
          onChange={(e) => handleChange('reportFormatting', e.target.value)}
          placeholder="보고서 포맷팅 시스템 프롬프트를 입력하세요..."
          style={{
            width: '100%',
            minHeight: '250px',
            padding: '12px',
            border: '2px solid #e5e7eb',
            borderRadius: '8px',
            fontSize: '14px',
            fontFamily: 'monospace',
            lineHeight: '1.6',
            resize: 'vertical'
          }}
        />
      </div>

      {/* Report Analysis Prompt */}
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <div style={{ marginBottom: '15px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📊 보고서 분석 프롬프트
          </h3>
          <div style={{
            display: 'flex',
            alignItems: 'start',
            gap: '8px',
            padding: '12px',
            backgroundColor: '#eff6ff',
            borderRadius: '8px',
            fontSize: '13px',
            color: '#1e40af',
            marginBottom: '12px'
          }}>
            <Info size={16} style={{ marginTop: '2px', flexShrink: 0 }} />
            <span>
              여러 보고서를 종합하여 인사이트를 도출할 때 사용됩니다. 분석 관점과 요약 방식을 정의하세요.
            </span>
          </div>
        </div>
        
        <textarea
          value={prompts.reportAnalysis}
          onChange={(e) => handleChange('reportAnalysis', e.target.value)}
          placeholder="보고서 분석 시스템 프롬프트를 입력하세요..."
          style={{
            width: '100%',
            minHeight: '200px',
            padding: '12px',
            border: '2px solid #e5e7eb',
            borderRadius: '8px',
            fontSize: '14px',
            fontFamily: 'monospace',
            lineHeight: '1.6',
            resize: 'vertical'
          }}
        />
      </div>

      {/* Tips Section */}
      <div style={{
        backgroundColor: '#fef3c7',
        padding: '20px',
        borderRadius: '8px',
        border: '1px solid #fbbf24',
        marginTop: '30px'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>
          💡 프롬프트 작성 팁
        </h3>
        <ul style={{ fontSize: '14px', lineHeight: '1.8', paddingLeft: '20px', margin: 0 }}>
          <li><strong>명확한 역할 정의:</strong> AI가 수행할 역할을 명확히 지정하세요 (예: "당신은 전문적인 비즈니스 보고서 작성자입니다")</li>
          <li><strong>구체적인 지침:</strong> 원하는 답변 형식, 길이, 스타일을 구체적으로 명시하세요</li>
          <li><strong>예시 포함:</strong> 좋은 예시와 나쁜 예시를 포함하면 더 정확한 결과를 얻을 수 있습니다</li>
          <li><strong>제약 조건:</strong> 하지 말아야 할 것들을 명시하세요 (예: "추측하지 마세요", "간결하게 작성하세요")</li>
          <li><strong>테스트:</strong> 프롬프트 수정 후 AI 도우미에서 직접 테스트해보세요</li>
        </ul>
      </div>
    </div>
  )
}

export default AIPromptManagement
