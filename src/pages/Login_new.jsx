import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, AlertCircle, ArrowLeft } from 'lucide-react'

const Login = () => {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login') // 'login' or 'reset'
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [resetEmail, setResetEmail] = useState('')
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.email) {
      newErrors.email = '이메일을 입력해주세요'
    }
    
    if (!formData.password) {
      newErrors.password = '비밀번호를 입력해주세요'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateResetEmail = () => {
    if (!resetEmail) {
      setErrors({ resetEmail: '이메일을 입력해주세요' })
      return false
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(resetEmail)) {
      setErrors({ resetEmail: '올바른 이메일 형식이 아닙니다' })
      return false
    }
    
    return true
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    console.log('=== 로그인 시작 ===')
    console.log('Form data:', formData)
    
    if (!validateForm()) {
      console.log('유효성 검사 실패')
      return
    }
    
    setIsLoading(true)
    setMessage('')
    console.log('API 호출 중...')
    
    try {
      // API 호출하여 로그인
      const response = await fetch('http://193.122.107.159:3001/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      })
      
      const data = await response.json()
      console.log('API 응답:', response.status, data)
      
      if (!response.ok) {
        if (response.status === 404) {
          setErrors({ email: data.error || '등록되지 않은 이메일입니다' })
        } else if (response.status === 403) {
          setMessage(data.error || '관리자 승인 대기 중입니다.')
        } else if (response.status === 401) {
          setErrors({ password: data.error || '비밀번호가 일치하지 않습니다' })
        } else {
          setMessage('로그인 중 오류가 발생했습니다.')
        }
        setIsLoading(false)
        return
      }
      
      // 로그인 성공 - 사용자 정보를 localStorage에 저장
      console.log('로그인 성공! 사용자:', data)
      localStorage.setItem('wp_current_user', JSON.stringify({ id: data.id, role: data.role }))
      localStorage.setItem('current_user', JSON.stringify(data))
      console.log('localStorage 저장 완료')
      
      // 사용자 역할에 따라 페이지 이동
      if (data.role === 'admin') {
        console.log('페이지 이동: /AdminDashboard')
        navigate('/AdminDashboard')
      } else {
        console.log('페이지 이동: /AIAssistant')
        navigate('/AIAssistant')
      }
      console.log('navigate 호출 완료')
    } catch (error) {
      console.error('Login error:', error)
      setMessage('로그인 중 오류가 발생했습니다. 서버 연결을 확인해주세요.')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordReset = async (e) => {
    e.preventDefault()
    
    if (!validateResetEmail()) {
      return
    }
    
    setIsLoading(true)
    setMessage('')
    setErrors({})
    
    try {
      // 사용자 존재 여부 확인
      const checkResponse = await fetch(`http://193.122.107.159:3001/api/users/email/${encodeURIComponent(resetEmail)}`)
      const userData = await checkResponse.json()
      
      if (!userData || !userData.email) {
        setErrors({ resetEmail: '등록되지 않은 이메일입니다' })
        setIsLoading(false)
        return
      }
      
      // 임시 비밀번호 생성 및 발송 요청
      const resetResponse = await fetch('http://193.122.107.159:3001/api/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: resetEmail
        })
      })
      
      const resetData = await resetResponse.json()
      
      if (!resetResponse.ok) {
        setMessage(resetData.error || '임시 비밀번호 발송에 실패했습니다.')
        setIsLoading(false)
        return
      }
      
      setMessage(`${resetEmail}로 임시 비밀번호가 발송되었습니다. 임시 비밀번호로 로그인 후 변경해주세요.`)
      
      // 3초 후 로그인 화면으로 전환
      setTimeout(() => {
        setMode('login')
        setMessage('')
        setFormData({ email: resetEmail, password: '' })
      }, 3000)
      
    } catch (error) {
      console.error('Password reset error:', error)
      setMessage('임시 비밀번호 발송 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (field, value) => {
    if (mode === 'reset') {
      setResetEmail(value)
      if (errors.resetEmail) {
        setErrors({})
      }
    } else {
      setFormData(prev => ({ ...prev, [field]: value }))
      // 입력 시 해당 필드 에러 제거
      if (errors[field]) {
        setErrors(prev => ({ ...prev, [field]: '' }))
      }
    }
    if (message) {
      setMessage('')
    }
  }

  // 비밀번호 찾기 화면
  if (mode === 'reset') {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '20px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '40px',
          borderRadius: '16px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          maxWidth: '450px',
          width: '100%'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔑</div>
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px' }}>
              비밀번호 찾기
            </h1>
            <p style={{ color: '#64748b', fontSize: '14px' }}>
              임시 비밀번호를 이메일로 발송해드립니다
            </p>
          </div>

          {message && (
            <div style={{
              padding: '12px',
              backgroundColor: message.includes('발송되었습니다') ? '#dcfce7' : '#fef3c7',
              border: message.includes('발송되었습니다') ? '1px solid #86efac' : '1px solid #fbbf24',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: message.includes('발송되었습니다') ? '#166534' : '#92400e'
            }}>
              <AlertCircle size={16} />
              {message}
            </div>
          )}

          <form onSubmit={handlePasswordReset}>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                등록된 이메일 주소
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9ca3af' }} />
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => handleChange('resetEmail', e.target.value)}
                  placeholder="your@email.com"
                  style={{
                    width: '100%',
                    padding: '12px 12px 12px 40px',
                    border: errors.resetEmail ? '2px solid #ef4444' : '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>
              {errors.resetEmail && (
                <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '4px' }}>{errors.resetEmail}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '14px',
                backgroundColor: isLoading ? '#cbd5e1' : '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                marginBottom: '16px'
              }}
            >
              {isLoading ? '발송 중...' : '임시 비밀번호 발송'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login')
                setMessage('')
                setErrors({})
                setResetEmail('')
              }}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: 'transparent',
                color: '#64748b',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <ArrowLeft size={16} />
              로그인으로 돌아가기
            </button>
          </form>
        </div>
      </div>
    )
  }

  // 로그인 화면
  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '16px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        maxWidth: '450px',
        width: '100%'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px' }}>
            로그인
          </h1>
          <p style={{ color: '#64748b', fontSize: '14px' }}>
            주간 업무 보고 시스템
          </p>
        </div>

        {message && (
          <div style={{
            padding: '12px',
            backgroundColor: '#fef3c7',
            border: '1px solid #fbbf24',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#92400e'
          }}>
            <AlertCircle size={16} />
            {message}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
              이메일
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9ca3af' }} />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="your@email.com"
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 40px',
                  border: errors.email ? '2px solid #ef4444' : '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>
            {errors.email && (
              <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '4px' }}>{errors.email}</p>
            )}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
              비밀번호
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9ca3af' }} />
              <input
                type="password"
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder="비밀번호"
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 40px',
                  border: errors.password ? '2px solid #ef4444' : '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>
            {errors.password && (
              <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '4px' }}>{errors.password}</p>
            )}
          </div>

          {/* 비밀번호 찾기 링크 */}
          <div style={{ textAlign: 'right', marginBottom: '24px' }}>
            <button
              type="button"
              onClick={() => setMode('reset')}
              style={{
                background: 'none',
                border: 'none',
                color: '#3b82f6',
                fontSize: '13px',
                textDecoration: 'underline',
                cursor: 'pointer'
              }}
            >
              비밀번호를 잊으셨나요?
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: isLoading ? '#cbd5e1' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              marginBottom: '16px'
            }}
          >
            {isLoading ? '로그인 중...' : '로그인'}
          </button>

          <div style={{ textAlign: 'center', fontSize: '14px', color: '#64748b' }}>
            계정이 없으신가요?{' '}
            <Link to="/registration" style={{ color: '#3b82f6', fontWeight: '600', textDecoration: 'none' }}>
              회원가입
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login