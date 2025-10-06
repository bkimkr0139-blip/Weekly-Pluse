import React, { useState, useEffect } from 'react';
import dataService from './dataService';

function AdminDashboardEnhanced() {
  const [view, setView] = useState('statistics'); // statistics, reports
  const [reports, setReports] = useState([]);
  const [filterTeam, setFilterTeam] = useState('all');
  const [filterUser, setFilterUser] = useState('all');
  const [filterStatus, setFilterStatus] = useState('submitted');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReports, setSelectedReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [reportToReject, setReportToReject] = useState(null);

  const teams = dataService.getAllTeams();
  const users = dataService.getAllUsers();
  const currentUser = dataService.getCurrentUser();

  useEffect(() => {
    loadReports();
  }, [filterTeam, filterUser, filterStatus]);

  const loadReports = () => {
    let allReports = dataService.getAllReports();
    
    if (filterTeam !== 'all') {
      const teamUserIds = users.filter(u => u.teamId === filterTeam).map(u => u.id);
      allReports = allReports.filter(r => teamUserIds.includes(r.userId));
    }
    
    if (filterUser !== 'all') {
      allReports = allReports.filter(r => r.userId === filterUser);
    }
    
    if (filterStatus !== 'all') {
      allReports = allReports.filter(r => r.status === filterStatus);
    }
    
    setReports(allReports);
  };

  // Statistics calculations
  const getStatistics = () => {
    const allReports = dataService.getAllReports();
    const totalUsers = users.filter(u => u.role !== 'admin').length;
    
    const submittedReports = allReports.filter(r => r.status === 'submitted' || r.status === 'confirmed');
    const pendingReports = allReports.filter(r => r.status === 'submitted');
    const confirmedReports = allReports.filter(r => r.status === 'confirmed');
    const rejectedReports = allReports.filter(r => r.status === 'rejected');
    
    // Users who have submitted at least one report
    const usersWithReports = new Set(allReports.filter(r => r.status !== 'draft').map(r => r.userId));
    const submissionRate = totalUsers > 0 ? (usersWithReports.size / totalUsers * 100).toFixed(1) : 0;
    
    // Team-wise statistics
    const teamStats = teams.map(team => {
      const teamUserIds = users.filter(u => u.teamId === team.id).map(u => u.id);
      const teamReports = allReports.filter(r => teamUserIds.includes(r.userId));
      const teamSubmitted = teamReports.filter(r => r.status === 'submitted' || r.status === 'confirmed').length;
      const teamPending = teamReports.filter(r => r.status === 'submitted').length;
      const teamConfirmed = teamReports.filter(r => r.status === 'confirmed').length;
      const teamUsersWithReports = new Set(teamReports.filter(r => r.status !== 'draft').map(r => r.userId));
      const teamSubmissionRate = teamUserIds.length > 0 ? (teamUsersWithReports.size / teamUserIds.length * 100).toFixed(1) : 0;
      
      return {
        team,
        totalMembers: teamUserIds.length,
        submittedCount: teamSubmitted,
        pendingCount: teamPending,
        confirmedCount: teamConfirmed,
        submissionRate: teamSubmissionRate
      };
    });
    
    // Users who haven't submitted
    const usersWithoutReports = users.filter(u => 
      u.role !== 'admin' && !usersWithReports.has(u.id)
    );
    
    return {
      totalReports: allReports.length,
      submittedCount: submittedReports.length,
      pendingCount: pendingReports.length,
      confirmedCount: confirmedReports.length,
      rejectedCount: rejectedReports.length,
      submissionRate,
      teamStats,
      usersWithoutReports
    };
  };

  const stats = getStatistics();

  const filteredReports = reports.filter(report => {
    if (!searchQuery) return true;
    const user = users.find(u => u.id === report.userId);
    return (
      report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.completedTasks?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const toggleReportSelection = (reportId) => {
    setSelectedReports(prev =>
      prev.includes(reportId)
        ? prev.filter(id => id !== reportId)
        : [...prev, reportId]
    );
  };

  const handleGenerateSummary = async () => {
    if (selectedReports.length === 0) {
      alert('보고서를 선택해주세요.');
      return;
    }

    const OPENAI_API_KEY = localStorage.getItem('openai_api_key');
    if (!OPENAI_API_KEY) {
      alert('OpenAI API 키를 설정해주세요.');
      return;
    }

    setIsGeneratingSummary(true);

    try {
      const reportsToSummarize = reports.filter(r => selectedReports.includes(r.id));
      const combinedContent = reportsToSummarize.map(r => {
        const user = users.find(u => u.id === r.userId);
        return `[${user?.name || 'Unknown'}의 보고서]\n완료한 업무:\n${r.completedTasks}\n\n계획 업무:\n${r.plannedTasks}\n\n이슈:\n${r.issues || '없음'}`;
      }).join('\n\n---\n\n');

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: '당신은 주간 업무 보고서를 요약하는 전문가입니다. 여러 팀원들의 보고서를 종합하여 핵심 내용을 간결하게 요약해주세요.'
            },
            {
              role: 'user',
              content: `다음 보고서들을 요약해주세요:\n\n${combinedContent}`
            }
          ],
          temperature: 0.7,
          max_tokens: 1000
        })
      });

      const data = await response.json();
      const summary = data.choices[0].message.content;

      // Update all selected reports with the summary
      selectedReports.forEach(reportId => {
        dataService.updateReport(reportId, { adminSummary: summary });
      });

      alert('요약이 생성되었습니다.');
      loadReports();
      setSelectedReports([]);
    } catch (error) {
      console.error('Error generating summary:', error);
      alert('요약 생성 중 오류가 발생했습니다.');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handleConfirm = (reportId) => {
    dataService.updateReport(reportId, { status: 'confirmed' });
    loadReports();
  };

  const handleReject = (report) => {
    setReportToReject(report);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const confirmReject = () => {
    if (!rejectReason.trim()) {
      alert('반려 사유를 입력해주세요.');
      return;
    }
    dataService.updateReport(reportToReject.id, {
      status: 'rejected',
      rejectionReason: rejectReason
    });
    setShowRejectModal(false);
    setReportToReject(null);
    setRejectReason('');
    loadReports();
  };

  const handleEdit = (report) => {
    setSelectedReport(report);
    setEditForm({ ...report });
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    dataService.updateReport(editForm.id, editForm);
    setIsEditing(false);
    setSelectedReport(null);
    loadReports();
  };

  const handleExportCSV = () => {
    const csvData = filteredReports.map(report => {
      const user = users.find(u => u.id === report.userId);
      const team = teams.find(t => t.id === user?.teamId);
      return {
        '제목': report.title,
        '작성자': user?.name || 'Unknown',
        '팀': team?.name || 'Unknown',
        '주차': report.weekNumber,
        '상태': report.status,
        '작성일': new Date(report.createdAt).toLocaleDateString('ko-KR'),
        '완료한 업무': report.completedTasks,
        '계획 업무': report.plannedTasks,
        '이슈': report.issues || '',
        '관리자 요약': report.adminSummary || ''
      };
    });

    const headers = Object.keys(csvData[0]);
    const csv = [
      headers.join(','),
      ...csvData.map(row => headers.map(header => `"${(row[header] || '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reports_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const getUserName = (userId) => {
    return users.find(u => u.id === userId)?.name || 'Unknown';
  };

  const getTeamName = (teamId) => {
    return teams.find(t => t.id === teamId)?.name || 'Unknown';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">관리자 대시보드</h1>
        <p className="mt-2 text-sm text-gray-600">팀 보고서 현황 및 승인 관리</p>
      </div>

      {/* View Toggle */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setView('statistics')}
            className={`${
              view === 'statistics'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            통계 대시보드
          </button>
          <button
            onClick={() => setView('reports')}
            className={`${
              view === 'reports'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            보고서 관리
          </button>
        </nav>
      </div>

      {view === 'statistics' ? (
        <div className="space-y-6">
          {/* Overall Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                  <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">총 보고서</dt>
                    <dd className="text-2xl font-semibold text-gray-900">{stats.totalReports}</dd>
                  </dl>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-yellow-100 rounded-md p-3">
                  <svg className="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">검토 대기</dt>
                    <dd className="text-2xl font-semibold text-gray-900">{stats.pendingCount}</dd>
                  </dl>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                  <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">승인 완료</dt>
                    <dd className="text-2xl font-semibold text-gray-900">{stats.confirmedCount}</dd>
                  </dl>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                  <svg className="h-6 w-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">제출률</dt>
                    <dd className="text-2xl font-semibold text-gray-900">{stats.submissionRate}%</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          {/* Team Statistics */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">팀별 제출 현황</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">팀</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">팀원 수</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">제출</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">검토 대기</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">승인</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">제출률</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stats.teamStats.map((stat) => (
                    <tr key={stat.team.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {stat.team.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {stat.totalMembers}명
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {stat.submittedCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          {stat.pendingCount}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {stat.confirmedCount}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center">
                          <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${stat.submissionRate}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-medium">{stat.submissionRate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Users without reports */}
          {stats.usersWithoutReports.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div className="ml-3 flex-1">
                  <h3 className="text-sm font-medium text-red-800">미제출 인원 ({stats.usersWithoutReports.length}명)</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <ul className="list-disc pl-5 space-y-1">
                      {stats.usersWithoutReports.map(user => {
                        const team = teams.find(t => t.id === user.teamId);
                        return (
                          <li key={user.id}>
                            {user.name} ({team?.name || '팀 없음'})
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">팀</label>
                <select
                  value={filterTeam}
                  onChange={(e) => setFilterTeam(e.target.value)}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="all">전체</option>
                  {teams.map(team => (
                    <option key={team.id} value={team.id}>{team.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">사용자</label>
                <select
                  value={filterUser}
                  onChange={(e) => setFilterUser(e.target.value)}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="all">전체</option>
                  {users.filter(u => u.role !== 'admin').map(user => (
                    <option key={user.id} value={user.id}>{user.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">상태</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="all">전체</option>
                  <option value="submitted">제출됨</option>
                  <option value="confirmed">승인됨</option>
                  <option value="rejected">반려됨</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">검색</label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="제목, 작성자, 내용..."
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          {selectedReports.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-900">
                  {selectedReports.length}개 보고서 선택됨
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={handleGenerateSummary}
                    disabled={isGeneratingSummary}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {isGeneratingSummary ? 'AI 요약 생성중...' : 'AI 요약 생성'}
                  </button>
                  <button
                    onClick={handleExportCSV}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    CSV 다운로드
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Reports List */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            {filteredReports.length === 0 ? (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">보고서 없음</h3>
                <p className="mt-1 text-sm text-gray-500">선택한 필터에 해당하는 보고서가 없습니다.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {filteredReports.map((report) => {
                  const user = users.find(u => u.id === report.userId);
                  const team = teams.find(t => t.id === user?.teamId);
                  const isSelected = selectedReports.includes(report.id);

                  return (
                    <li key={report.id} className={isSelected ? 'bg-blue-50' : ''}>
                      <div className="px-4 py-4 sm:px-6">
                        <div className="flex items-start">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleReportSelection(report.id)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                          />
                          <div className="ml-3 flex-1">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <h3 className="text-lg font-medium text-gray-900">{report.title}</h3>
                                <div className="mt-1 flex items-center text-sm text-gray-500 gap-4">
                                  <span>{user?.name || 'Unknown'}</span>
                                  <span>{team?.name || 'Unknown'}</span>
                                  <span>{report.weekNumber}주차</span>
                                  <span>{new Date(report.createdAt).toLocaleDateString('ko-KR')}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 ml-4">
                                <button
                                  onClick={() => handleEdit(report)}
                                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                  보기/수정
                                </button>
                                {report.status === 'submitted' && (
                                  <>
                                    <button
                                      onClick={() => handleConfirm(report.id)}
                                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                    >
                                      승인
                                    </button>
                                    <button
                                      onClick={() => handleReject(report)}
                                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                    >
                                      반려
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditing && selectedReport && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setIsEditing(false)}></div>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full sm:p-6">
              <div className="mb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">보고서 상세</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">제목</label>
                  <input
                    type="text"
                    value={editForm.title || ''}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">완료한 업무</label>
                  <textarea
                    value={editForm.completedTasks || ''}
                    onChange={(e) => setEditForm({ ...editForm, completedTasks: e.target.value })}
                    rows="6"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">계획 업무</label>
                  <textarea
                    value={editForm.plannedTasks || ''}
                    onChange={(e) => setEditForm({ ...editForm, plannedTasks: e.target.value })}
                    rows="6"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">이슈 및 건의사항</label>
                  <textarea
                    value={editForm.issues || ''}
                    onChange={(e) => setEditForm({ ...editForm, issues: e.target.value })}
                    rows="4"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">관리자 요약</label>
                  <textarea
                    value={editForm.adminSummary || ''}
                    onChange={(e) => setEditForm({ ...editForm, adminSummary: e.target.value })}
                    rows="4"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
              </div>
              <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm"
                >
                  저장
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                >
                  취소
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && reportToReject && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowRejectModal(false)}></div>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div className="mb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">보고서 반려</h3>
                <p className="mt-2 text-sm text-gray-500">반려 사유를 입력해주세요.</p>
              </div>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows="4"
                placeholder="반려 사유를 구체적으로 작성해주세요..."
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
              />
              <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                <button
                  type="button"
                  onClick={confirmReject}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:col-start-2 sm:text-sm"
                >
                  반려 확정
                </button>
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                >
                  취소
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardEnhanced;
