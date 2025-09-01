import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "./hooks/useAuth.tsx";
import { KakaoLogin } from "./components/kakao-login";
import { StudentDashboard } from "./components/dashboards/student-dashboard";
import { TeacherDashboard } from "./components/dashboards/teacher-dashboard";
import { CompanyDashboard } from "./components/dashboards/company-dashboard";
import { AdminDashboard } from "./components/dashboards/admin-dashboard";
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
import MonitoringPage from "@/pages/monitoring";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4 mx-auto animate-pulse">
          <span className="text-white font-bold text-xl">꿈</span>
        </div>
        <p className="text-gray-600">로딩 중...</p>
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

function Router() {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Switch>
      {/* 인증되지 않은 사용자는 홈페이지 또는 로그인 페이지로 */}
      {!isAuthenticated ? (
        <>
          <Route path="/" component={Home} />
          <Route path="/login" component={KakaoLogin} />
          <Route component={Home} />
        </>
      ) : (
        <>
          {/* 인증된 사용자는 대시보드로 */}
          <Route path="/" component={DashboardRouter} />
          <Route path="/dashboard" component={DashboardRouter} />
          
          {/* 각 서비스별 페이지 라우트들 */}
          <Route path="/jobs" component={JobsPage} />
          
          <Route path="/networking" component={NetworkingPage} />
          
          <Route path="/counseling" component={CounselingPage} />
          
          <Route path="/education" component={EducationPage} />
          <Route path="/career" component={CareerPage} />
          <Route path="/job-fair" component={JobFairPage} />
          <Route path="/certifications" component={CertificationsPage} />
          <Route path="/startup" component={StartupPage} />
          <Route path="/global" component={GlobalPage} />
          <Route path="/industry-visit" component={IndustryVisitPage} />
          <Route path="/ai-recommendations" component={AIRecommendationsPage} />
          <Route path="/success-stories" component={SuccessStoriesPage} />
          <Route path="/monitoring" component={MonitoringPage} />
          
          <Route path="/career">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold">경력 관리</h1>
              <p className="text-gray-600 mt-2">곧 구현 예정입니다.</p>
            </div>
          </Route>
          
          <Route path="/job-fair">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold">취업 박람회</h1>
              <p className="text-gray-600 mt-2">곧 구현 예정입니다.</p>
            </div>
          </Route>
          
          <Route path="/certifications">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold">기술 자격증</h1>
              <p className="text-gray-600 mt-2">곧 구현 예정입니다.</p>
            </div>
          </Route>
          
          <Route path="/startup">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold">창업 지원</h1>
              <p className="text-gray-600 mt-2">곧 구현 예정입니다.</p>
            </div>
          </Route>
          
          <Route path="/global">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold">해외 기업</h1>
              <p className="text-gray-600 mt-2">곧 구현 예정입니다.</p>
            </div>
          </Route>
          
          <Route path="/industry-visit">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold">산업체 견학</h1>
              <p className="text-gray-600 mt-2">곧 구현 예정입니다.</p>
            </div>
          </Route>
          
          <Route path="/ai-recommendations">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold">AI 맞춤 추천</h1>
              <p className="text-gray-600 mt-2">곧 구현 예정입니다.</p>
            </div>
          </Route>
          
          <Route path="/success-stories">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold">성공 스토리</h1>
              <p className="text-gray-600 mt-2">곧 구현 예정입니다.</p>
            </div>
          </Route>
          
          <Route path="/profile">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold">프로필 관리</h1>
              <p className="text-gray-600 mt-2">곧 구현 예정입니다.</p>
            </div>
          </Route>
          
          <Route path="/profile/complete">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold">프로필 완성</h1>
              <p className="text-gray-600 mt-2">곧 구현 예정입니다.</p>
            </div>
          </Route>
          
          <Route component={NotFound} />
        </>
      )}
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
