import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  MessageSquare, 
  Calendar, 
  FileText, 
  TrendingUp,
  User,
  Plus,
  Bell,
  BookOpen,
  CheckCircle,
  Briefcase,
  LogOut,
  Settings
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

export function TeacherDashboard() {
  const { user, profile, logout } = useAuth();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: '로그아웃',
        description: '성공적으로 로그아웃되었습니다.',
      });
    } catch (error) {
      toast({
        title: '오류',
        description: '로그아웃 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    }
  };

  const teacherStats = {
    totalStudents: 45,
    counselingRequests: 8,
    upcomingAppointments: 3,
    pendingReports: 5
  };

  const recentCounselingRequests = [
    {
      id: 1,
      studentName: '김○○',
      subject: '취업 준비 상담',
      category: 'career',
      status: 'requested',
      requestedDate: '2024-09-10'
    },
    {
      id: 2,
      studentName: '이○○',
      subject: '진로 변경 상담',
      category: 'academic',
      status: 'scheduled',
      scheduledDate: '2024-09-12 14:00'
    },
    {
      id: 3,
      studentName: '박○○',
      subject: '자격증 취득 관련',
      category: 'certification',
      status: 'requested',
      requestedDate: '2024-09-11'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'requested': return 'bg-yellow-100 text-yellow-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'requested': return '요청됨';
      case 'scheduled': return '예약됨';
      case 'completed': return '완료';
      case 'cancelled': return '취소됨';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="teacher-dashboard">
      <Navigation />
      
      {/* Dashboard Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900" data-testid="text-welcome-message">
                  교사 대시보드
                </h1>
                <p className="text-sm text-gray-600">
                  전주공업고등학교 교육 관리
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-3 mr-4">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  {user?.profileImage ? (
                    <img 
                      src={user.profileImage} 
                      alt="Profile" 
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4 text-green-600" />
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user?.name} 선생님</p>
                  <p className="text-xs text-green-600 font-medium">교사</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Bell className="w-4 h-4 mr-2" />
                알림 {teacherStats.counselingRequests}
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/profile">
                  <User className="w-4 h-4 mr-2" />
                  프로필
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card data-testid="card-students">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">담당 학생</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teacherStats.totalStudents}</div>
              <p className="text-xs text-muted-foreground">총 담당 학생 수</p>
            </CardContent>
          </Card>

          <Card data-testid="card-counseling">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">상담 요청</CardTitle>
              <MessageSquare className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teacherStats.counselingRequests}</div>
              <p className="text-xs text-muted-foreground">대기 중인 요청</p>
            </CardContent>
          </Card>

          <Card data-testid="card-appointments">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">예정된 상담</CardTitle>
              <Calendar className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teacherStats.upcomingAppointments}</div>
              <p className="text-xs text-muted-foreground">이번 주 예정</p>
            </CardContent>
          </Card>

          <Card data-testid="card-reports">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">보고서</CardTitle>
              <FileText className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teacherStats.pendingReports}</div>
              <p className="text-xs text-muted-foreground">작성 대기</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Counseling Requests */}
          <div className="lg:col-span-2">
            <Card data-testid="section-counseling-requests">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>최근 상담 요청</CardTitle>
                  <CardDescription>
                    학생들의 상담 요청을 확인하고 관리하세요
                  </CardDescription>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/counseling">
                    <Plus className="w-4 h-4 mr-2" />
                    전체보기
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentCounselingRequests.map((request) => (
                  <div 
                    key={request.id} 
                    className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    data-testid={`counseling-request-${request.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-semibold text-gray-900">{request.studentName}</h4>
                        <Badge className={getStatusColor(request.status)}>
                          {getStatusText(request.status)}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{request.subject}</p>
                      <div className="flex items-center space-x-4">
                        <Badge variant="outline">{request.category}</Badge>
                        <span className="text-xs text-gray-500">
                          {request.status === 'scheduled' 
                            ? `예약: ${request.scheduledDate}`
                            : `요청: ${request.requestedDate}`
                          }
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      {request.status === 'requested' ? (
                        <Button size="sm" data-testid={`button-schedule-${request.id}`}>
                          일정잡기
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" data-testid={`button-view-${request.id}`}>
                          보기
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Quick Actions & Tools */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card data-testid="section-quick-actions">
              <CardHeader>
                <CardTitle className="text-lg">빠른 실행</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/students">
                    <Users className="w-6 h-6 mb-2" />
                    <span className="text-xs">학생관리</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/counseling">
                    <MessageSquare className="w-6 h-6 mb-2" />
                    <span className="text-xs">상담관리</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/reports">
                    <FileText className="w-6 h-6 mb-2" />
                    <span className="text-xs">보고서</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/stats">
                    <TrendingUp className="w-6 h-6 mb-2" />
                    <span className="text-xs">통계</span>
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Today's Schedule */}
            <Card data-testid="section-today-schedule">
              <CardHeader>
                <CardTitle className="text-lg">오늘의 일정</CardTitle>
                <CardDescription>
                  오늘 예정된 상담과 미팅을 확인하세요
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3 p-2 rounded-lg bg-blue-50">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">14:00 - 진로상담</p>
                    <p className="text-xs text-gray-600">이○○ 학생</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-2 rounded-lg bg-green-50">
                  <BookOpen className="w-4 h-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">16:00 - 교사회의</p>
                    <p className="text-xs text-gray-600">진로지도 관련</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 꿈틀 서비스 */}
            <Card data-testid="section-kkumteul-services">
              <CardHeader>
                <CardTitle className="text-lg">꿈틀 서비스</CardTitle>
                <CardDescription>
                  학생 지도를 위한 통합 서비스
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-2">
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/jobs">
                      <Briefcase className="w-4 h-4 mr-3" />
                      채용정보 관리
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/networking">
                      <Users className="w-4 h-4 mr-3" />
                      동문 네트워킹
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/education">
                      <BookOpen className="w-4 h-4 mr-3" />
                      평생교육 프로그램
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/monitoring">
                      <TrendingUp className="w-4 h-4 mr-3" />
                      모니터링 대시보드
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Achievement */}
            <Card className="border-green-200 bg-green-50" data-testid="section-achievements">
              <CardHeader>
                <CardTitle className="text-lg text-green-800">
                  이번 달 성과
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">완료된 상담: 12건</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">취업 성공: 3명</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">진학 성공: 2명</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}