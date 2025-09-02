import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, Briefcase, BookOpen, TrendingUp, Calendar, MessageSquare,
  FileText, Star, Award, Target, Settings, LogOut, Bell, Search,
  MapPin, Clock, Phone, Mail, Building, GraduationCap, User,
  Network, Heart, Eye, Plus, Edit, Trash, Share, Filter
} from 'lucide-react';
import Navigation from '@/components/navigation';
import { Link } from 'wouter';

export function GraduateDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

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

  const stats = {
    totalConnections: 156,
    menteeCount: 24,
    sharedStories: 8,
    profileViews: 89,
    totalPosts: 32,
    helpedStudents: 67
  };

  const recentActivities = [
    { type: 'mentoring', title: '김민수 학생과 진로 상담', time: '2시간 전', icon: Users },
    { type: 'story', title: '성공 스토리 "IT 분야로의 전직" 공유', time: '1일 전', icon: Star },
    { type: 'job', title: '삼성전자 채용정보 공유', time: '2일 전', icon: Briefcase },
    { type: 'network', title: '새로운 동문 5명과 연결', time: '3일 전', icon: Network },
    { type: 'education', title: 'AI 개발자 과정 추천', time: '1주일 전', icon: BookOpen }
  ];

  const menteeRequests = [
    { name: '이지은', major: '컴퓨터공학과', year: '3학년', topic: 'AI 분야 진로 상담' },
    { name: '박준호', major: '전자과', year: '졸업예정', topic: '대기업 입사 준비' },
    { name: '최수민', major: '기계과', year: '2학년', topic: '자격증 취득 방향' }
  ];

  const jobRecommendations = [
    { company: '네이버', position: '백엔드 개발자', experience: '3-5년', salary: '6000-8000만원' },
    { company: 'SK텔레콤', position: 'AI 엔지니어', experience: '5-7년', salary: '7000-9000만원' },
    { company: '카카오', position: '프론트엔드 개발자', experience: '2-4년', salary: '5000-7000만원' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Dashboard Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-emerald-600 rounded-full flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">졸업생 대시보드</h1>
                <p className="text-sm text-gray-600">드림브릿지 - 전주공업고등학교 졸업생 네트워크</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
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
                  <p className="text-sm font-medium text-gray-900">{user?.name || '졸업생'}님</p>
                  <p className="text-xs text-green-600 font-medium">졸업생</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Bell className="w-4 h-4 mr-2" />
                알림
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
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* 환영 메시지 */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">
                  안녕하세요, {user?.name || '졸업생'}님! 🎓
                </h2>
                <p className="text-green-100">
                  오늘도 후배들을 위한 멘토링과 네트워킹을 시작해보세요.
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{stats.menteeCount}</div>
                <div className="text-green-100 text-sm">멘티 수</div>
              </div>
            </div>
          </div>
        </div>

        {/* 주요 통계 */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Network className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalConnections}</p>
                  <p className="text-xs text-muted-foreground">총 연결</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Users className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.menteeCount}</p>
                  <p className="text-xs text-muted-foreground">멘티</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Star className="h-8 w-8 text-yellow-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.sharedStories}</p>
                  <p className="text-xs text-muted-foreground">스토리</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Eye className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.profileViews}</p>
                  <p className="text-xs text-muted-foreground">프로필 조회</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <FileText className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalPosts}</p>
                  <p className="text-xs text-muted-foreground">게시글</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Heart className="h-8 w-8 text-red-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.helpedStudents}</p>
                  <p className="text-xs text-muted-foreground">도움준 학생</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 메인 콘텐츠 탭 */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">
              <TrendingUp className="w-4 h-4 mr-2" />
              개요
            </TabsTrigger>
            <TabsTrigger value="mentoring">
              <Users className="w-4 h-4 mr-2" />
              멘토링
            </TabsTrigger>
            <TabsTrigger value="jobs">
              <Briefcase className="w-4 h-4 mr-2" />
              채용정보
            </TabsTrigger>
            <TabsTrigger value="network">
              <Network className="w-4 h-4 mr-2" />
              네트워킹
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* 최근 활동 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Clock className="w-5 h-5 mr-2 text-green-600" />
                    최근 활동
                  </CardTitle>
                  <CardDescription>
                    최근 당신의 멘토링 및 네트워킹 활동입니다.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivities.map((activity, index) => (
                      <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                          <activity.icon className="w-4 h-4 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{activity.title}</p>
                          <p className="text-xs text-muted-foreground">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 멘토링 요청 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <MessageSquare className="w-5 h-5 mr-2 text-blue-600" />
                      멘토링 요청
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">
                      {menteeRequests.length}개
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    후배들의 멘토링 요청을 확인하세요.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {menteeRequests.map((request, index) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{request.name}</h4>
                          <Badge variant="outline">{request.year}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{request.major}</p>
                        <p className="text-sm">{request.topic}</p>
                        <div className="flex space-x-2 mt-3">
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            수락
                          </Button>
                          <Button size="sm" variant="outline">
                            거절
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="mentoring" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>멘토링 관리</CardTitle>
                <CardDescription>
                  후배들과의 멘토링을 관리하고 새로운 멘토링을 시작하세요.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">멘토링 시스템</h3>
                  <p className="text-gray-600 mb-4">곧 구현 예정입니다.</p>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    새 멘토링 시작
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="jobs" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Briefcase className="w-5 h-5 mr-2 text-orange-600" />
                    추천 채용정보
                  </div>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    채용정보 공유
                  </Button>
                </CardTitle>
                <CardDescription>
                  경력에 맞는 채용정보를 확인하고 후배들에게 공유하세요.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {jobRecommendations.map((job, index) => (
                    <div key={index} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{job.position}</h4>
                        <Badge className="bg-orange-100 text-orange-800">{job.experience}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{job.company}</p>
                      <p className="text-sm font-medium text-green-600">{job.salary}</p>
                      <div className="flex space-x-2 mt-3">
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-2" />
                          자세히 보기
                        </Button>
                        <Button size="sm" variant="outline">
                          <Share className="w-4 h-4 mr-2" />
                          후배들에게 공유
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="network" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>네트워킹</CardTitle>
                <CardDescription>
                  동문들과 연결하고 전문적인 네트워크를 확장하세요.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Network className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">네트워킹 시스템</h3>
                  <p className="text-gray-600 mb-4">곧 구현 예정입니다.</p>
                  <Button>
                    <Search className="w-4 h-4 mr-2" />
                    동문 찾기
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}