import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "./hooks/useAuth.tsx";
import { KakaoLogin } from "./components/kakao-login";
import { StudentDashboard } from "./components/dashboards/student-dashboard";
import { GraduateDashboard } from "./components/dashboards/graduate-dashboard";
import { TeacherDashboard } from "./components/dashboards/teacher-dashboard";
import { CompanyDashboard } from "./components/dashboards/company-dashboard";
import { AdminDashboard } from "./components/dashboards/admin-dashboard";
import { UserProfilePage } from "@/components/profile/user-profile-page";
import { UserConnectionSystem } from "@/components/network/user-connection-system";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import JobsPage from "@/pages/jobs";
import NetworkingPage from "@/pages/networking";
import CounselingPage from "@/pages/counseling";
import EducationPage from "@/pages/education";
import CareerPage from "@/pages/career";
import JobFairPage from "@/pages/job-fair";
import CertificationsPage from "@/pages/certifications";
import StartupPage from "@/pages/startup";
import GlobalPage from "@/pages/global";
import IndustryVisitPage from "@/pages/industry-visit";
import AIRecommendationsPage from "@/pages/ai-recommendations";
import SuccessStoriesPage from "@/pages/success-stories";
import SuccessStoryDetail from "@/pages/success-story-detail";
import MonitoringPage from "@/pages/monitoring";
import GraduateRegistrationPage from "@/pages/graduate-registration";
import CompanyRegistrationPage from "@/pages/company-registration";
import TestLogin from "@/pages/test-login";
import MyApplicationsPage from "@/pages/my-applications";
import NotificationTemplates from "@/pages/admin/notification-templates";
import TalentPoolPage from "@/pages/talent-pool";
import AnalyticsPage from "@/pages/analytics";
import StudentsPage from "@/pages/students";
import ReportsPage from "@/pages/reports";
import StatsPage from "@/pages/stats";
import ApplicationsPage from "@/pages/applications";
import JobCreatePage from "@/pages/jobs/create";
import JobBookmarksPage from "@/pages/jobs/bookmarks";
import CompanyEditPage from "@/pages/company/edit";
import LoginRequired from "@/components/auth/login-required";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center mb-4 mx-auto animate-pulse shadow-lg">
          <div className="text-white font-bold text-sm">🌉</div>
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">드림브릿지</h2>
        <p className="text-gray-600">로딩 중...</p>
        <p className="text-sm text-gray-500 mt-2">꿈을 연결하는 다리</p>
      </div>
    </div>
  );
}

function DashboardRouter() {
  const { user } = useAuth();

  if (!user) return <KakaoLogin />;

  // 사용자 타입별 대시보드 라우팅
  switch (user.userType) {
    case 'student':
    case 'graduate':
      return <StudentDashboard />;
    case 'teacher':
      return <TeacherDashboard />;
    case 'company':
      return <CompanyDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <StudentDashboard />;
  }
}

function HomeOrDashboard() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  // 로그인된 사용자는 대시보드로 리다이렉트
  if (user) {
    return <DashboardRouter />;
  }

  // 로그인되지 않은 사용자는 홈페이지 표시
  return <Home />;
}

