import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { FileText, LayoutDashboard, MessageSquare, FileStack, Users, Building2, Menu, Settings, BrainCircuit, UserCheck, LogOut } from "lucide-react";
import dataService from "../services/dataService";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { User } from "@/api/entities";
import { Report, SummaryReport } from "@/api/entities";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = React.useState(null);
  const [pendingReportsCount, setPendingReportsCount] = React.useState(0);
  const [pendingSummariesCount, setPendingSummariesCount] = React.useState(0);
  const [pendingUsersCount, setPendingUsersCount] = React.useState(0);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  React.useEffect(() => {
    loadUser();
    loadPendingCounts();
    
    // PC에서는 사이드바 열림, 모바일에서는 닫힘
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  React.useEffect(() => {
    if (location.pathname === "/" || location.pathname === "" || location.pathname === "/undefined") {
      const defaultPage = user?.role === 'admin' ? '/AdminDashboard' : '/AIAssistant';
      navigate(defaultPage, { replace: true });
    }
  }, [location.pathname, navigate, user]);

  const loadUser = async () => {
    try {
      const currentUser = await User.getCurrentUser();
      if (!currentUser) {
        navigate('/login', { replace: true });
        return;
      }
      setUser(currentUser);
    } catch (error) {
      navigate('/login', { replace: true });
    }
  };

  const loadPendingCounts = async () => {
    try {
      const currentUser = await User.getCurrentUser();
      if (!currentUser) return;
      
      const myReports = await Report.filter({ 
        created_by: currentUser.email, 
        status: "submitted" 
      });
      setPendingReportsCount(myReports.length);

      if (currentUser.role === "admin" || currentUser.role === "manager") {
        const pendingSummaries = await SummaryReport.filter({ status: "pending" });
        setPendingSummariesCount(pendingSummaries.length);
        
        if (currentUser.role === "admin") {
          const pendingUsersCount = dataService.getPendingUsersCount();
          setPendingUsersCount(pendingUsersCount);
        }
      }
    } catch (error) {
      // 카운트 로드 실패
    }
  };

  const handleBadgeClick = (url, e) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(url);
    setTimeout(() => loadPendingCounts(), 1000);
  };

  const handleLogout = () => {
    if (window.confirm('로그아웃 하시겠습니까?')) {
      localStorage.removeItem('wp_current_user');
      navigate('/login', { replace: true });
    }
  };

  // 역할 기반 메뉴 구성
  const getNavigationItems = () => {
    const baseItems = [
      {
        title: "AI 도우미",
        url: createPageUrl("AIAssistant"),
        icon: MessageSquare,
      },
      {
        title: "내 보고서",
        url: createPageUrl("MyReports"),
        icon: FileText,
        badge: pendingReportsCount,
      },
    ];

    const managerItems = [
      {
        title: "보고 관리",
        url: createPageUrl("AdminDashboard"),
        icon: LayoutDashboard,
        badge: pendingSummariesCount,
      },
    ];

    const adminItems = [
      {
        title: "조직도 관리",
        url: createPageUrl("OrganizationManagement"),
        icon: Building2,
      },
      {
        title: "팀원 관리",
        url: createPageUrl("TeamManagement"),
        icon: Users,
      },
      {
        title: "템플릿 관리",
        url: createPageUrl("TemplateManagement"),
        icon: FileStack,
      },
      {
        title: "프롬프트 관리",
        url: createPageUrl("PromptManagement"),
        icon: Settings,
      },
      {
        title: "AI 프롬프트 관리",
        url: createPageUrl("AIPromptManagement"),
        icon: BrainCircuit,
      },
      {
        title: "사용자 승인",
        url: createPageUrl("UserApproval"),
        icon: UserCheck,
        badge: pendingUsersCount,
      },
    ];

    if (user?.role === 'admin') {
      return [...baseItems, ...managerItems, ...adminItems];
    } else if (user?.role === 'manager') {
      return [...baseItems, ...managerItems];
    } else {
      return baseItems;
    }
  };

  const navigationItems = getNavigationItems();

  const getRoleLabel = (role) => {
    switch(role) {
      case 'admin': return '관리자';
      case 'manager': return '매니저';
      default: return '팀원';
    }
  };

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <style>{`
        :root {
          --primary: 222 47% 11%;
          --primary-foreground: 0 0% 100%;
          --accent: 217 91% 60%;
          --muted: 220 13% 96%;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out;
        }

        @media (max-width: 768px) {
          [data-sidebar="sidebar"] {
            position: fixed;
            z-index: 50;
            transition: transform 0.3s ease-in-out;
          }
          
          [data-state="open"] ~ [data-sidebar-overlay] {
            position: fixed;
            inset: 0;
            z-index: 40;
            background-color: rgba(0, 0, 0, 0.5);
          }
        }
      `}</style>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <Sidebar className="border-r border-slate-200/60 bg-white/80 backdrop-blur-xl">
          <SidebarHeader className="border-b border-slate-200/60 p-4 sm:p-6">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-9 h-9 sm:w-11 sm:h-11 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-base sm:text-lg tracking-tight">주간 업무 보고</h2>
                <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Weekly Report</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3 sm:p-4">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1 sm:space-y-2">
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`transition-all duration-300 rounded-lg sm:rounded-xl ${
                          location.pathname === item.url 
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30 scale-[1.02]' 
                            : 'text-slate-700 hover:bg-slate-100/80 hover:scale-[1.01]'
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3.5 relative">
                          <item.icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                          <span className="font-semibold text-sm sm:text-base">{item.title}</span>
                          {item.badge > 0 && (
                            <Badge 
                              className="ml-auto bg-red-500 text-white hover:bg-red-600 cursor-pointer px-2 py-0.5 text-xs"
                              onClick={(e) => handleBadgeClick(item.url, e)}
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-slate-200/60 p-3 sm:p-5">
            <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl bg-gradient-to-br from-slate-50 to-slate-100/50 mb-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                <span className="text-white font-bold text-xs sm:text-sm">
                  {user?.full_name?.[0] || user?.name?.[0] || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 text-xs sm:text-sm truncate">{user?.full_name || user?.name || '사용자'}</p>
                <p className="text-[10px] sm:text-xs text-slate-500 font-medium truncate">{getRoleLabel(user?.role)}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-all duration-200 text-sm font-semibold border border-red-200"
            >
              <LogOut size={16} />
              로그아웃
            </button>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col min-w-0">
          <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 px-4 py-3 sm:px-6 sm:py-4 md:hidden sticky top-0 z-30 shadow-sm">
            <div className="flex items-center gap-3 sm:gap-4">
              <SidebarTrigger className="hover:bg-blue-50 p-2.5 rounded-xl transition-all duration-200 flex-shrink-0 border-2 border-blue-500 bg-blue-500 text-white hover:bg-blue-600 hover:border-blue-600 shadow-lg">
                <Menu className="w-6 h-6" />
              </SidebarTrigger>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">주간 업무 보고</h1>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
