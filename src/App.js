import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import dataService from './dataService';
import AIAssistant from './AIAssistant';
import MyReports from './MyReports';
import TeamManagement from './TeamManagement';
import OrganizationManagement from './OrganizationManagement';
import TemplateManagement from './TemplateManagement';
import AdminDashboard from './AdminDashboard';
import TeamReports from './TeamReports';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [apiKey, setApiKey] = useState(localStorage.getItem('openai_api_key') || '');

  useEffect(() => {
    const user = dataService.getCurrentUser();
    setCurrentUser(user);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    const user = dataService.login(loginForm.email, loginForm.password);
    if (user) {
      setCurrentUser(user);
      setLoginForm({ email: '', password: '' });
    } else {
      alert('濡쒓렇???ㅽ뙣: ?대찓???먮뒗 鍮꾨?踰덊샇瑜??뺤씤?댁＜?몄슂.');
    }
  };

  const handleLogout = () => {
    dataService.logout();
    setCurrentUser(null);
  };

  const handleSaveApiKey = () => {
    localStorage.setItem('openai_api_key', apiKey);
    alert('API ?ㅺ? ??λ릺?덉뒿?덈떎.');
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Weekly Pulse</h1>
            <p className="text-gray-600">二쇨컙 ?낅Т 蹂닿퀬 ?쒖뒪??/p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">?대찓??/label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="your@email.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">鍮꾨?踰덊샇</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="?™™™™™™™?
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-200 font-medium"
            >
              濡쒓렇??
            </button>
          </form>
          <div className="mt-6 text-sm text-gray-600">
            <p className="font-medium mb-2">?뚯뒪??怨꾩젙:</p>
            <ul className="space-y-1 text-xs">
              <li>??愿由ъ옄: admin@test.com / admin123</li>
              <li>????? leader@test.com / leader123</li>
              <li>????? user@test.com / user123</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  const isAdmin = currentUser.role === 'admin';
  const isTeamLeader = currentUser.role === 'team_leader';

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex">
                <div className="flex-shrink-0 flex items-center">
                  <h1 className="text-xl font-bold text-blue-600">Weekly Pulse</h1>
                </div>
                <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                  <Link
                    to="/"
                    className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 border-b-2 border-transparent hover:border-gray-300"
                  >
                    AI ?댁떆?ㅽ꽩??
                  </Link>
                  <Link
                    to="/my-reports"
                    className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 border-b-2 border-transparent hover:border-gray-300"
                  >
                    ??蹂닿퀬??
                  </Link>
                  {isTeamLeader && (
                    <Link
                      to="/team-reports"
                      className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 border-b-2 border-transparent hover:border-gray-300"
                    >
                      ? 蹂닿퀬??
                    </Link>
                  )}
                  {isTeamLeader && (
                    <Link
                      to="/team-management"
                      className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 border-b-2 border-transparent hover:border-gray-300"
                    >
                      ? 愿由?
                    </Link>
                  )}
                  {isAdmin && (
                    <>
                      <Link
                        to="/admin-dashboard"
                        className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 border-b-2 border-transparent hover:border-gray-300"
                      >
                        愿由ъ옄 ??쒕낫??
                      </Link>
                      <Link
                        to="/organizations"
                        className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 border-b-2 border-transparent hover:border-gray-300"
                      >
                        議곗쭅 愿由?
                      </Link>
                      <Link
                        to="/templates"
                        className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 border-b-2 border-transparent hover:border-gray-300"
                      >
                        ?쒗뵆由?愿由?
                      </Link>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center text-sm text-gray-700">
                  <span className="font-medium">{currentUser.name}</span>
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                    {currentUser.role === 'admin' ? '愿由ъ옄' : currentUser.role === 'team_leader' ? '??? : '???}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  濡쒓렇?꾩썐
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main>
          <Routes>
            <Route path="/" element={<AIAssistant />} />
            <Route path="/my-reports" element={<MyReports />} />
            {isTeamLeader && <Route path="/team-reports" element={<TeamReports />} />}
            {isTeamLeader && <Route path="/team-management" element={<TeamManagement />} />}
            {isAdmin && <Route path="/admin-dashboard" element={<AdminDashboard />} />}
            {isAdmin && <Route path="/organizations" element={<OrganizationManagement />} />}
            {isAdmin && <Route path="/templates" element={<TemplateManagement />} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* API Key Settings Modal */}
        <div className="fixed bottom-4 right-4">
          <button
            onClick={() => {
              const newKey = prompt('OpenAI API ?ㅻ? ?낅젰?섏꽭??', apiKey);
              if (newKey !== null) {
                setApiKey(newKey);
                localStorage.setItem('openai_api_key', newKey);
                alert('API ?ㅺ? ??λ릺?덉뒿?덈떎.');
              }
            }}
            className="bg-gray-800 text-white p-3 rounded-full shadow-lg hover:bg-gray-700 transition duration-200"
            title="API ???ㅼ젙"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>
    </Router>
  );
}

export default App;
