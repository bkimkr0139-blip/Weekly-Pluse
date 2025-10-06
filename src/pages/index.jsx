import Layout from "./Layout.jsx";
import MyReports from "./MyReports";
import AdminDashboard from "./AdminDashboard";
import TemplateManagement from "./TemplateManagement";
import AIAssistant from "./AIAssistant";
import TeamManagement from "./TeamManagement";
import OrganizationManagement from "./OrganizationManagement";
import PromptManagement from "./PromptManagement";
import AIPromptManagement from "./AIPromptManagement";
import Registration from "./Registration";
import UserApproval from "./UserApproval";
import Login from "./Login";

import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import dataService from '../services/dataService';

const PAGES = {
    MyReports: MyReports,
    AdminDashboard: AdminDashboard,
    TemplateManagement: TemplateManagement,
    AIAssistant: AIAssistant,
    TeamManagement: TeamManagement,
    OrganizationManagement: OrganizationManagement,
    PromptManagement: PromptManagement,
    AIPromptManagement: AIPromptManagement,
    Registration: Registration,
    UserApproval: UserApproval,
    Login: Login,
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Protected Route Component
function ProtectedRoute({ children }) {
    // localStorage에서 직접 사용자 정보 읽기
    const currentUserStr = localStorage.getItem('current_user');
    const currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;
    
    console.log('ProtectedRoute - Current user:', currentUser);
    
    if (!currentUser) {
        console.log('ProtectedRoute - No user, redirecting to /login');
        return <Navigate to="/login" replace />;
    }
    
    console.log('ProtectedRoute - User authenticated, rendering children');
    return children;
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Routes>
            {/* 공개 페이지 (Layout 없음, 인증 불필요) */}
            <Route path="/login" element={<Login />} />
            <Route path="/registration" element={<Registration />} />
            
            {/* 보호된 페이지 (Layout 있음, 인증 필요) */}
            <Route path="*" element={
                <ProtectedRoute>
                    <Layout currentPageName={currentPage}>
                        <Routes>
                            <Route path="/" element={<Navigate to="/AIAssistant" replace />} />
                            <Route path="/MyReports" element={<MyReports />} />
                            <Route path="/AdminDashboard" element={<AdminDashboard />} />
                            <Route path="/TemplateManagement" element={<TemplateManagement />} />
                            <Route path="/AIAssistant" element={<AIAssistant />} />
                            <Route path="/TeamManagement" element={<TeamManagement />} />
                            <Route path="/OrganizationManagement" element={<OrganizationManagement />} />
                            <Route path="/PromptManagement" element={<PromptManagement />} />
                            <Route path="/AIPromptManagement" element={<AIPromptManagement />} />
                            <Route path="/UserApproval" element={<UserApproval />} />
                        </Routes>
                    </Layout>
                </ProtectedRoute>
            } />
        </Routes>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}