function Router() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Switch>
      {/* 메인 페이지 - 로그인 상태에 따라 홈 또는 대시보드 */}
      <Route path="/" component={HomeOrDashboard} />
      
      {/* 랜딩 페이지 - 항상 비로그인 상태의 메인 페이지 */}
      <Route path="/landing" component={Home} />
      
      {/* 로그인 관련 페이지 */}
      <Route path="/login" component={KakaoLogin} />
      <Route path="/test-login" component={TestLogin} />
      <Route path="/dashboard" component={DashboardRouter} />
      
      {/* 사용자 타입별 대시보드 직접 접근 */}
      <Route path="/dashboard/student">
        {() => {
          const { user } = useAuth();
          if (!user) return <KakaoLogin />;
          return <StudentDashboard />;
        }}
      </Route>
      <Route path="/dashboard/graduate">
        {() => {
          const { user } = useAuth();
          if (!user) return <KakaoLogin />;
          return <GraduateDashboard />;
        }}
      </Route>
      <Route path="/dashboard/teacher">
        {() => {
          const { user } = useAuth();
          if (!user) return <KakaoLogin />;
          return <TeacherDashboard />;
        }}
      </Route>
      <Route path="/dashboard/company">
        {() => {
          const { user } = useAuth();
          if (!user) return <KakaoLogin />;
          return <CompanyDashboard />;
        }}
      </Route>
      <Route path="/dashboard/admin">
        {() => {
          const { user } = useAuth();
          if (!user) return <KakaoLogin />;
          return <AdminDashboard />;
        }}
      </Route>
      
      {/* 관리자 전용 페이지 */}
      <Route path="/admin">
        {() => {
          const { user } = useAuth();
          if (!user) return <KakaoLogin />;
          if (user.userType !== 'admin') return <div className="p-8 text-center"><h1 className="text-2xl font-bold text-red-600">접근 권한이 없습니다</h1><p className="text-gray-600 mt-2">관리자만 접근 가능합니다.</p></div>;
          return <AdminDashboard />;
        }}
      </Route>
      
      {/* 모든 서비스 페이지 - 로그인 없이 접근 가능 */}
      <Route path="/jobs" component={JobsPage} />
      <Route path="/networking" component={NetworkingPage} />
      <Route path="/job-fair" component={JobFairPage} />
      <Route path="/education" component={EducationPage} />
      <Route path="/certifications" component={CertificationsPage} />
      <Route path="/startup" component={StartupPage} />
      <Route path="/global" component={GlobalPage} />
      <Route path="/industry-visit" component={IndustryVisitPage} />
      <Route path="/success-stories" component={SuccessStoriesPage} />
      <Route path="/success-stories/:id" component={SuccessStoryDetail} />
      
      {/* 로그인 필요 페이지들 */}
      <Route path="/my-applications">
        {() => <LoginRequired><MyApplicationsPage /></LoginRequired>}
      </Route>
      <Route path="/counseling">
        {() => <LoginRequired><CounselingPage /></LoginRequired>}
      </Route>
      <Route path="/career">
        {() => <LoginRequired><CareerPage /></LoginRequired>}
      </Route>
      <Route path="/ai-recommendations">
        {() => <LoginRequired><AIRecommendationsPage /></LoginRequired>}
      </Route>
      <Route path="/monitoring">
        {() => <LoginRequired requiredUserTypes={['admin', 'teacher']}><MonitoringPage /></LoginRequired>}
      </Route>
      <Route path="/applications">
        {() => <LoginRequired><ApplicationsPage /></LoginRequired>}
      </Route>
      <Route path="/jobs/bookmarks">
        {() => <LoginRequired><JobBookmarksPage /></LoginRequired>}
      </Route>
      
      {/* 기업 전용 페이지들 */}
      <Route path="/talent-pool">
        {() => <LoginRequired requiredUserTypes={['company']}><TalentPoolPage /></LoginRequired>}
      </Route>
      <Route path="/analytics">
        {() => <LoginRequired requiredUserTypes={['company']}><AnalyticsPage /></LoginRequired>}
      </Route>
      <Route path="/jobs/create">
        {() => <LoginRequired requiredUserTypes={['company']}><JobCreatePage /></LoginRequired>}
      </Route>
      <Route path="/company/edit">
        {() => <LoginRequired requiredUserTypes={['company']}><CompanyEditPage /></LoginRequired>}
      </Route>
      
      {/* 교사/관리자 전용 페이지들 */}
      <Route path="/students">
        {() => <LoginRequired requiredUserTypes={['teacher', 'admin']}><StudentsPage /></LoginRequired>}
      </Route>
      <Route path="/reports">
        {() => <LoginRequired requiredUserTypes={['teacher', 'admin']}><ReportsPage /></LoginRequired>}
      </Route>
      <Route path="/stats">
        {() => <LoginRequired requiredUserTypes={['teacher', 'admin']}><StatsPage /></LoginRequired>}
      </Route>
      
      {/* 관리자 전용 페이지 */}
      <Route path="/admin/notification-templates">
        {() => {
          const { user } = useAuth();
          if (!user) return <KakaoLogin />;
          if (user.userType !== 'admin') return <div className="p-8 text-center"><h1 className="text-2xl font-bold text-red-600">접근 권한이 없습니다</h1><p className="text-gray-600 mt-2">관리자만 접근 가능합니다.</p></div>;
          return <NotificationTemplates />;
        }}
      </Route>
      
      {/* 등록 페이지 - 로그인 없이 접근 가능 */}
      <Route path="/graduate-registration" component={GraduateRegistrationPage} />
      <Route path="/company-registration" component={CompanyRegistrationPage} />
      
      {/* 프로필 관련 페이지 */}
      <Route path="/profile">
        {() => <LoginRequired><UserProfilePage /></LoginRequired>}
      </Route>
      <Route path="/profile/:userId" component={UserProfilePage} />
      <Route path="/profile/complete">
        {() => {
          const ProfileComplete = require('@/pages/profile/complete').default;
          return <LoginRequired><ProfileComplete /></LoginRequired>;
        }}
      </Route>
      <Route path="/network">
        {() => <LoginRequired><UserConnectionSystem /></LoginRequired>}
      </Route>
      <Route path="/connections">
        {() => <LoginRequired><UserConnectionSystem /></LoginRequired>}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
