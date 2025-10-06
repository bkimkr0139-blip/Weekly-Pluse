import React from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'

// 로그아웃 유틸리티 함수
export const handleLogout = (navigate) => {
  // 로컬 스토리지에서 사용자 정보 제거
  localStorage.removeItem('current_user')
  
  // 세션 스토리지도 정리 (필요한 경우)
  sessionStorage.clear()
  
  // 로그인 페이지로 리다이렉트
  navigate('/login', { replace: true })
}

// 로그아웃 확인 다이얼로그
export const confirmLogout = (navigate) => {
  const confirmed = window.confirm('로그아웃 하시겠습니까?')
  if (confirmed) {
    handleLogout(navigate)
  }
}

// 로그아웃 버튼 컴포넌트
const LogoutButton = ({ 
  style = {}, 
  className = '', 
  children = '로그아웃',
  showIcon = true,
  variant = 'default', // 'default' | 'danger' | 'ghost'
  size = 'md' // 'sm' | 'md' | 'lg'
}) => {
  const navigate = useNavigate()

  const baseStyles = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    outline: 'none'
  }

  const sizeStyles = {
    sm: { padding: '6px 12px', fontSize: '14px' },
    md: { padding: '8px 16px', fontSize: '14px' },
    lg: { padding: '12px 20px', fontSize: '16px' }
  }

  const variantStyles = {
    default: {
      backgroundColor: '#6b7280',
      color: 'white',
      ':hover': { backgroundColor: '#4b5563' }
    },
    danger: {
      backgroundColor: '#dc2626',
      color: 'white',
      ':hover': { backgroundColor: '#b91c1c' }
    },
    ghost: {
      backgroundColor: 'transparent',
      color: '#6b7280',
      border: '1px solid #d1d5db',
      ':hover': { backgroundColor: '#f9fafb', color: '#374151' }
    }
  }

  const buttonStyle = {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
    ...style
  }

  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 20 : 18

  return (
    <button
      onClick={() => confirmLogout(navigate)}
      style={buttonStyle}
      className={className}
      onMouseEnter={(e) => {
        if (variant === 'default') e.target.style.backgroundColor = '#4b5563'
        if (variant === 'danger') e.target.style.backgroundColor = '#b91c1c'
        if (variant === 'ghost') {
          e.target.style.backgroundColor = '#f9fafb'
          e.target.style.color = '#374151'
        }
      }}
      onMouseLeave={(e) => {
        if (variant === 'default') e.target.style.backgroundColor = '#6b7280'
        if (variant === 'danger') e.target.style.backgroundColor = '#dc2626'
        if (variant === 'ghost') {
          e.target.style.backgroundColor = 'transparent'
          e.target.style.color = '#6b7280'
        }
      }}
    >
      {showIcon && <LogOut size={iconSize} />}
      {children}
    </button>
  )
}

export default LogoutButton