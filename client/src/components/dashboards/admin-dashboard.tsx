import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { AdminPopupSystem } from '@/components/admin/admin-popup-system';
import { AllUserManagementPages } from '@/components/admin/user-management-pages';
import { ContentCrudSystem } from '@/components/admin/content-crud-system';
import { 
  Users, Settings, Database, MessageSquare, Bell, TrendingUp, 
  AlertTriangle, Activity, BarChart3, Trash2, Eye, Edit, 
  Building, Briefcase, FileText, Award, Shield, Clock, CheckCircle, User
} from 'lucide-react';
import Navigation from '@/components/navigation';
import { Link } from 'wouter';

export function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedUserType, setSelectedUserType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // System overview query
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['/api/admin/overview'],
    retry: false,
  });

  // 탭별 조건부 쿼리 - 성능 최적화
  const { data: usersData, isLoading: usersLoading, error: usersError } = useQuery({
    queryKey: ['/api/admin/users', selectedUserType],
    enabled: activeTab === 'users',
    retry: 1,
  });

  const { data: companiesData, isLoading: companiesLoading, error: companiesError } = useQuery({
    queryKey: ['/api/admin/companies'],
    enabled: activeTab === 'companies',
    retry: 1,
  });

  const { data: jobPostingsData, isLoading: jobPostingsLoading, error: jobPostingsError } = useQuery({
    queryKey: ['/api/admin/job-postings'],
    enabled: activeTab === 'content',
    retry: 1,
  });

  const { data: postsData, isLoading: postsLoading, error: postsError } = useQuery({
    queryKey: ['/api/admin/posts'],
    enabled: activeTab === 'content',
    retry: 1,
  });

  const { data: successStoriesData, isLoading: successStoriesLoading, error: successStoriesError } = useQuery({
    queryKey: ['/api/admin/success-stories'],
    enabled: activeTab === 'content',
    retry: 1,
  });

  const { data: notificationsData, isLoading: notificationsLoading, error: notificationsError } = useQuery({
    queryKey: ['/api/admin/all-notifications'],
    enabled: activeTab === 'messages',
    retry: 1,
  });

  const { data: messagesData, isLoading: messagesLoading, error: messagesError } = useQuery({
    queryKey: ['/api/admin/all-messages'],
    enabled: activeTab === 'messages',
    retry: 1,
  });

  // Delete mutations
  // 최적화된 뮤테이션 - API 호출에 apiRequest 사용
  const deleteUserMutation = useMutation({
    mutationFn: (userId: string) => apiRequest(`/api/admin/users/${userId}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/overview'] });
      toast({ title: '성공', description: '사용자가 삭제되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '삭제 실패', 
        description: error.message || '사용자 삭제 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  const deleteCompanyMutation = useMutation({
    mutationFn: (companyId: string) => apiRequest(`/api/admin/companies/${companyId}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/companies'] });
      toast({ title: '성공', description: '기업이 삭제되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '삭제 실패', 
        description: error.message || '기업 삭제 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  const deleteJobPostingMutation = useMutation({
    mutationFn: (jobId: string) => apiRequest(`/api/admin/job-postings/${jobId}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/job-postings'] });
      toast({ title: '성공', description: '채용공고가 삭제되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '삭제 실패', 
        description: error.message || '채용공고 삭제 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: (postId: string) => apiRequest(`/api/admin/posts/${postId}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/posts'] });
      toast({ title: '성공', description: '게시글이 삭제되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '삭제 실패', 
        description: error.message || '게시글 삭제 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  const deleteSuccessStoryMutation = useMutation({
    mutationFn: (storyId: string) => apiRequest(`/api/admin/success-stories/${storyId}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/success-stories'] });
      toast({ title: '성공', description: '성공사례가 삭제되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '삭제 실패', 
        description: error.message || '성공사례 삭제 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  const deleteNotificationMutation = useMutation({
    mutationFn: (notificationId: string) => apiRequest(`/api/admin/notifications/${notificationId}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-notifications'] });
      toast({ title: '성공', description: '알림이 삭제되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '삭제 실패', 
        description: error.message || '알림 삭제 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: (messageId: string) => apiRequest(`/api/admin/messages/${messageId}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-messages'] });
      toast({ title: '성공', description: '메시지가 삭제되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '삭제 실패', 
        description: error.message || '메시지 삭제 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  // AI 알림 발송 기능
  const sendAINotificationsMutation = useMutation({
    mutationFn: (data: { notificationType: string; targetUserTypes: string[]; title: string; content: string }) => 
      apiRequest('/api/admin/send-ai-notifications', 'POST', data),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-notifications'] });
      toast({ 
        title: '알림 전송 완료', 
        description: `${data.sentCount || 0}명의 사용자에게 알림을 전송했습니다.`
      });
    },
    onError: (error: any) => {
      toast({ 
        title: '전송 실패', 
        description: error.message || '알림 전송 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  // 공통 에러 및 로딩 처리 컴포넌트
  const LoadingState = ({ message = "데이터 로딩 중..." }) => (
    <div className="flex items-center justify-center py-8">
      <div className="flex items-center space-x-2">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        <span className="text-gray-600">{message}</span>
      </div>
    </div>
  );

  const ErrorState = ({ error, retry }: { error: any; retry?: () => void }) => (
    <Alert variant="destructive" className="my-4">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>오류 발생</AlertTitle>
      <AlertDescription className="flex items-center justify-between">
        <span>{error?.message || '데이터를 불러오는 중 오류가 발생했습니다.'}</span>
        {retry && (
          <Button variant="outline" size="sm" onClick={retry}>
            다시 시도
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );

  // 시스템 통계 카드들
  const StatCards = () => {
    if (overviewLoading) return <LoadingState message="시스템 정보 로딩 중..." />;

    const stats = (overview as any)?.stats || {};
    
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">전체 사용자</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">재학생</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">졸업생</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalGraduates || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">교사</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalTeachers || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">등록 기업</CardTitle>
            <Building className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCompanies || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">활성 채용공고</CardTitle>
            <Briefcase className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeJobPostings || 0}</div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // 시스템 개요 탭
  const OverviewTab = () => (
    <div className="space-y-6">
      <StatCards />

      {/* 시스템 알림 */}
      {(overview as any)?.systemAlerts?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              시스템 알림
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(overview as any).systemAlerts.map((alert: any) => (
                <Alert key={alert.id} className={alert.type === 'warning' ? 'border-yellow-500' : ''}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>{alert.type === 'warning' ? '경고' : '정보'}</AlertTitle>
                  <AlertDescription>{alert.message}</AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 최근 활동 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            최근 활동
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(overview as any)?.recentActivity?.slice(0, 10).map((activity: any) => (
              <div key={activity.id} className="flex justify-between items-center p-2 border-b">
                <div>
                  <p className="font-medium">{activity.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {activity.type === 'post' ? '게시글' : '채용공고'}
                  </p>
                </div>
                <Badge variant="outline">
                  {new Date(activity.createdAt).toLocaleDateString()}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI 알림 발송 패널 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            AI 맞춤 알림 발송 시스템
          </CardTitle>
          <CardDescription>
            사용자 타입별로 AI 맞춤 알림을 발송합니다
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-600">
                AI 알림을 발송하기 전에 먼저 템플릿을 생성하고 관리하세요.
              </p>
              <Button 
                variant="default" 
                onClick={() => window.location.href = '/admin/notification-templates'}
                data-testid="button-manage-templates"
              >
                템플릿 관리하기
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg bg-gray-50">
                <h4 className="font-medium text-gray-900 mb-2">📋 템플릿 기반 발송</h4>
                <p className="text-sm text-gray-600 mb-3">
                  미리 작성된 템플릿을 사용하여 일관된 품질의 알림을 발송합니다.
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.location.href = '/admin/notification-templates'}
                >
                  템플릿 보기
                </Button>
              </div>

              <div className="p-4 border rounded-lg bg-blue-50">
                <h4 className="font-medium text-gray-900 mb-2">⚙️ 자동 스케줄링</h4>
                <p className="text-sm text-gray-600 mb-3">
                  정해진 시간에 자동으로 알림을 발송하도록 설정할 수 있습니다.
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.location.href = '/admin/notification-templates'}
                >
                  스케줄 설정
                </Button>
              </div>

              <div className="p-4 border rounded-lg bg-green-50">
                <h4 className="font-medium text-gray-900 mb-2">📊 발송 통계</h4>
                <p className="text-sm text-gray-600 mb-3">
                  각 템플릿의 발송 횟수와 성과를 확인할 수 있습니다.
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.location.href = '/admin/notification-templates'}
                >
                  통계 보기
                </Button>
              </div>

              <div className="p-4 border rounded-lg bg-orange-50">
                <h4 className="font-medium text-gray-900 mb-2">✨ AI 내용 생성</h4>
                <p className="text-sm text-gray-600 mb-3">
                  AI를 활용하여 효과적인 알림 내용을 자동 생성할 수 있습니다.
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.location.href = '/admin/notification-templates'}
                >
                  AI 생성하기
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // 사용자 관리 탭
  const UsersTab = () => (
    <div className="space-y-6">
      {/* 필터 및 검색 */}
      <div className="flex gap-4 items-center">
        <Select value={selectedUserType} onValueChange={setSelectedUserType}>
          <SelectTrigger className="w-48" data-testid="select-user-type-filter">
            <SelectValue placeholder="사용자 타입 선택" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            <SelectItem value="student">재학생</SelectItem>
            <SelectItem value="graduate">졸업생</SelectItem>
            <SelectItem value="teacher">교사</SelectItem>
            <SelectItem value="company">기업</SelectItem>
            <SelectItem value="admin">관리자</SelectItem>
          </SelectContent>
        </Select>
        
        <Input 
          placeholder="이름, 이메일로 검색..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
          data-testid="input-search-users"
        />
      </div>

      {/* 사용자 테이블 */}
      <Card>
        <CardHeader>
          <CardTitle>사용자 관리</CardTitle>
          <CardDescription>
            전체 사용자 정보를 조회하고 관리할 수 있습니다
          </CardDescription>
        </CardHeader>
        <CardContent>
          {usersLoading ? (
            <div>사용자 정보 로딩 중...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>이름</TableHead>
                  <TableHead>이메일</TableHead>
                  <TableHead>사용자 타입</TableHead>
                  <TableHead>가입일</TableHead>
                  <TableHead>상태</TableHead>
                  <TableHead>관리</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(usersData as any)?.users?.filter((user: any) => {
                  if (!searchQuery) return true;
                  return user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email?.toLowerCase().includes(searchQuery.toLowerCase());
                }).map((user: any) => (
                  <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                    <TableCell className="font-medium" data-testid={`text-username-${user.id}`}>
                      {user.name || '이름 없음'}
                    </TableCell>
                    <TableCell data-testid={`text-email-${user.id}`}>
                      {user.email || '이메일 없음'}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          user.userType === 'admin' ? 'destructive' :
                          user.userType === 'teacher' ? 'default' :
                          user.userType === 'company' ? 'secondary' : 'outline'
                        }
                        data-testid={`badge-user-type-${user.id}`}
                      >
                        {user.userType === 'student' ? '재학생' :
                         user.userType === 'graduate' ? '졸업생' :
                         user.userType === 'teacher' ? '교사' :
                         user.userType === 'company' ? '기업' : '관리자'}
                      </Badge>
                    </TableCell>
                    <TableCell data-testid={`text-join-date-${user.id}`}>
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" data-testid={`badge-status-${user.id}`}>활성</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" data-testid={`button-view-${user.id}`}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid={`button-edit-${user.id}`}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => {
                            if (confirm('정말로 이 사용자를 삭제하시겠습니까?')) {
                              deleteUserMutation.mutate(user.id);
                            }
                          }}
                          data-testid={`button-delete-${user.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )) || []}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );

  // 기업 관리 탭
  const CompaniesTab = () => (
    <Card>
      <CardHeader>
        <CardTitle>기업 관리</CardTitle>
        <CardDescription>등록된 기업 정보를 관리합니다</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>기업명</TableHead>
              <TableHead>업종</TableHead>
              <TableHead>규모</TableHead>
              <TableHead>등록일</TableHead>
              <TableHead>관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(companiesData as any)?.companies?.map((company: any) => (
              <TableRow key={company.id} data-testid={`row-company-${company.id}`}>
                <TableCell className="font-medium" data-testid={`text-company-name-${company.id}`}>
                  {company.name}
                </TableCell>
                <TableCell data-testid={`text-industry-${company.id}`}>
                  {company.industry || '-'}
                </TableCell>
                <TableCell data-testid={`text-size-${company.id}`}>
                  {company.size || '-'}
                </TableCell>
                <TableCell data-testid={`text-reg-date-${company.id}`}>
                  {new Date(company.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" data-testid={`button-view-company-${company.id}`}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => {
                        if (confirm('정말로 이 기업을 삭제하시겠습니까?')) {
                          deleteCompanyMutation.mutate(company.id);
                        }
                      }}
                      data-testid={`button-delete-company-${company.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )) || []}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  // 콘텐츠 관리 탭
  const ContentTab = () => (
    <div className="space-y-6">
      {/* 채용공고 관리 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            채용공고 관리
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>제목</TableHead>
                <TableHead>기업</TableHead>
                <TableHead>상태</TableHead>
                <TableHead>등록일</TableHead>
                <TableHead>관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(jobPostingsData as any)?.jobPostings?.slice(0, 5).map((job: any) => (
                <TableRow key={job.id} data-testid={`row-job-${job.id}`}>
                  <TableCell className="font-medium" data-testid={`text-job-title-${job.id}`}>
                    {job.title}
                  </TableCell>
                  <TableCell data-testid={`text-job-company-${job.id}`}>
                    {job.companyName || '-'}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={job.status === 'active' ? 'default' : 'secondary'}
                      data-testid={`badge-job-status-${job.id}`}
                    >
                      {job.status === 'active' ? '활성' : '비활성'}
                    </Badge>
                  </TableCell>
                  <TableCell data-testid={`text-job-date-${job.id}`}>
                    {new Date(job.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => {
                        if (confirm('정말로 이 채용공고를 삭제하시겠습니까?')) {
                          deleteJobPostingMutation.mutate(job.id);
                        }
                      }}
                      data-testid={`button-delete-job-${job.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) || []}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 게시글 관리 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            게시글 관리
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>제목</TableHead>
                <TableHead>작성자</TableHead>
                <TableHead>카테고리</TableHead>
                <TableHead>작성일</TableHead>
                <TableHead>관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(postsData as any)?.posts?.slice(0, 5).map((post: any) => (
                <TableRow key={post.id} data-testid={`row-post-${post.id}`}>
                  <TableCell className="font-medium" data-testid={`text-post-title-${post.id}`}>
                    {post.title}
                  </TableCell>
                  <TableCell data-testid={`text-post-author-${post.id}`}>
                    {post.authorName || '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" data-testid={`badge-post-category-${post.id}`}>
                      {post.category || '일반'}
                    </Badge>
                  </TableCell>
                  <TableCell data-testid={`text-post-date-${post.id}`}>
                    {new Date(post.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => {
                        if (confirm('정말로 이 게시글을 삭제하시겠습니까?')) {
                          deletePostMutation.mutate(post.id);
                        }
                      }}
                      data-testid={`button-delete-post-${post.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) || []}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 성공사례 관리 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            성공사례 관리
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>제목</TableHead>
                <TableHead>작성자</TableHead>
                <TableHead>작성일</TableHead>
                <TableHead>관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(successStoriesData as any)?.successStories?.slice(0, 5).map((story: any) => (
                <TableRow key={story.id} data-testid={`row-story-${story.id}`}>
                  <TableCell className="font-medium" data-testid={`text-story-title-${story.id}`}>
                    {story.title}
                  </TableCell>
                  <TableCell data-testid={`text-story-author-${story.id}`}>
                    {story.authorName || '-'}
                  </TableCell>
                  <TableCell data-testid={`text-story-date-${story.id}`}>
                    {new Date(story.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => {
                        if (confirm('정말로 이 성공사례를 삭제하시겠습니까?')) {
                          deleteSuccessStoryMutation.mutate(story.id);
                        }
                      }}
                      data-testid={`button-delete-story-${story.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) || []}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  // 메시지 및 알림 관리 탭
  const MessagingTab = () => (
    <div className="space-y-6">
      {/* 알림 관리 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            알림 관리
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>제목</TableHead>
                <TableHead>사용자</TableHead>
                <TableHead>타입</TableHead>
                <TableHead>읽음 상태</TableHead>
                <TableHead>발송일</TableHead>
                <TableHead>관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(notificationsData as any)?.notifications?.slice(0, 10).map((notification: any) => (
                <TableRow key={notification.id} data-testid={`row-notification-${notification.id}`}>
                  <TableCell className="font-medium" data-testid={`text-notification-title-${notification.id}`}>
                    {notification.title}
                  </TableCell>
                  <TableCell data-testid={`text-notification-user-${notification.id}`}>
                    {notification.userId}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" data-testid={`badge-notification-type-${notification.id}`}>
                      {notification.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={notification.isRead ? 'default' : 'destructive'}
                      data-testid={`badge-notification-read-${notification.id}`}
                    >
                      {notification.isRead ? '읽음' : '읽지 않음'}
                    </Badge>
                  </TableCell>
                  <TableCell data-testid={`text-notification-date-${notification.id}`}>
                    {new Date(notification.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => {
                        if (confirm('정말로 이 알림을 삭제하시겠습니까?')) {
                          deleteNotificationMutation.mutate(notification.id);
                        }
                      }}
                      data-testid={`button-delete-notification-${notification.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) || []}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 메시지 관리 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            메시지 관리
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>보낸이</TableHead>
                <TableHead>받는이</TableHead>
                <TableHead>제목</TableHead>
                <TableHead>읽음 상태</TableHead>
                <TableHead>발송일</TableHead>
                <TableHead>관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(messagesData as any)?.messages?.slice(0, 10).map((message: any) => (
                <TableRow key={message.id} data-testid={`row-message-${message.id}`}>
                  <TableCell data-testid={`text-message-sender-${message.id}`}>
                    {message.senderId}
                  </TableCell>
                  <TableCell data-testid={`text-message-receiver-${message.id}`}>
                    {message.receiverId}
                  </TableCell>
                  <TableCell className="font-medium" data-testid={`text-message-subject-${message.id}`}>
                    {message.subject || '제목 없음'}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={message.isRead ? 'default' : 'destructive'}
                      data-testid={`badge-message-read-${message.id}`}
                    >
                      {message.isRead ? '읽음' : '읽지 않음'}
                    </Badge>
                  </TableCell>
                  <TableCell data-testid={`text-message-date-${message.id}`}>
                    {new Date(message.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => {
                        if (confirm('정말로 이 메시지를 삭제하시겠습니까?')) {
                          deleteMessageMutation.mutate(message.id);
                        }
                      }}
                      data-testid={`button-delete-message-${message.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) || []}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  // 시스템 모니터링 탭
  const MonitoringTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            시스템 모니터링
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">CPU 사용률</span>
                <Badge variant="outline">25%</Badge>
              </div>
              <div className="mt-2 bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '25%' }}></div>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">메모리 사용률</span>
                <Badge variant="outline">42%</Badge>
              </div>
              <div className="mt-2 bg-gray-200 rounded-full h-2">
                <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '42%' }}></div>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">서버 업타임</span>
                <Badge variant="default">15d 8h 32m</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>데이터베이스 상태</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>연결 상태</span>
              <Badge variant="default">정상</Badge>
            </div>
            <div className="flex justify-between">
              <span>활성 연결</span>
              <span>12개</span>
            </div>
            <div className="flex justify-between">
              <span>쿼리 응답 시간</span>
              <span>&lt; 100ms</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50" data-testid="admin-dashboard">
      <Navigation />
      
      {/* Dashboard Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg sm:text-xl font-semibold text-gray-900 truncate" data-testid="text-dashboard-title">
                  드림브릿지 관리자 시스템
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 truncate">
                  전주공업고등학교 졸업생 네트워크 관리
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3 flex-shrink-0">
              <div className="flex items-center space-x-3 mr-4">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                  {user?.profileImage ? (
                    <img 
                      src={user.profileImage} 
                      alt="Profile" 
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4 text-red-600" />
                  )}
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{user?.name || '관리자'}님</p>
                  <p className="text-xs text-red-600 font-medium">관리자</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Bell className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">알림</span>
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">설정</span>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/profile">
                  <User className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">프로필</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* 반응형 탭 네비게이션 */}
          <div className="w-full overflow-x-auto">
            <TabsList className="inline-flex h-12 items-center justify-start w-full min-w-max lg:grid lg:grid-cols-6 lg:w-full bg-gray-100 p-1 rounded-lg" data-testid="tabs-admin-navigation">
              <TabsTrigger value="overview" className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap" data-testid="tab-overview">
                <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">시스템 개요</span>
                <span className="sm:hidden">개요</span>
              </TabsTrigger>
              <TabsTrigger value="users" className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap" data-testid="tab-users">
                <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">사용자 관리</span>
                <span className="sm:hidden">사용자</span>
              </TabsTrigger>
              <TabsTrigger value="companies" className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap" data-testid="tab-companies">
                <Building className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">기업 관리</span>
                <span className="sm:hidden">기업</span>
              </TabsTrigger>
              <TabsTrigger value="content" className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap" data-testid="tab-content">
                <Database className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">콘텐츠 관리</span>
                <span className="sm:hidden">콘텐츠</span>
              </TabsTrigger>
              <TabsTrigger value="certificates" className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap" data-testid="tab-certificates">
                <Award className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">수료증 관리</span>
                <span className="sm:hidden">수료증</span>
              </TabsTrigger>
              <TabsTrigger value="messaging" className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap" data-testid="tab-messaging">
                <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">메시지/알림</span>
                <span className="sm:hidden">메시지</span>
              </TabsTrigger>
              <TabsTrigger value="monitoring" className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap" data-testid="tab-monitoring">
                <Activity className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">시스템 모니터링</span>
                <span className="sm:hidden">모니터링</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="space-y-6">
            <AdminPopupSystem />
            <OverviewTab />
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <AllUserManagementPages />
          </TabsContent>

          <TabsContent value="companies" className="space-y-6">
            <CompaniesTab />
          </TabsContent>

          <TabsContent value="content" className="space-y-6">
            <ContentCrudSystem />
          </TabsContent>

          <TabsContent value="certificates" className="space-y-6">
            <div className="text-center space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">수료증 관리</h2>
                <p className="text-gray-600 dark:text-gray-400">
                  수료증 템플릿을 관리하고 수료증을 발급하세요.
                </p>
              </div>
              <Card className="max-w-md mx-auto">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <Award className="h-16 w-16 text-blue-600 mx-auto" />
                    <div>
                      <h3 className="text-lg font-semibold mb-2">수료증 시스템</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        전용 수료증 관리 페이지에서 템플릿 관리, 수료증 발급, 검증 이력 등을 확인할 수 있습니다.
                      </p>
                      <Link href="/admin/certificates">
                        <Button className="w-full" data-testid="button-go-to-certificates">
                          <Award className="h-4 w-4 mr-2" />
                          수료증 관리 페이지로 이동
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="messaging" className="space-y-6">
            <MessagingTab />
          </TabsContent>

          <TabsContent value="monitoring" className="space-y-6">
            <MonitoringTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}