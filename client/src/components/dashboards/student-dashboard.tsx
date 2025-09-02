import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { 
  Briefcase, 
  Users, 
  MessageSquare, 
  GraduationCap, 
  FileText, 
  Calendar,
  TrendingUp,
  User,
  Plus,
  Bell,
  Award,
  LogOut,
  Settings
} from 'lucide-react';
import { Link } from 'wouter';

export function StudentDashboard() {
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

  const quickStats = {
    applications: 3,
    networkConnections: 12,
    unreadMessages: 2,
    upcomingEvents: 1
  };

  const recentJobs = [
    {
      id: 1,
      title: '프론트엔드 개발자',
      company: '테크스타트업 A',
      location: '전주시',
      salary: '2800-3500만원',
      deadline: '2024-09-15'
    },
    {
      id: 2,
      title: '백엔드 개발자',
      company: '솔루션 기업 B',
      location: '전북 전주',
      salary: '3000-4000만원',
      deadline: '2024-09-20'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50" data-testid="student-dashboard">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                {user?.profileImage ? (
                  <img 
                    src={user.profileImage} 
                    alt="Profile" 
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-6 h-6 text-white" />
                )}
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900" data-testid="text-welcome-message">
                  안녕하세요, {user?.name}님!
                </h1>
                <p className="text-sm text-gray-600">
                  {user?.userType === 'student' ? '재학생' : '졸업생'} · 전주공업고등학교
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm" asChild>
                <Link href="/graduate-registration">
                  <Plus className="w-4 h-4 mr-2" />
                  졸업생 등록
                </Link>
              </Button>
              <Button variant="outline" size="sm">
                <Bell className="w-4 h-4 mr-2" />
                알림 {quickStats.unreadMessages}
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/profile">
                  <User className="w-4 h-4 mr-2" />
                  프로필
                </Link>
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                설정
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                로그아웃
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card data-testid="card-applications">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">지원 현황</CardTitle>
              <Briefcase className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickStats.applications}</div>
              <p className="text-xs text-muted-foreground">이번 달 지원</p>
            </CardContent>
          </Card>

          <Card data-testid="card-network">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">네트워킹</CardTitle>
              <Users className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickStats.networkConnections}</div>
              <p className="text-xs text-muted-foreground">동문 연결</p>
            </CardContent>
          </Card>

          <Card data-testid="card-messages">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">메시지</CardTitle>
              <MessageSquare className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickStats.unreadMessages}</div>
              <p className="text-xs text-muted-foreground">읽지 않은 메시지</p>
            </CardContent>
          </Card>

          <Card data-testid="card-events">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">일정</CardTitle>
              <Calendar className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickStats.upcomingEvents}</div>
              <p className="text-xs text-muted-foreground">예정된 이벤트</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Recent Jobs */}
          <div className="lg:col-span-2">
            <Card data-testid="section-recent-jobs">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>추천 채용 정보</CardTitle>
                  <CardDescription>
                    내 프로필에 맞는 채용 정보를 확인하세요
                  </CardDescription>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/jobs">
                    <Plus className="w-4 h-4 mr-2" />
                    전체보기
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentJobs.map((job) => (
                  <div 
                    key={job.id} 
                    className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    data-testid={`job-item-${job.id}`}
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{job.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{job.company}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <Badge variant="secondary">{job.location}</Badge>
                        <span className="text-sm text-gray-500">{job.salary}</span>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-xs text-gray-500 mb-2">마감: {job.deadline}</p>
                      <Button size="sm" data-testid={`button-apply-${job.id}`}>
                        지원하기
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Quick Actions & Services */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card data-testid="section-quick-actions">
              <CardHeader>
                <CardTitle className="text-lg">빠른 실행</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/jobs">
                    <Briefcase className="w-6 h-6 mb-2" />
                    <span className="text-xs">취업정보</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/networking">
                    <Users className="w-6 h-6 mb-2" />
                    <span className="text-xs">네트워킹</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/counseling">
                    <MessageSquare className="w-6 h-6 mb-2" />
                    <span className="text-xs">진로상담</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/education">
                    <GraduationCap className="w-6 h-6 mb-2" />
                    <span className="text-xs">평생교육</span>
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* All Services Grid */}
            <Card data-testid="section-all-services">
              <CardHeader>
                <CardTitle className="text-lg">꿈틀 서비스</CardTitle>
                <CardDescription>
                  13개의 전문 서비스로 여러분의 꿈을 응원합니다
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-2">
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/career">
                      <FileText className="w-4 h-4 mr-3" />
                      경력 관리
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/job-fair">
                      <Calendar className="w-4 h-4 mr-3" />
                      취업 박람회
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/certifications">
                      <Award className="w-4 h-4 mr-3" />
                      기술 자격증
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/startup">
                      <TrendingUp className="w-4 h-4 mr-3" />
                      창업 지원
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/global">
                      <GraduationCap className="w-4 h-4 mr-3" />
                      글로벌 취업
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/industry-visit">
                      <Briefcase className="w-4 h-4 mr-3" />
                      산업체 견학
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/success-stories">
                      <Users className="w-4 h-4 mr-3" />
                      성공 스토리
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Profile Completion */}
            {!user?.isDetailProfileCompleted && (
              <Card className="border-yellow-200 bg-yellow-50" data-testid="card-profile-incomplete">
                <CardHeader>
                  <CardTitle className="text-lg text-yellow-800">
                    프로필 완성하기
                  </CardTitle>
                  <CardDescription className="text-yellow-700">
                    프로필을 완성하면 더 정확한 추천을 받을 수 있습니다.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full" data-testid="button-complete-profile">
                    <Link href="/profile/complete">
                      <FileText className="w-4 h-4 mr-2" />
                      프로필 완성하기
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* AI 추천 */}
            <Card data-testid="section-ai-recommendations">
              <CardHeader>
                <CardTitle className="text-lg">AI 맞춤 추천</CardTitle>
                <CardDescription>
                  AI가 분석한 맞춤형 추천을 확인하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/ai-recommendations">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    AI 추천 보기
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}