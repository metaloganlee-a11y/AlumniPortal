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
import PageLayout from "@/components/layout/page-layout";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import JobsPage from "@/pages/jobs";
import NetworkingPage from "@/pages/networking";
import CounselingPage from "@/pages/counseling";
import EducationPage from "@/pages/education";
import CareerPage from "@/pages/career";
import JobFairPage from "@/pages/job-fair";
import CertificationsPage from "@/pages/certifications";
import CertificatesPage from "@/pages/certificates";
import VerifyCertificatePage from "@/pages/verify-certificate";
import StartupPage from "@/pages/startup";
import GlobalPage from "@/pages/global";
import IndustryVisitPage from "@/pages/industry-visit";
import SuccessStoriesPage from "@/pages/success-stories";
import SuccessStoryDetail from "@/pages/success-story-detail";
import MonitoringPage from "@/pages/monitoring";
import GraduateRegistrationPage from "@/pages/graduate-registration";
import CompanyRegistrationPage from "@/pages/company-registration";
import StudentRegistrationPage from "@/pages/student-registration";
import TeacherRegistrationPage from "@/pages/teacher-registration";
import AdminRegistrationPage from "@/pages/admin-registration";
import TestLogin from "@/pages/test-login";
import MyApplicationsPage from "@/pages/my-applications";
import NotificationTemplates from "@/pages/admin/notification-templates";
import AdminCertificatesPage from "@/pages/admin/certificates";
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
import ResumeManagement from "@/pages/resume-management";
import TeacherResumeReview from "@/pages/teacher-resume-review";
import AIResumeReview from "@/pages/ai-resume-review";
import ResumeServiceHub from "@/pages/resume-service-hub";
import AIRecommendations from "@/pages/ai-recommendations";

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

  // 로그인되지 않은 사용자는 홈페이지 표시 (PageLayout으로 네비게이션 포함)
  return <PageLayout><Home /></PageLayout>;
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
      <Route path="/landing">{() => <PageLayout><Home /></PageLayout>}</Route>
      
      {/* 로그인 관련 페이지 */}
      <Route path="/login" component={KakaoLogin} />
      <Route path="/test-login" component={TestLogin} />
      <Route path="/dashboard" component={DashboardRouter} />
      
      {/* 사용자 타입별 대시보드 직접 접근 */}
      <Route path="/dashboard/student">
        {() => <LoginRequired><StudentDashboard /></LoginRequired>}
      </Route>
      <Route path="/dashboard/graduate">
        {() => <LoginRequired><GraduateDashboard /></LoginRequired>}
      </Route>
      <Route path="/dashboard/teacher">
        {() => <LoginRequired requiredUserTypes={['teacher']}><TeacherDashboard /></LoginRequired>}
      </Route>
      <Route path="/dashboard/company">
        {() => <LoginRequired requiredUserTypes={['company']}><CompanyDashboard /></LoginRequired>}
      </Route>
      <Route path="/dashboard/admin">
        {() => <LoginRequired requiredUserTypes={['admin']}><AdminDashboard /></LoginRequired>}
      </Route>
      
      {/* 관리자 전용 페이지 */}
      <Route path="/admin">
        {() => <LoginRequired requiredUserTypes={['admin']}><AdminDashboard /></LoginRequired>}
      </Route>
      
      {/* 모든 서비스 페이지 - 로그인 없이 접근 가능 */}
      <Route path="/jobs">{() => <PageLayout><JobsPage /></PageLayout>}</Route>
      <Route path="/networking">{() => <PageLayout><NetworkingPage /></PageLayout>}</Route>
      <Route path="/job-fair">{() => <PageLayout><JobFairPage /></PageLayout>}</Route>
      <Route path="/education">{() => <PageLayout><EducationPage /></PageLayout>}</Route>
      <Route path="/certifications">{() => <PageLayout><CertificationsPage /></PageLayout>}</Route>
      <Route path="/certificates">{() => <PageLayout><CertificatesPage /></PageLayout>}</Route>
      <Route path="/verify-certificate">{() => <PageLayout><VerifyCertificatePage /></PageLayout>}</Route>
      <Route path="/startup">{() => <PageLayout><StartupPage /></PageLayout>}</Route>
      <Route path="/global">{() => <PageLayout><GlobalPage /></PageLayout>}</Route>
      <Route path="/industry-visit">{() => <PageLayout><IndustryVisitPage /></PageLayout>}</Route>
      <Route path="/success-stories">{() => <PageLayout><SuccessStoriesPage /></PageLayout>}</Route>
      <Route path="/success-stories/:id">{() => <PageLayout><SuccessStoryDetail /></PageLayout>}</Route>
      
      {/* 로그인 필요 페이지들 */}
      <Route path="/my-applications">
        {() => <PageLayout><LoginRequired><MyApplicationsPage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/counseling">
        {() => <PageLayout><LoginRequired><CounselingPage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/career">
        {() => <PageLayout><LoginRequired><CareerPage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/monitoring">
        {() => <PageLayout><LoginRequired requiredUserTypes={['admin', 'teacher']}><MonitoringPage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/applications">
        {() => <PageLayout><LoginRequired><ApplicationsPage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/jobs/bookmarks">
        {() => <PageLayout><LoginRequired><JobBookmarksPage /></LoginRequired></PageLayout>}
      </Route>
      
      {/* 기업 전용 페이지들 */}
      <Route path="/talent-pool">
        {() => <PageLayout><LoginRequired requiredUserTypes={['company']}><TalentPoolPage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/analytics">
        {() => <PageLayout><LoginRequired requiredUserTypes={['company']}><AnalyticsPage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/jobs/create">
        {() => <PageLayout><LoginRequired requiredUserTypes={['company']}><JobCreatePage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/company/edit">
        {() => <PageLayout><LoginRequired requiredUserTypes={['company']}><CompanyEditPage /></LoginRequired></PageLayout>}
      </Route>
      
      {/* 교사/관리자 전용 페이지들 */}
      <Route path="/students">
        {() => <PageLayout><LoginRequired requiredUserTypes={['teacher', 'admin']}><StudentsPage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/reports">
        {() => <PageLayout><LoginRequired requiredUserTypes={['teacher', 'admin']}><ReportsPage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/stats">
        {() => <PageLayout><LoginRequired requiredUserTypes={['teacher', 'admin']}><StatsPage /></LoginRequired></PageLayout>}
      </Route>
      
      {/* 관리자 전용 페이지 */}
      <Route path="/admin/notification-templates">
        {() => <PageLayout><LoginRequired requiredUserTypes={['admin']}><NotificationTemplates /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/admin/certificates">
        {() => <PageLayout><LoginRequired requiredUserTypes={['admin']}><AdminCertificatesPage /></LoginRequired></PageLayout>}
      </Route>
      
      {/* 등록 페이지 - 로그인 없이 접근 가능 */}
      <Route path="/graduate-registration">{() => <PageLayout><GraduateRegistrationPage /></PageLayout>}</Route>
      <Route path="/company-registration">{() => <PageLayout><CompanyRegistrationPage /></PageLayout>}</Route>
      <Route path="/student-registration">{() => <PageLayout><StudentRegistrationPage /></PageLayout>}</Route>
      <Route path="/teacher-registration">{() => <PageLayout><TeacherRegistrationPage /></PageLayout>}</Route>
      <Route path="/admin-registration">{() => <PageLayout><AdminRegistrationPage /></PageLayout>}</Route>
      
      {/* 프로필 관련 페이지 */}
      <Route path="/profile">
        {() => <PageLayout><LoginRequired><UserProfilePage /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/profile/:userId">{() => <PageLayout><UserProfilePage /></PageLayout>}</Route>
      <Route path="/profile/complete">
        {() => {
          const ProfileComplete = require('@/pages/profile/complete').default;
          return <PageLayout><LoginRequired><ProfileComplete /></LoginRequired></PageLayout>;
        }}
      </Route>
      <Route path="/network">
        {() => <PageLayout><LoginRequired><UserConnectionSystem /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/connections">
        {() => <PageLayout><LoginRequired><UserConnectionSystem /></LoginRequired></PageLayout>}
      </Route>
      
      {/* 이력서 첨삭 서비스 페이지들 */}
      <Route path="/resume-service-hub">
        {() => <PageLayout><ResumeServiceHub /></PageLayout>}
      </Route>
      <Route path="/resume-management">
        {() => <PageLayout><LoginRequired requiredUserTypes={['student', 'graduate']}><ResumeManagement /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/teacher-resume-review">
        {() => <PageLayout><LoginRequired requiredUserTypes={['teacher']}><TeacherResumeReview /></LoginRequired></PageLayout>}
      </Route>
      <Route path="/ai-resume-review">
        {() => <PageLayout><LoginRequired><AIResumeReview /></LoginRequired></PageLayout>}
      </Route>
      
      {/* AI 추천 서비스 */}
      <Route path="/ai-recommendations">
        {() => <PageLayout><LoginRequired><AIRecommendations /></LoginRequired></PageLayout>}
      </Route>
      
      <Route>{() => <PageLayout><NotFound /></PageLayout>}</Route>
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
