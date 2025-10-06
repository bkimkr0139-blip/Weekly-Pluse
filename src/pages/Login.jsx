import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, AlertCircle, ArrowLeft, Check } from 'lucide-react'

const Login = () => {
  const navigate = useNavigate()
  const [currentView, setCurrentView] = useState('login') // 'login' | 'forgot-password'
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [forgotEmail, setForgotEmail] = useState('')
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

      const result = await response.json()
      console.log('API 응답:', result)
      console.log('응답 구조 확인:', {
        hasUser: !!result.user,
        hasRole: !!result.role,
        resultKeys: Object.keys(result)
      })

      if (response.ok) {
        console.log('로그인 성공')
        setMessage('로그인 성공!')
        
        // API 서버가 사용자 정보를 직접 반환하므로 result를 그대로 사용
        const userData = result
        
        // 사용자 정보를 localStorage에 저장
        localStorage.setItem('current_user', JSON.stringify(userData))
        console.log('저장된 사용자 정보:', userData)
        
        // 역할에 따라 리다이렉트
        setTimeout(() => {
          if (userData.role === 'admin') {
            console.log('관리자로 리다이렉트')
            navigate('/admindashboard')
          } else if (userData.role === 'manager') {
            console.log('매니저로 리다이렉트')
            navigate('/managerdashboard')
          } else {
            console.log('일반 사용자로 리다이렉트')
            navigate('/aiassistant')
          }
        }, 1000)
      } else {
        console.log('로그인 실패:', result.error)
        setErrors({ submit: result.error || '로그인에 실패했습니다' })
      }
    } catch (error) {
      console.error('네트워크 오류:', error)
      setErrors({ submit: '네트워크 오류가 발생했습니다' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    
    if (!forgotEmail) {
      setErrors({ forgotEmail: '이메일을 입력해주세요' })
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail)) {
      setErrors({ forgotEmail: '올바른 이메일 형식이 아닙니다' })
      return
    }

    setIsLoading(true)
    setErrors({})
    setMessage('')

    try {
      const response = await fetch('http://193.122.107.159:3001/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: forgotEmail
        })
      })

      const result = await response.json()

      if (response.ok) {
        setMessage('임시 비밀번호가 이메일로 발송되었습니다.')
        if (result.tempPassword) {
          // 개발 환경에서만 임시 비밀번호 표시
          setMessage(`임시 비밀번호가 발송되었습니다. (개발모드: ${result.tempPassword})`)
        }
        setTimeout(() => {
          setCurrentView('login')
          setMessage('임시 비밀번호로 로그인해주세요.')
        }, 3000)
      } else {
        setErrors({ forgotEmail: result.error || '임시 비밀번호 발송에 실패했습니다' })
      }
    } catch (error) {
      console.error('비밀번호 찾기 오류:', error)
      setErrors({ forgotEmail: '네트워크 오류가 발생했습니다' })
    } finally {
      setIsLoading(false)
    }
  }

  const renderLoginView = () => (
    <>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>
          로그인
        </h2>
        <p style={{ color: '#6b7280' }}>Weekly Pulse에 로그인하세요</p>
      </div>

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>
            이메일
          </label>
          <div style={{ position: 'relative' }}>
            <Mail size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              style={{
                width: '100%',
                padding: '12px 12px 12px 44px',
                border: `2px solid ${errors.email ? '#ef4444' : '#d1d5db'}`,
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none'
              }}
              placeholder="your@email.com"
            />
          </div>
          {errors.email && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.email}</p>}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>
            비밀번호
          </label>
          <div style={{ position: 'relative' }}>
            <Lock size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              style={{
                width: '100%',
                padding: '12px 12px 12px 44px',
                border: `2px solid ${errors.password ? '#ef4444' : '#d1d5db'}`,
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none'
              }}
              placeholder="비밀번호 입력"
            />
          </div>
          {errors.password && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.password}</p>}
        </div>

        <div style={{ textAlign: 'right', marginBottom: '24px' }}>
          <button
            type="button"
            onClick={() => setCurrentView('forgot-password')}
            style={{ 
              color: '#3b82f6', 
              textDecoration: 'underline', 
              border: 'none', 
              background: 'none', 
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            비밀번호를 잊으셨나요?
          </button>
        </div>

        {errors.submit && (
          <div style={{ 
            backgroundColor: '#fee2e2', 
            color: '#dc2626', 
            padding: '12px', 
            borderRadius: '6px', 
            marginBottom: '20px',
            fontSize: '14px'
          }}>
            <AlertCircle size={16} style={{ display: 'inline', marginRight: '8px' }} />
            {errors.submit}
          </div>
        )}

        {message && (
          <div style={{ 
            backgroundColor: '#d1fae5', 
            color: '#065f46', 
            padding: '12px', 
            borderRadius: '6px', 
            marginBottom: '20px',
            fontSize: '14px'
          }}>
            <Check size={16} style={{ display: 'inline', marginRight: '8px' }} />
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: isLoading ? '#9ca3af' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            fontSize: '16px'
          }}
        >
          {isLoading ? '로그인 중...' : '로그인'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '24px', color: '#6b7280' }}>
        계정이 없으신가요?{' '}
        <Link to="/registration" style={{ color: '#3b82f6', textDecoration: 'underline' }}>
          회원가입
        </Link>
      </p>
    </>
  )

  const renderForgotPasswordView = () => (
    <>
      <button
        onClick={() => setCurrentView('login')}
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          color: '#6b7280', 
          border: 'none', 
          background: 'none', 
          cursor: 'pointer', 
          marginBottom: '20px' 
        }}
      >
        <ArrowLeft size={20} style={{ marginRight: '8px' }} />
        로그인으로 돌아가기
      </button>

      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>
          비밀번호 찾기
        </h2>
        <p style={{ color: '#6b7280' }}>
          가입된 이메일로 임시 비밀번호를 발송해드립니다
        </p>
      </div>

      <form onSubmit={handleForgotPassword}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#374151' }}>
            이메일 주소
          </label>
          <div style={{ position: 'relative' }}>
            <Mail size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 12px 12px 44px',
                border: `2px solid ${errors.forgotEmail ? '#ef4444' : '#d1d5db'}`,
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none'
              }}
              placeholder="가입된 이메일을 입력하세요"
            />
          </div>
          {errors.forgotEmail && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.forgotEmail}</p>}
        </div>

        {message && (
          <div style={{ 
            backgroundColor: '#d1fae5', 
            color: '#065f46', 
            padding: '12px', 
            borderRadius: '6px', 
            marginBottom: '20px',
            fontSize: '14px'
          }}>
            <Check size={16} style={{ display: 'inline', marginRight: '8px' }} />
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: isLoading ? '#9ca3af' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            fontSize: '16px'
          }}
        >
          {isLoading ? '발송 중...' : '임시 비밀번호 발송'}
        </button>
      </form>

      <div style={{ 
        backgroundColor: '#f3f4f6', 
        padding: '16px', 
        borderRadius: '8px', 
        marginTop: '24px' 
      }}>
        <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
          💡 <strong>안내:</strong> 임시 비밀번호로 로그인 후 반드시 새로운 비밀번호로 변경해주세요.
        </p>
      </div>
    </>
  )

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f8fafc', 
      padding: '40px 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{ 
        backgroundColor: 'white', 
        borderRadius: '12px', 
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)', 
        padding: '40px',
        width: '100%',
        maxWidth: '400px'
      }}>
        {currentView === 'login' && renderLoginView()}
        {currentView === 'forgot-password' && renderForgotPasswordView()}
      </div>
    </div>
  )
}

export default Login