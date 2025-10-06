import React, { useState, useEffect } from 'react';
import dataService from './dataService';

function MyReportsEnhanced() {
  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState('writing'); // writing, completed
  const [selectedReport, setSelectedReport] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [showPreview, setShowPreview] = useState(false);
  const [previewReport, setPreviewReport] = useState(null);

  const currentUser = dataService.getCurrentUser();

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = () => {
    const allReports = dataService.getReportsByUser(currentUser.id);
    setReports(allReports);
  };

  const getReportsByStatus = () => {
    if (activeTab === 'writing') {
      // Draft + Rejected reports (work in progress)
      return reports.filter(r => r.status === 'draft' || r.status === 'rejected');
    } else {
      // Submitted + Confirmed + Archived (completed work)
      return reports.filter(r => r.status === 'submitted' || r.status === 'confirmed' || r.status === 'archived');
    }
  };

  const getStatusBadge = (status, rejectionReason = null) => {
    const badges = {
      draft: { bg: 'bg-gray-100', text: 'text-gray-800', label: '작성중' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: '반려됨' },
      submitted: { bg: 'bg-blue-100', text: 'text-blue-800', label: '제출완료' },
      confirmed: { bg: 'bg-green-100', text: 'text-green-800', label: '승인완료' },
      archived: { bg: 'bg-purple-100', text: 'text-purple-800', label: '보관됨' }
    };

    const badge = badges[status] || badges.draft;

    if (status === 'rejected' && rejectionReason) {
      return (
        <div className="flex flex-col gap-1">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
            {badge.label}
          </span>
          <div className="flex items-start gap-1 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
            <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="flex-1 font-medium">{rejectionReason}</span>
          </div>
        </div>
      );
    }

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return '오늘';
    if (diffDays === 1) return '어제';
    if (diffDays < 7) return `${diffDays}일 전`;
    
    return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  };

  const handleEdit = (report) => {
    setSelectedReport(report);
    setEditForm({ ...report });
    setIsEditing(true);
  };

  const handleSave = () => {
    dataService.updateReport(editForm.id, editForm);
    setIsEditing(false);
    setSelectedReport(null);
    loadReports();
  };

  const handleSubmit = (report) => {
    setPreviewReport(report);
    setShowPreview(true);
  };

  const confirmSubmit = () => {
    dataService.updateReport(previewReport.id, { ...previewReport, status: 'submitted' });
    setShowPreview(false);
    setPreviewReport(null);
    loadReports();
  };

  const handleDelete = (reportId) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      dataService.deleteReport(reportId);
      loadReports();
    }
  };

  const handleArchive = (reportId) => {
    dataService.updateReport(reportId, { status: 'archived' });
    loadReports();
  };

  const currentReports = getReportsByStatus();
  const writingCount = reports.filter(r => r.status === 'draft' || r.status === 'rejected').length;
  const completedCount = reports.filter(r => r.status === 'submitted' || r.status === 'confirmed' || r.status === 'archived').length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">내 보고서</h1>

      {/* Simplified Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('writing')}
            className={`${
              activeTab === 'writing'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
          >
            작성중
            {writingCount > 0 && (
              <span className="bg-blue-100 text-blue-600 py-0.5 px-2 rounded-full text-xs font-semibold">
                {writingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`${
              activeTab === 'completed'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
          >
            완료됨
            {completedCount > 0 && (
              <span className="bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs font-semibold">
                {completedCount}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* Reports List */}
      {currentReports.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">보고서 없음</h3>
          <p className="mt-1 text-sm text-gray-500">
            {activeTab === 'writing' ? 'AI 어시스턴트로 새 보고서를 작성해보세요.' : '제출된 보고서가 없습니다.'}
          </p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {currentReports.map((report) => (
              <li key={report.id} className={`${report.status === 'rejected' ? 'bg-red-50' : ''}`}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-medium text-gray-900">{report.title}</h3>
                        {getStatusBadge(report.status, report.rejectionReason)}
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500 gap-4">
                        <span className="flex items-center">
                          <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                          </svg>
                          {formatDate(report.createdAt)}
                        </span>
                        {report.weekNumber && (
                          <span className="flex items-center">
                            <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                            </svg>
                            {report.weekNumber}주차
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      {(report.status === 'draft' || report.status === 'rejected') && (
                        <>
                          <button
                            onClick={() => handleEdit(report)}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            수정
                          </button>
                          <button
                            onClick={() => handleSubmit(report)}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            제출
                          </button>
                          <button
                            onClick={() => handleDelete(report.id)}
                            className="inline-flex items-center px-3 py-2 border border-red-300 shadow-sm text-sm leading-4 font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                          >
                            삭제
                          </button>
                        </>
                      )}
                      {report.status === 'submitted' && (
                        <span className="inline-flex items-center px-3 py-2 text-sm text-gray-500">
                          검토 대기중...
                        </span>
                      )}
                      {(report.status === 'confirmed' || report.status === 'archived') && (
                        <button
                          onClick={() => setSelectedReport(report)}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                          보기
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Edit Modal */}
      {isEditing && selectedReport && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setIsEditing(false)}></div>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full sm:p-6">
              <div className="mb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">보고서 수정</h3>
                {editForm.status === 'rejected' && editForm.rejectionReason && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
                    <div className="flex items-start">
                      <svg className="h-5 w-5 text-red-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <div className="ml-3">
                        <h4 className="text-sm font-medium text-red-800">반려 사유:</h4>
                        <p className="text-sm text-red-700 mt-1">{editForm.rejectionReason}</p>
                      </div>
                    </div>
                  </div>
                )}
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
              </div>
              <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                <button
                  type="button"
                  onClick={handleSave}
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

      {/* Preview Modal */}
      {showPreview && previewReport && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowPreview(false)}></div>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full sm:p-6">
              <div className="mb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">제출 전 미리보기</h3>
                <p className="mt-1 text-sm text-gray-500">아래 내용을 확인하고 제출하세요.</p>
              </div>
              <div className="border rounded-lg p-4 bg-gray-50 space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900">{previewReport.title}</h4>
                  <p className="text-sm text-gray-500 mt-1">{previewReport.weekNumber}주차</p>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-2">완료한 업무</h5>
                  <div className="text-sm text-gray-600 whitespace-pre-wrap bg-white p-3 rounded border">
                    {previewReport.completedTasks || '내용 없음'}
                  </div>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-2">계획 업무</h5>
                  <div className="text-sm text-gray-600 whitespace-pre-wrap bg-white p-3 rounded border">
                    {previewReport.plannedTasks || '내용 없음'}
                  </div>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-2">이슈 및 건의사항</h5>
                  <div className="text-sm text-gray-600 whitespace-pre-wrap bg-white p-3 rounded border">
                    {previewReport.issues || '내용 없음'}
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                <button
                  type="button"
                  onClick={confirmSubmit}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm"
                >
                  제출 확정
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                >
                  취소
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Modal (for completed reports) */}
      {selectedReport && !isEditing && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setSelectedReport(null)}></div>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full sm:p-6">
              <div className="mb-4 flex justify-between items-start">
                <div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900">{selectedReport.title}</h3>
                  <p className="mt-1 text-sm text-gray-500">{selectedReport.weekNumber}주차</p>
                </div>
                {getStatusBadge(selectedReport.status)}
              </div>
              <div className="space-y-4">
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-2">완료한 업무</h5>
                  <div className="text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-3 rounded border">
                    {selectedReport.completedTasks || '내용 없음'}
                  </div>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-2">계획 업무</h5>
                  <div className="text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-3 rounded border">
                    {selectedReport.plannedTasks || '내용 없음'}
                  </div>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-2">이슈 및 건의사항</h5>
                  <div className="text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-3 rounded border">
                    {selectedReport.issues || '내용 없음'}
                  </div>
                </div>
                {selectedReport.adminSummary && (
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">관리자 요약</h5>
                    <div className="text-sm text-gray-600 whitespace-pre-wrap bg-blue-50 p-3 rounded border border-blue-200">
                      {selectedReport.adminSummary}
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyReportsEnhanced;
