import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Check, AlertCircle, Building2 } from 'lucide-react'

const Registration = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [organizations, setOrganizations] = useState([])
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    password: '',
    passwordConfirm: '',
    organization_id: ''
  })
  const [verificationCode, setVerificationCode] = useState('')
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    // API에서 조직도 데이터 로드
    const loadOrganizations = async () => {
      try {
        const response = await fetch('http://193.122.107.159:3001/api/organizations')
        const orgsData = await response.json()
        setOrganizations(orgsData)
      } catch (error) {
        console.error('Failed to load organizations:', error)
      }
    }
    
    loadOrganizations()
  }, [])

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.email) {
      newErrors.email = '이메일을 입력해주세요'
    } else if (!validateEmail(formData.email)) {
      newErrors.email = '올바른 이메일 형식이 아닙니다'
    }
    
    if (!formData.full_name || formData.full_name.length < 2) {
      newErrors.full_name = '이름은 2자 이상 입력해주세요'
    }
    
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = '비밀번호는 6자 이상 입력해주세요'
    }
    
    if (formData.password !== formData.passwordConfirm) {
      newErrors.passwordConfirm = '비밀번호가 일치하지 않습니다'
    }

    if (!formData.organization_id) {
      newErrors.organization_id = '소속 조직을 선택해주세요'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSendVerification = async () => {
    if (!validateForm()) return
    
    setIsLoading(true)
    setMessage('')
    
    try {
      // API로 이메일 중복 확인
      const checkResponse = await fetch(`http://193.122.107.159:3001/api/users/email/${encodeURIComponent(formData.email)}`)
      const existingUser = await checkResponse.json()
      
      if (existingUser && existingUser.email) {
        setErrors({ email: '이미 등록된 이메일입니다' })
        setIsLoading(false)
        return
      }
      
      // 실제 이메일로 인증 코드 발송
      const verifyResponse = await fetch('http://193.122.107.159:3001/api/send-verification-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          name: formData.full_name
        })
      })
      
      const verifyData = await verifyResponse.json()
      
      if (!verifyResponse.ok) {
        setMessage(verifyData.error || '인증 코드 발송에 실패했습니다.')
        setIsLoading(false)
        return
      }
      
      setStep(2)
      setMessage('인증 코드가 이메일로 발송되었습니다. (10분간 유효)')
    } catch (error) {
      console.error('Verification error:', error)
      setMessage('오류가 발생했습니다. 다시 시도해주세요.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setErrors({ code: '인증 코드를 입력해주세요' })
      return
    }
    
    setIsLoading(true)
    setMessage('')
    
    try {
      // 인증 코드 확인
      const verifyResponse = await fetch('http://193.122.107.159:3001/api/verify-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          code: verificationCode
        })
      })
      
      const verifyData = await verifyResponse.json()
      
      if (!verifyResponse.ok || !verifyData.success) {
        setErrors({ code: verifyData.message || '인증 코드가 일치하지 않습니다' })
        setIsLoading(false)
        return
      }
      
      // 인증 성공 후 회원가입
      const newUser = {
        email: formData.email,
        full_name: formData.full_name,
        password: formData.password,
        organizationId: formData.organization_id,
        role: 'user',
        emailVerified: true
      }
      
      // API로 회원가입 요청
      const response = await fetch('http://193.122.107.159:3001/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newUser)
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        setMessage(data.error || '등록 중 오류가 발생했습니다.')
        setIsLoading(false)
        return
      }
      
      setStep(3)
    } catch (error) {
      console.error('Registration error:', error)
      setMessage('등록 중 오류가 발생했습니다. 서버 연결을 확인해주세요.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const getOrganizationName = (orgId) => {
    const org = organizations.find(o => o.id === orgId)
    return org ? org.name : ''
  }

  // 계층적 조직도 표시 함수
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

  // 부서만 필터링 (실제 업무 부서)
  const getDepartmentOrganizations = () => {
    return organizations.filter(org => org.type === 'department')
  }

  if (step === 1) {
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
              회원가입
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
              gap: '8px'
            }}>
              <AlertCircle size={16} />
              {message}
            </div>
          )}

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

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
              이름
            </label>
            <div style={{ position: 'relative' }}>
              <User size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9ca3af' }} />
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => handleChange('full_name', e.target.value)}
                placeholder="홍길동"
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 40px',
                  border: errors.full_name ? '2px solid #ef4444' : '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>
            {errors.full_name && (
              <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '4px' }}>{errors.full_name}</p>
            )}
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
              소속 부서
            </label>
            <div style={{ position: 'relative' }}>
              <Building2 size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9ca3af', zIndex: 1, pointerEvents: 'none' }} />
              <select
                value={formData.organization_id}
                onChange={(e) => handleChange('organization_id', e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 40px',
                  border: errors.organization_id ? '2px solid #ef4444' : '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  backgroundColor: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="">부서를 선택하세요</option>
                {getDepartmentOrganizations().map(org => (
                  <option key={org.id} value={org.id}>
                    {getOrganizationPath(org)}
                  </option>
                ))}
              </select>
            </div>
            {errors.organization_id && (
              <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '4px' }}>{errors.organization_id}</p>
            )}
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              조직도에 등록된 실제 업무 부서만 선택 가능합니다.
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
              비밀번호
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9ca3af' }} />
              <input
                type="password"
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder="6자 이상"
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

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
              비밀번호 확인
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9ca3af' }} />
              <input
                type="password"
                value={formData.passwordConfirm}
                onChange={(e) => handleChange('passwordConfirm', e.target.value)}
                placeholder="비밀번호 재입력"
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 40px',
                  border: errors.passwordConfirm ? '2px solid #ef4444' : '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>
            {errors.passwordConfirm && (
              <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '4px' }}>{errors.passwordConfirm}</p>
            )}
          </div>

          <button
            onClick={handleSendVerification}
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
            {isLoading ? '처리 중...' : '인증 코드 발송'}
          </button>

          <div style={{ textAlign: 'center', fontSize: '14px', color: '#64748b' }}>
            이미 계정이 있으신가요?{' '}
            <a href="/login" style={{ color: '#3b82f6', fontWeight: '600', textDecoration: 'none' }}>
              로그인
            </a>
          </div>
        </div>
      </div>
    )
  }

  if (step === 2) {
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
          width: '100%',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>📧</div>
          
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e293b', marginBottom: '12px' }}>
            이메일 인증
          </h1>
          
          <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '30px' }}>
            <strong>{formData.email}</strong>로<br />
            인증 코드를 발송했습니다.
          </p>

          {message && (
            <div style={{
              padding: '12px',
              backgroundColor: '#dcfce7',
              border: '1px solid #86efac',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '14px'
            }}>
              {message}
            </div>
          )}

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
              인증 코드 (6자리)
            </label>
            <input
              type="text"
              value={verificationCode}
              onChange={(e) => {
                setVerificationCode(e.target.value)
                if (errors.code) setErrors({})
              }}
              placeholder="000000"
              maxLength={6}
              style={{
                width: '100%',
                padding: '14px',
                border: errors.code ? '2px solid #ef4444' : '2px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '20px',
                textAlign: 'center',
                letterSpacing: '8px',
                fontWeight: 'bold',
                outline: 'none'
              }}
            />
            {errors.code && (
              <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '4px' }}>{errors.code}</p>
            )}
          </div>

          <button
            onClick={handleVerifyCode}
            disabled={isLoading || verificationCode.length !== 6}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: isLoading || verificationCode.length !== 6 ? '#cbd5e1' : '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: isLoading || verificationCode.length !== 6 ? 'not-allowed' : 'pointer',
              marginBottom: '16px'
            }}
          >
            {isLoading ? '확인 중...' : '인증 완료'}
          </button>

          <button
            onClick={() => setStep(1)}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: 'transparent',
              color: '#64748b',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            이전으로
          </button>
        </div>
      </div>
    )
  }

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
        width: '100%',
        textAlign: 'center'
      }}>
        <div style={{ 
          width: '80px', 
          height: '80px', 
          backgroundColor: '#dcfce7', 
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 24px'
        }}>
          <Check size={40} color="#10b981" />
        </div>
        
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e293b', marginBottom: '12px' }}>
          가입 신청 완료!
        </h1>
        
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '30px', lineHeight: '1.6' }}>
          관리자 승인 후 로그인이 가능합니다.<br />
          승인 완료 시 이메일로 알림을 보내드립니다.
        </p>

        <div style={{
          backgroundColor: '#f8fafc',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '24px',
          textAlign: 'left'
        }}>
          <div style={{ marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', color: '#64748b' }}>이메일</span>
            <p style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b', margin: '4px 0 0 0' }}>
              {formData.email}
            </p>
          </div>
          <div style={{ marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', color: '#64748b' }}>이름</span>
            <p style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b', margin: '4px 0 0 0' }}>
              {formData.full_name}
            </p>
          </div>
          <div>
            <span style={{ fontSize: '13px', color: '#64748b' }}>소속 부서</span>
            <p style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b', margin: '4px 0 0 0' }}>
              {getOrganizationPath(organizations.find(org => org.id === formData.organization_id))}
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/login')}
          style={{
            width: '100%',
            padding: '14px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          로그인 페이지로
        </button>
      </div>
    </div>
  )
}

export default Registration