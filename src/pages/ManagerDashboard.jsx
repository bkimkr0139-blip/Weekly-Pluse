import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Users, 
  FileText, 
  Calendar, 
  Filter, 
  Search, 
  Eye, 
  Edit, 
  MessageSquare, 
  Merge, 
  Send, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Download,
  Plus,
  Save,
  X
} from 'lucide-react'
import LogoutButton from '../components/LogoutButton'

const ManagerDashboard = () => {
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState(null)
  const [activeTab, setActiveTab] = useState('overview') // 'overview' | 'reports' | 'merge'
  const [teamMembers, setTeamMembers] = useState([])
  const [teamReports, setTeamReports] = useState([])
  const [selectedReport, setSelectedReport] = useState(null)
  const [selectedReports, setSelectedReports] = useState([])
  const [mergedReports, setMergedReports] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' })
  
  // 보고서 편집 상태
  const [editingReport, setEditingReport] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [newComment, setNewComment] = useState('')
  
  // 병합 관련 상태
  const [mergeType, setMergeType] = useState('auto') // 'auto' | 'simple'
  const [showMergeModal, setShowMergeModal] = useState(false)

  useEffect(() => {
    // 사용자 정보 확인
    const user = JSON.parse(localStorage.getItem('current_user') || '{}')
    if (!user.id || user.role !== 'manager') {
      navigate('/login')
      return
    }
    
    setCurrentUser(user)
    loadTeamData(user.id)
    loadMergedReports(user.id)
  }, [navigate])

  const loadTeamData = async (managerId) => {
    try {
      setIsLoading(true)
      
      // 팀원 목록 로드
      const membersResponse = await fetch(`http://193.122.107.159:3001/api/manager/team-members/${managerId}`)
      if (membersResponse.ok) {
        const membersData = await membersResponse.json()
        setTeamMembers(membersData.teamMembers || [])
      }
      
      // 팀 보고서 로드
      const reportsResponse = await fetch(`http://193.122.107.159:3001/api/manager/team-reports/${managerId}`)
      if (reportsResponse.ok) {
        const reportsData = await reportsResponse.json()
        setTeamReports(reportsData.reports || [])
      }
      
    } catch (error) {
      console.error('팀 데이터 로드 오류:', error)
      setMessage('팀 데이터를 불러오는데 실패했습니다')
    } finally {
      setIsLoading(false)
    }
  }

  const loadMergedReports = async (managerId) => {
    try {
      const response = await fetch(`http://193.122.107.159:3001/api/manager/merged-reports/${managerId}`)
      if (response.ok) {
        const data = await response.json()
        setMergedReports(data.mergedReports || [])
      }
    } catch (error) {
      console.error('병합 보고서 로드 오류:', error)
    }
  }

  const handleViewReport = async (reportId) => {
    try {
      const response = await fetch(`http://193.122.107.159:3001/api/manager/report/${reportId}`)
      if (response.ok) {
        const data = await response.json()
        setSelectedReport(data.report)
      }
    } catch (error) {
      console.error('보고서 조회 오류:', error)
      setMessage('보고서를 불러오는데 실패했습니다')
    }
  }

  const handleEditReport = (report) => {
    setEditingReport(report)
    setEditContent(report.content)
  }

  const handleSaveEdit = async () => {
    if (!editingReport || !editContent.trim()) return
    
    try {
      const response = await fetch(`http://193.122.107.159:3001/api/manager/report/${editingReport.id}/edit`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: editContent,
          managerId: currentUser.id,
          managerName: currentUser.name
        })
      })
      
      if (response.ok) {
        setMessage('보고서가 수정되었습니다')
        setEditingReport(null)
        setEditContent('')
        loadTeamData(currentUser.id) // 데이터 새로고침
      } else {
        const error = await response.json()
        setMessage(error.error || '보고서 수정에 실패했습니다')
      }
    } catch (error) {
      console.error('보고서 수정 오류:', error)
      setMessage('보고서 수정에 실패했습니다')
    }
  }

  const handleAddComment = async (reportId) => {
    if (!newComment.trim()) return
    
    try {
      const response = await fetch(`http://193.122.107.159:3001/api/manager/report/${reportId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          comment: newComment,
          managerId: currentUser.id,
          managerName: currentUser.name
        })
      })
      
      if (response.ok) {
        setMessage('코멘트가 추가되었습니다')
        setNewComment('')
        loadTeamData(currentUser.id) // 데이터 새로고침
        if (selectedReport && selectedReport.id === reportId) {
          handleViewReport(reportId) // 선택된 보고서 새로고침
        }
      } else {
        const error = await response.json()
        setMessage(error.error || '코멘트 추가에 실패했습니다')
      }
    } catch (error) {
      console.error('코멘트 추가 오류:', error)
      setMessage('코멘트 추가에 실패했습니다')
    }
  }

  const handleMergeReports = async () => {
    if (selectedReports.length < 2) {
      setMessage('최소 2개의 보고서를 선택해주세요')
      return
    }
    
    try {
      setIsLoading(true)
      const response = await fetch('http://193.122.107.159:3001/api/manager/merge-reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          reportIds: selectedReports,
          managerId: currentUser.id,
          mergeType: mergeType
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        setMessage('보고서가 성공적으로 병합되었습니다')
        setSelectedReports([])
        setShowMergeModal(false)
        loadMergedReports(currentUser.id) // 병합 보고서 목록 새로고침
        setActiveTab('merge') // 병합 탭으로 이동
      } else {
        const error = await response.json()
        setMessage(error.error || '보고서 병합에 실패했습니다')
      }
    } catch (error) {
      console.error('보고서 병합 오류:', error)
      setMessage('보고서 병합에 실패했습니다')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmitMergedReport = async (mergedReportId) => {
    try {
      const response = await fetch('http://193.122.107.159:3001/api/manager/submit-merged-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          mergedReportId: mergedReportId,
          managerId: currentUser.id
        })
      })
      
      if (response.ok) {
        setMessage('병합된 보고서가 상위 조직장에게 제출되었습니다')
        loadMergedReports(currentUser.id) // 병합 보고서 목록 새로고침
      } else {
        const error = await response.json()
        setMessage(error.error || '보고서 제출에 실패했습니다')
      }
    } catch (error) {
      console.error('보고서 제출 오류:', error)
      setMessage('보고서 제출에 실패했습니다')
    }
  }

  const filteredReports = teamReports.filter(report => {
    const matchesSearch = report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.userName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = !statusFilter || report.status === statusFilter
    const matchesDate = (!dateFilter.start || new Date(report.createdAt) >= new Date(dateFilter.start)) &&
                       (!dateFilter.end || new Date(report.createdAt) <= new Date(dateFilter.end))
    
    return matchesSearch && matchesStatus && matchesDate
  })

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { color: '#f59e0b', bg: '#fef3c7', text: '임시저장' },
      submitted: { color: '#3b82f6', bg: '#dbeafe', text: '제출됨' },
      reviewed: { color: '#10b981', bg: '#d1fae5', text: '검토완료' }
    }
    
    const config = statusConfig[status] || statusConfig.draft
    
    return (
      <span style={{
        backgroundColor: config.bg,
        color: config.color,
        padding: '4px 8px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '500'
      }}>
        {config.text}
      </span>
    )
  }

  const renderOverview = () => (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        {/* 팀원 수 카드 */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 8px 0' }}>팀원 수</p>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>{teamMembers.length}</p>
            </div>
            <Users size={32} style={{ color: '#3b82f6' }} />
          </div>
        </div>

        {/* 전체 보고서 수 카드 */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 8px 0' }}>전체 보고서</p>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>{teamReports.length}</p>
            </div>
            <FileText size={32} style={{ color: '#10b981' }} />
          </div>
        </div>

        {/* 제출된 보고서 수 카드 */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 8px 0' }}>제출된 보고서</p>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                {teamReports.filter(r => r.status === 'submitted').length}
              </p>
            </div>
            <CheckCircle size={32} style={{ color: '#f59e0b' }} />
          </div>
        </div>

        {/* 병합된 보고서 수 카드 */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 8px 0' }}>병합된 보고서</p>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>{mergedReports.length}</p>
            </div>
            <Merge size={32} style={{ color: '#8b5cf6' }} />
          </div>
        </div>
      </div>

      {/* 팀원 목록 */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{ margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Users size={20} />
          팀원 목록
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
          {teamMembers.map(member => (
            <div key={member.id} style={{
              padding: '16px',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              backgroundColor: '#f9fafb'
            }}>
              <p style={{ fontWeight: '600', margin: '0 0 4px 0' }}>{member.name}</p>
              <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 4px 0' }}>{member.email}</p>
              {member.department && (
                <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>{member.department}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderReports = () => (
    <div style={{ padding: '20px' }}>
      {/* 필터 및 검색 */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input
                type="text"
                placeholder="보고서 제목이나 작성자 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 44px',
                  border: '2px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '12px',
              border: '2px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none'
            }}
          >
            <option value="">모든 상태</option>
            <option value="draft">임시저장</option>
            <option value="submitted">제출됨</option>
            <option value="reviewed">검토완료</option>
          </select>

          <input
            type="date"
            value={dateFilter.start}
            onChange={(e) => setDateFilter({...dateFilter, start: e.target.value})}
            style={{
              padding: '12px',
              border: '2px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none'
            }}
          />
          
          <input
            type="date"
            value={dateFilter.end}
            onChange={(e) => setDateFilter({...dateFilter, end: e.target.value})}
            style={{
              padding: '12px',
              border: '2px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none'
            }}
          />
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
          <p style={{ color: '#6b7280', margin: 0 }}>
            총 {filteredReports.length}개의 보고서
          </p>
          
          {selectedReports.length > 0 && (
            <button
              onClick={() => setShowMergeModal(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                backgroundColor: '#8b5cf6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <Merge size={16} />
              선택된 보고서 병합 ({selectedReports.length}개)
            </button>
          )}
        </div>
      </div>

      {/* 보고서 목록 */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e5e7eb',
        overflow: 'hidden'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '50px 2fr 1fr 1fr 120px 120px 150px',
          gap: '16px',
          padding: '16px',
          backgroundColor: '#f9fafb',
          fontWeight: '600',
          borderBottom: '1px solid #e5e7eb',
          fontSize: '14px'
        }}>
          <input
            type="checkbox"
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedReports(filteredReports.map(r => r.id))
              } else {
                setSelectedReports([])
              }
            }}
            checked={selectedReports.length === filteredReports.length && filteredReports.length > 0}
          />
          <span>제목</span>
          <span>작성자</span>
          <span>상태</span>
          <span>작성일</span>
          <span>매니저 편집</span>
          <span>작업</span>
        </div>
        
        {filteredReports.map(report => (
          <div key={report.id} style={{
            display: 'grid',
            gridTemplateColumns: '50px 2fr 1fr 1fr 120px 120px 150px',
            gap: '16px',
            padding: '16px',
            borderBottom: '1px solid #e5e7eb',
            alignItems: 'center'
          }}>
            <input
              type="checkbox"
              checked={selectedReports.includes(report.id)}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedReports([...selectedReports, report.id])
                } else {
                  setSelectedReports(selectedReports.filter(id => id !== report.id))
                }
              }}
            />
            
            <div>
              <p style={{ fontWeight: '600', margin: '0 0 4px 0' }}>{report.title}</p>
              <p style={{ color: '#6b7280', fontSize: '12px', margin: 0 }}>
                {report.content.substring(0, 100)}...
              </p>
            </div>
            
            <div>
              <p style={{ margin: '0 0 2px 0' }}>{report.userName}</p>
              {report.userDepartment && (
                <p style={{ color: '#6b7280', fontSize: '12px', margin: 0 }}>{report.userDepartment}</p>
              )}
            </div>
            
            <div>{getStatusBadge(report.status)}</div>
            
            <span style={{ fontSize: '14px', color: '#6b7280' }}>
              {new Date(report.createdAt).toLocaleDateString()}
            </span>
            
            <div style={{ textAlign: 'center' }}>
              {report.managerEdited ? (
                <CheckCircle size={16} style={{ color: '#10b981' }} />
              ) : (
                <span style={{ color: '#6b7280', fontSize: '12px' }}>미편집</span>
              )}
            </div>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => handleViewReport(report.id)}
                style={{
                  padding: '6px',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
                title="보기"
              >
                <Eye size={14} />
              </button>
              
              <button
                onClick={() => handleEditReport(report)}
                style={{
                  padding: '6px',
                  backgroundColor: '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
                title="편집"
              >
                <Edit size={14} />
              </button>
            </div>
          </div>
        ))}
        
        {filteredReports.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
            조건에 맞는 보고서가 없습니다.
          </div>
        )}
      </div>
    </div>
  )

  const renderMergeTab = () => (
    <div style={{ padding: '20px' }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{ margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Merge size={20} />
          병합된 보고서 관리
        </h3>
        
        {mergedReports.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
            <Merge size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
            <p style={{ margin: 0 }}>아직 병합된 보고서가 없습니다.</p>
            <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>
              보고서 목록에서 여러 보고서를 선택하여 병합해보세요.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {mergedReports.map(report => (
              <div key={report.id} style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '20px',
                backgroundColor: '#f9fafb'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: '0 0 8px 0', color: '#1f2937' }}>{report.title}</h4>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '14px', color: '#6b7280' }}>
                      <span>생성일: {new Date(report.createdAt).toLocaleDateString()}</span>
                      <span>타입: {report.mergeType === 'auto' ? 'AI 자동병합' : '단순병합'}</span>
                      <span>소스 보고서: {report.sourceReportIds?.length || 0}개</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleSubmitMergedReport(report.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 16px',
                      backgroundColor: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    <Send size={14} />
                    상위 조직장에게 제출
                  </button>
                </div>
                
                <div style={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  padding: '16px',
                  maxHeight: '200px',
                  overflowY: 'auto'
                }}>
                  <pre style={{
                    whiteSpace: 'pre-wrap',
                    fontSize: '14px',
                    color: '#374151',
                    margin: 0,
                    lineHeight: 1.5
                  }}>
                    {report.content.length > 500 
                      ? `${report.content.substring(0, 500)}...` 
                      : report.content
                    }
                  </pre>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  if (!currentUser) {
    return <div>Loading...</div>
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* 헤더 */}
      <header style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '16px 24px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: '0 0 4px 0', fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>
              매니저 대시보드
            </h1>
            <p style={{ margin: 0, color: '#6b7280' }}>
              {currentUser.name} | {currentUser.organization}
              {currentUser.department && ` - ${currentUser.department}`}
            </p>
          </div>
          
          <LogoutButton variant="ghost" />
        </div>
      </header>

      {/* 탭 네비게이션 */}
      <nav style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '0 24px'
      }}>
        <div style={{ display: 'flex', gap: '32px' }}>
          {[
            { key: 'overview', label: '개요', icon: Users },
            { key: 'reports', label: '팀 보고서 관리', icon: FileText },
            { key: 'merge', label: '병합된 보고서', icon: Merge }
          ].map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '16px 0',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderBottom: activeTab === tab.key ? '3px solid #3b82f6' : '3px solid transparent',
                  color: activeTab === tab.key ? '#3b82f6' : '#6b7280',
                  fontWeight: activeTab === tab.key ? '600' : '500',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            )
          })}
        </div>
      </nav>

      {/* 메시지 표시 */}
      {message && (
        <div style={{
          margin: '20px 24px',
          padding: '12px 16px',
          backgroundColor: message.includes('실패') || message.includes('오류') ? '#fee2e2' : '#d1fae5',
          color: message.includes('실패') || message.includes('오류') ? '#dc2626' : '#065f46',
          borderRadius: '8px',
          fontSize: '14px'
        }}>
          {message}
        </div>
      )}

      {/* 메인 콘텐츠 */}
      <main>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'reports' && renderReports()}
        {activeTab === 'merge' && renderMergeTab()}
      </main>

      {/* 보고서 상세 보기 모달 */}
      {selectedReport && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '800px',
            maxHeight: '90vh',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              padding: '24px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ margin: '0 0 8px 0' }}>{selectedReport.title}</h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
                  {selectedReport.userName} | {new Date(selectedReport.createdAt).toLocaleDateString()}
                </p>
              </div>
              
              <button
                onClick={() => setSelectedReport(null)}
                style={{
                  padding: '8px',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ margin: '0 0 12px 0' }}>보고서 내용</h4>
                <div style={{
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '16px'
                }}>
                  <pre style={{
                    whiteSpace: 'pre-wrap',
                    fontSize: '14px',
                    color: '#374151',
                    margin: 0,
                    lineHeight: 1.5
                  }}>
                    {selectedReport.content}
                  </pre>
                </div>
              </div>
              
              {/* 매니저 코멘트 */}
              {selectedReport.managerComments && selectedReport.managerComments.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ margin: '0 0 12px 0' }}>매니저 코멘트</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {selectedReport.managerComments.map(comment => (
                      <div key={comment.id} style={{
                        backgroundColor: '#f0f9ff',
                        border: '1px solid #bfdbfe',
                        borderRadius: '8px',
                        padding: '12px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span style={{ fontWeight: '600', color: '#1e40af' }}>{comment.managerName}</span>
                          <span style={{ fontSize: '12px', color: '#6b7280' }}>
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p style={{ margin: 0, color: '#374151' }}>{comment.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* 새 코멘트 추가 */}
              <div>
                <h4 style={{ margin: '0 0 12px 0' }}>새 코멘트 추가</h4>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="매니저 코멘트를 입력하세요..."
                  style={{
                    width: '100%',
                    height: '80px',
                    padding: '12px',
                    border: '2px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
                
                <button
                  onClick={() => handleAddComment(selectedReport.id)}
                  disabled={!newComment.trim()}
                  style={{
                    marginTop: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    backgroundColor: newComment.trim() ? '#3b82f6' : '#9ca3af',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '500',
                    cursor: newComment.trim() ? 'pointer' : 'not-allowed'
                  }}
                >
                  <MessageSquare size={16} />
                  코멘트 추가
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 보고서 편집 모달 */}
      {editingReport && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '800px',
            maxHeight: '90vh',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              padding: '24px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ margin: '0 0 8px 0' }}>보고서 편집: {editingReport.title}</h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
                  {editingReport.userName} | {new Date(editingReport.createdAt).toLocaleDateString()}
                </p>
              </div>
              
              <button
                onClick={() => {
                  setEditingReport(null)
                  setEditContent('')
                }}
                style={{
                  padding: '8px',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div style={{ flex: 1, padding: '24px' }}>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                style={{
                  width: '100%',
                  height: '400px',
                  padding: '16px',
                  border: '2px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
                placeholder="보고서 내용을 수정하세요..."
              />
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button
                  onClick={() => {
                    setEditingReport(null)
                    setEditContent('')
                  }}
                  style={{
                    padding: '10px 16px',
                    backgroundColor: '#6b7280',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  취소
                </button>
                
                <button
                  onClick={handleSaveEdit}
                  disabled={!editContent.trim()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    backgroundColor: editContent.trim() ? '#10b981' : '#9ca3af',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '500',
                    cursor: editContent.trim() ? 'pointer' : 'not-allowed'
                  }}
                >
                  <Save size={16} />
                  저장
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 병합 모달 */}
      {showMergeModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '600px',
            padding: '24px'
          }}>
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ margin: '0 0 8px 0' }}>보고서 병합</h3>
              <p style={{ margin: 0, color: '#6b7280' }}>
                선택된 {selectedReports.length}개의 보고서를 병합합니다.
              </p>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                병합 타입 선택
              </label>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    value="auto"
                    checked={mergeType === 'auto'}
                    onChange={(e) => setMergeType(e.target.value)}
                  />
                  <div>
                    <div style={{ fontWeight: '500' }}>AI 자동 병합</div>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                      AI가 보고서들을 분석하여 요약과 분석을 포함한 종합 보고서를 생성합니다.
                    </div>
                  </div>
                </label>
                
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    value="simple"
                    checked={mergeType === 'simple'}
                    onChange={(e) => setMergeType(e.target.value)}
                  />
                  <div>
                    <div style={{ fontWeight: '500' }}>단순 병합</div>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                      선택된 보고서들을 순서대로 연결하여 하나의 보고서로 만듭니다.
                    </div>
                  </div>
                </label>
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                onClick={() => {
                  setShowMergeModal(false)
                  setSelectedReports([])
                }}
                style={{
                  padding: '10px 16px',
                  backgroundColor: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                취소
              </button>
              
              <button
                onClick={handleMergeReports}
                disabled={isLoading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  backgroundColor: isLoading ? '#9ca3af' : '#8b5cf6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '500',
                  cursor: isLoading ? 'not-allowed' : 'pointer'
                }}
              >
                <Merge size={16} />
                {isLoading ? '병합 중...' : '병합 시작'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ManagerDashboard