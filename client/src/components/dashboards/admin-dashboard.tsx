import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { 
  Users, 
  Building, 
  Briefcase, 
  TrendingUp, 
  User,
  Bell,
  Settings,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  Shield,
  Database,
  MessageCircle,
  Bot,
  Bookmark
} from 'lucide-react';
import { Link } from 'wouter';
import { AiNotificationPanel } from '@/components/ai-notification-panel';
import { NotificationCenter } from '@/components/notification-center';

export function AdminDashboard() {
  const { user, profile } = useAuth();

  const systemStats = {
    totalUsers: 1247,
    totalStudents: 834,
    totalGraduates: 356,
    totalTeachers: 28,
    totalCompanies: 89,
    activeJobs: 156,
    totalApplications: 524,
    systemUptime: '99.8%'
  };

  const recentActivities = [
    {
      id: 1,
      type: 'user_registered',
      message: '새로운 사용자 등록: 김○○',
      timestamp: '5분 전',
      status: 'info'
    },
    {
      id: 2,
      type: 'job_posted',
      message: 'A기업에서 새 채용공고 등록',
      timestamp: '15분 전',
      status: 'success'
    },
    {
      id: 3,
      type: 'system_alert',
      message: '데이터베이스 백업 완료',
      timestamp: '1시간 전',
      status: 'success'
    },
    {
      id: 4,
      type: 'error',
      message: 'API 응답시간 지연 감지',
      timestamp: '2시간 전',
      status: 'warning'
    }
  ];

  const pendingApprovals = [
    {
      id: 1,
      type: 'company_verification',
      title: 'B솔루션 기업 인증 요청',
      description: '신규 기업 계정 인증 승인 필요',
      requestDate: '2024-09-10'
    },
    {
      id: 2,
      type: 'content_moderation',
      title: '부적절한 게시글 신고',
      description: '커뮤니티 게시글 검토 필요',
      requestDate: '2024-09-11'
    },
    {
      id: 3,
      type: 'feature_request',
      title: '새 기능 요청',
      description: '교사용 보고서 기능 추가 요청',
      requestDate: '2024-09-09'
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user_registered': return <User className="w-4 h-4" />;
      case 'job_posted': return <Briefcase className="w-4 h-4" />;
      case 'system_alert': return <CheckCircle className="w-4 h-4" />;
      case 'error': return <AlertTriangle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getActivityColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'error': return 'text-red-600 bg-red-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="admin-dashboard">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900" data-testid="text-welcome-message">
                  관리자 대시보드
                </h1>
                <p className="text-sm text-gray-600">
                  시스템 관리자 · {user?.name}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <NotificationCenter />
              <Button variant="outline" size="sm">
                <Bell className="w-4 h-4 mr-2" />
                알림 {pendingApprovals.length}
              </Button>
              <Button asChild>
                <Link href="/settings">
                  <Settings className="w-4 h-4 mr-2" />
                  설정
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* System Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card data-testid="card-total-users">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">전체 사용자</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                학생 {systemStats.totalStudents} · 졸업생 {systemStats.totalGraduates} · 교사 {systemStats.totalTeachers}
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-companies">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">등록 기업</CardTitle>
              <Building className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.totalCompanies}</div>
              <p className="text-xs text-muted-foreground">활성 기업 계정</p>
            </CardContent>
          </Card>

          <Card data-testid="card-jobs">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">활성 채용공고</CardTitle>
              <Briefcase className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.activeJobs}</div>
              <p className="text-xs text-muted-foreground">
                총 지원 {systemStats.totalApplications}건
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-uptime">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">시스템 가동률</CardTitle>
              <Activity className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.systemUptime}</div>
              <p className="text-xs text-muted-foreground">지난 30일 평균</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - System Activities */}
          <div className="lg:col-span-2 space-y-6">
            {/* Recent Activities */}
            <Card data-testid="section-recent-activities">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>최근 시스템 활동</CardTitle>
                  <CardDescription>
                    실시간 시스템 로그와 사용자 활동
                  </CardDescription>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/logs">
                    전체 로그
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentActivities.map((activity) => (
                  <div 
                    key={activity.id} 
                    className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                    data-testid={`activity-${activity.id}`}
                  >
                    <div className={`p-2 rounded-lg ${getActivityColor(activity.status)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.timestamp}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Pending Approvals */}
            <Card data-testid="section-pending-approvals">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>승인 대기</CardTitle>
                  <CardDescription>
                    관리자 승인이 필요한 항목들
                  </CardDescription>
                </div>
                <Badge variant="destructive">{pendingApprovals.length}</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                {pendingApprovals.map((approval) => (
                  <div 
                    key={approval.id} 
                    className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    data-testid={`approval-${approval.id}`}
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">{approval.title}</h4>
                      <p className="text-sm text-gray-600 mb-2">{approval.description}</p>
                      <div className="flex items-center space-x-2">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">요청일: {approval.requestDate}</span>
                      </div>
                    </div>
                    <div className="ml-4 space-x-2">
                      <Button size="sm" variant="outline" data-testid={`button-reject-${approval.id}`}>
                        거부
                      </Button>
                      <Button size="sm" data-testid={`button-approve-${approval.id}`}>
                        승인
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Management Tools */}
          <div className="space-y-6">
            {/* Quick Management */}
            <Card data-testid="section-quick-management">
              <CardHeader>
                <CardTitle className="text-lg">관리 도구</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/admin/users">
                    <Users className="w-6 h-6 mb-2" />
                    <span className="text-xs">사용자 관리</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/admin/companies">
                    <Building className="w-6 h-6 mb-2" />
                    <span className="text-xs">기업 관리</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/admin/content">
                    <Shield className="w-6 h-6 mb-2" />
                    <span className="text-xs">콘텐츠 관리</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/admin/analytics">
                    <BarChart3 className="w-6 h-6 mb-2" />
                    <span className="text-xs">분석</span>
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* System Health */}
            <Card data-testid="section-system-health">
              <CardHeader>
                <CardTitle className="text-lg">시스템 상태</CardTitle>
                <CardDescription>
                  주요 서비스 모니터링
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">웹 서버</span>
                  </div>
                  <Badge variant="outline" className="text-green-700">정상</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">데이터베이스</span>
                  </div>
                  <Badge variant="outline" className="text-green-700">정상</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm">API 응답시간</span>
                  </div>
                  <Badge variant="outline" className="text-yellow-700">지연</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">백업 시스템</span>
                  </div>
                  <Badge variant="outline" className="text-green-700">정상</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card data-testid="section-quick-stats">
              <CardHeader>
                <CardTitle className="text-lg">오늘의 통계</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">새 사용자</span>
                  <Badge variant="secondary">+12</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">새 채용공고</span>
                  <Badge variant="secondary">+5</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">지원서 접수</span>
                  <Badge variant="secondary">+28</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">시스템 오류</span>
                  <Badge variant="outline">0</Badge>
                </div>
              </CardContent>
            </Card>

            {/* 꿈틀 서비스 관리 */}
            <Card data-testid="section-kkumteul-services">
              <CardHeader>
                <CardTitle className="text-lg">꿈틀 서비스 관리</CardTitle>
                <CardDescription>
                  13개 통합 서비스 관리 및 모니터링
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-2">
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/jobs">
                      <Briefcase className="w-4 h-4 mr-3" />
                      채용정보 시스템
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/networking">
                      <Users className="w-4 h-4 mr-3" />
                      동문 네트워킹
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/counseling">
                      <Activity className="w-4 h-4 mr-3" />
                      진로상담 시스템
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/monitoring">
                      <BarChart3 className="w-4 h-4 mr-3" />
                      통합 모니터링
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Database Status */}
            <Card className="border-green-200 bg-green-50" data-testid="section-database-status">
              <CardHeader>
                <CardTitle className="text-lg text-green-800">
                  <Database className="w-5 h-5 inline mr-2" />
                  데이터베이스 상태
                </CardTitle>
              </CardHeader>
              <CardContent className="text-green-700">
                <div className="space-y-2 text-sm">
                  <div>• 연결 상태: 정상</div>
                  <div>• 디스크 사용률: 67%</div>
                  <div>• 최근 백업: 1시간 전</div>
                  <div>• 활성 연결: 12개</div>
                </div>
                <Button 
                  asChild 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-4" 
                  data-testid="button-database-management"
                >
                  <Link href="/admin/database">
                    데이터베이스 관리
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* AI Notification Panel */}
        <div className="mt-8">
          <AiNotificationPanel />
        </div>
      </div>
    </div>
  );
}