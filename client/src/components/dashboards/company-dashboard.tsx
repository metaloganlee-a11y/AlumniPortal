import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { 
  Briefcase, 
  Users, 
  Eye, 
  TrendingUp, 
  User,
  Plus,
  Bell,
  Building,
  FileText,
  Calendar,
  Target,
  LogOut,
  Settings
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

export function CompanyDashboard() {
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

  const companyStats = {
    activeJobs: 5,
    totalApplications: 24,
    totalViews: 186,
    hiredThisMonth: 2
  };

  const jobPostings = [
    {
      id: 1,
      title: '프론트엔드 개발자',
      status: 'active',
      applications: 8,
      views: 45,
      deadline: '2024-09-15'
    },
    {
      id: 2,
      title: '백엔드 개발자',
      status: 'active',
      applications: 12,
      views: 67,
      deadline: '2024-09-20'
    },
    {
      id: 3,
      title: '데이터 분석가',
      status: 'filled',
      applications: 15,
      views: 89,
      deadline: '2024-09-01'
    }
  ];

  const recentApplications = [
    {
      id: 1,
      candidateName: '김○○',
      position: '프론트엔드 개발자',
      status: 'reviewing',
      appliedDate: '2024-09-10',
      school: '전주공고'
    },
    {
      id: 2,
      candidateName: '이○○',
      position: '백엔드 개발자',
      status: 'interview',
      appliedDate: '2024-09-09',
      school: '전주공고'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'filled': return 'bg-blue-100 text-blue-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'reviewing': return 'bg-yellow-100 text-yellow-800';
      case 'interview': return 'bg-purple-100 text-purple-800';
      case 'hired': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return '모집중';
      case 'filled': return '모집완료';
      case 'expired': return '만료';
      case 'reviewing': return '검토중';
      case 'interview': return '면접예정';
      case 'hired': return '채용완료';
      case 'rejected': return '불합격';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="company-dashboard">
      <Navigation />
      
      {/* Dashboard Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                <Building className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900" data-testid="text-welcome-message">
                  기업 대시보드
                </h1>
                <p className="text-sm text-gray-600">
                  채용 관리 및 인재 발굴
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-3 mr-4">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  {user?.profileImage ? (
                    <img 
                      src={user.profileImage} 
                      alt="Profile" 
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4 text-purple-600" />
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user?.name}님</p>
                  <p className="text-xs text-purple-600 font-medium">기업 관리자</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Bell className="w-4 h-4 mr-2" />
                알림 {companyStats.totalApplications}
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
          <Card data-testid="card-active-jobs">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">활성 채용공고</CardTitle>
              <Briefcase className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{companyStats.activeJobs}</div>
              <p className="text-xs text-muted-foreground">현재 모집중</p>
            </CardContent>
          </Card>

          <Card data-testid="card-applications">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">총 지원자</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{companyStats.totalApplications}</div>
              <p className="text-xs text-muted-foreground">이번 달 지원</p>
            </CardContent>
          </Card>

          <Card data-testid="card-views">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">조회수</CardTitle>
              <Eye className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{companyStats.totalViews}</div>
              <p className="text-xs text-muted-foreground">총 공고 조회</p>
            </CardContent>
          </Card>

          <Card data-testid="card-hires">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">이번 달 채용</CardTitle>
              <Target className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{companyStats.hiredThisMonth}</div>
              <p className="text-xs text-muted-foreground">성공적 채용</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Job Postings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Postings */}
            <Card data-testid="section-job-postings">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>채용 공고 관리</CardTitle>
                  <CardDescription>
                    현재 진행중인 채용 공고를 관리하세요
                  </CardDescription>
                </div>
                <Button asChild>
                  <Link href="/jobs/create">
                    <Plus className="w-4 h-4 mr-2" />
                    공고 작성
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {jobPostings.map((job) => (
                  <div 
                    key={job.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    data-testid={`job-posting-${job.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-semibold text-gray-900">{job.title}</h4>
                        <Badge className={getStatusColor(job.status)}>
                          {getStatusText(job.status)}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-6 text-sm text-gray-600">
                        <span>지원자: {job.applications}명</span>
                        <span>조회: {job.views}회</span>
                        <span>마감: {job.deadline}</span>
                      </div>
                    </div>
                    <div className="ml-4 space-x-2">
                      <Button size="sm" variant="outline" data-testid={`button-view-${job.id}`}>
                        보기
                      </Button>
                      {job.status === 'active' && (
                        <Button size="sm" data-testid={`button-edit-${job.id}`}>
                          수정
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Applications */}
            <Card data-testid="section-recent-applications">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>최근 지원자</CardTitle>
                  <CardDescription>
                    새로운 지원자를 확인하고 관리하세요
                  </CardDescription>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/applications">
                    전체보기
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentApplications.map((application) => (
                  <div 
                    key={application.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    data-testid={`application-${application.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-semibold text-gray-900">{application.candidateName}</h4>
                        <Badge className={getStatusColor(application.status)}>
                          {getStatusText(application.status)}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{application.position}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>{application.school}</span>
                        <span>지원일: {application.appliedDate}</span>
                      </div>
                    </div>
                    <div className="ml-4 space-x-2">
                      <Button size="sm" variant="outline" data-testid={`button-view-resume-${application.id}`}>
                        이력서
                      </Button>
                      <Button size="sm" data-testid={`button-manage-${application.id}`}>
                        관리
                      </Button>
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
                  <Link href="/jobs/create">
                    <Plus className="w-6 h-6 mb-2" />
                    <span className="text-xs">채용공고</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/applications">
                    <Users className="w-6 h-6 mb-2" />
                    <span className="text-xs">지원관리</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/talent-pool">
                    <FileText className="w-6 h-6 mb-2" />
                    <span className="text-xs">인재풀</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto flex-col py-4">
                  <Link href="/analytics">
                    <TrendingUp className="w-6 h-6 mb-2" />
                    <span className="text-xs">분석</span>
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Hiring Pipeline */}
            <Card data-testid="section-hiring-pipeline">
              <CardHeader>
                <CardTitle className="text-lg">채용 현황</CardTitle>
                <CardDescription>
                  각 단계별 지원자 현황
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">서류검토</span>
                  <Badge variant="outline">8명</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">면접대기</span>
                  <Badge variant="outline">5명</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">최종검토</span>
                  <Badge variant="outline">2명</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">합격</span>
                  <Badge variant="default">1명</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Calendar */}
            <Card data-testid="section-schedule">
              <CardHeader>
                <CardTitle className="text-lg">예정된 일정</CardTitle>
                <CardDescription>
                  면접 및 미팅 일정
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3 p-2 rounded-lg bg-blue-50">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">오늘 14:00</p>
                    <p className="text-xs text-gray-600">김○○ 면접</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-2 rounded-lg bg-purple-50">
                  <Calendar className="w-4 h-4 text-purple-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">내일 10:00</p>
                    <p className="text-xs text-gray-600">이○○ 면접</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 꿈틀 서비스 */}
            <Card data-testid="section-kkumteul-services">
              <CardHeader>
                <CardTitle className="text-lg">꿈틀 서비스</CardTitle>
                <CardDescription>
                  기업 채용을 위한 통합 서비스
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-2">
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/jobs">
                      <Briefcase className="w-4 h-4 mr-3" />
                      채용정보 포털
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/networking">
                      <Users className="w-4 h-4 mr-3" />
                      동문 네트워킹
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/job-fair">
                      <Calendar className="w-4 h-4 mr-3" />
                      취업 박람회
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="justify-start h-10">
                    <Link href="/global">
                      <Target className="w-4 h-4 mr-3" />
                      글로벌 인재
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Company Info */}
            <Card className="border-blue-200 bg-blue-50" data-testid="section-company-info">
              <CardHeader>
                <CardTitle className="text-lg text-blue-800">
                  회사 정보 업데이트
                </CardTitle>
                <CardDescription className="text-blue-700">
                  회사 정보를 최신 상태로 유지하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full" data-testid="button-update-company">
                  <Link href="/company/edit">
                    <Building className="w-4 h-4 mr-2" />
                    회사 정보 수정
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