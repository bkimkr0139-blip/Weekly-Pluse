import React, { useState } from 'react'

const EmailReportModal = ({ report, users, onClose }) => {
  const [recipients, setRecipients] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [message, setMessage] = useState('')

  const handleSendEmail = async () => {
    if (!recipients.trim()) {
      setMessage('수신자 이메일을 입력해주세요')
      return
    }

    const emailList = recipients.split(',').map(e => e.trim()).filter(e => e)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    
    const invalidEmails = emailList.filter(email => !emailRegex.test(email))
    if (invalidEmails.length > 0) {
      setMessage(`올바르지 않은 이메일 형식: ${invalidEmails.join(', ')}`)
      return
    }

    setIsSending(true)
    setMessage('')

    try {
      const senderUser = users.find(u => u.id === report.authorId)
      
      const response = await fetch('http://193.122.107.159:3001/api/send-report-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          reportId: report.id,
          recipients: emailList,
          senderName: senderUser?.name || 'Unknown'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.error || '이메일 발송에 실패했습니다')
        setIsSending(false)
        return
      }

      alert(`✅ ${emailList.length}명에게 이메일이 발송되었습니다!`)
      onClose()
    } catch (error) {
      console.error('Email send error:', error)
      setMessage('이메일 발송 중 오류가 발생했습니다')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '30px',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
          📧 보고서 이메일 발송
        </h2>

        <div style={{
          padding: '15px',
          backgroundColor: '#f3f4f6',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <div style={{ fontSize: '14px', color: '#374151' }}>
            <strong>보고서:</strong> {report.title}
          </div>
          <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '5px' }}>
            {new Date(report.createdAt).toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontWeight: 'bold',
            fontSize: '14px'
          }}>
            수신자 이메일 주소 *
          </label>
          <textarea
            value={recipients}
            onChange={(e) => setRecipients(e.target.value)}
            placeholder="이메일 주소를 입력하세요&#10;(여러 개인 경우 쉼표로 구분)&#10;&#10;예: user1@example.com, user2@example.com"
            rows="4"
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '14px',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
            disabled={isSending}
          />
          <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
            💡 쉼표로 구분하여 여러 이메일 주소 입력 가능
          </div>
        </div>

        {message && (
          <div style={{
            padding: '12px',
            backgroundColor: '#fef3c7',
            border: '1px solid #fbbf24',
            borderRadius: '6px',
            marginBottom: '20px',
            fontSize: '14px',
            color: '#92400e'
          }}>
            {message}
          </div>
        )}

        <div style={{
          padding: '15px',
          backgroundColor: '#eff6ff',
          borderRadius: '6px',
          marginBottom: '20px'
        }}>
          <div style={{ fontSize: '13px', color: '#1e40af', lineHeight: '1.6' }}>
            <strong>📌 안내사항:</strong>
            <ul style={{ margin: '8px 0 0 20px', padding: 0 }}>
              <li>보고서 내용이 HTML 형식으로 이메일 발송됩니다</li>
              <li>완료업무, 예정업무, 특이사항이 포함됩니다</li>
              <li>발송 후에는 취소할 수 없습니다</li>
            </ul>
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: '10px',
          justifyContent: 'flex-end'
        }}>
          <button
            onClick={onClose}
            disabled={isSending}
            style={{
              padding: '10px 20px',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: isSending ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              opacity: isSending ? 0.5 : 1
            }}
          >
            취소
          </button>
          <button
            onClick={handleSendEmail}
            disabled={isSending}
            style={{
              padding: '10px 20px',
              backgroundColor: isSending ? '#cbd5e1' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: isSending ? 'not-allowed' : 'pointer',
              fontWeight: 'bold'
            }}
          >
            {isSending ? '📤 발송 중...' : '📧 이메일 발송'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EmailReportModal
