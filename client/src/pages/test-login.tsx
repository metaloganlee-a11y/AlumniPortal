import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { User, GraduationCap, Building, Shield, BookOpen, LogIn, LogOut, Home } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { Link } from 'wouter';

export default function TestLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUserType, setSelectedUserType] = useState('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { user, refreshUser, logout } = useAuth();
  const { toast } = useToast();

  const handleSimpleLogin = async () => {
    setIsLoading(true);
    try {
      const res = await apiRequest('/api/auth/dev-login', {
        method: 'POST',
        body: JSON.stringify({
          userType: username === 'admin' ? 'admin' : selectedUserType
        })
      });
      
      const data = await res.json();
      if (data.success) {
        await refreshUser();
        toast({
          title: '로그인 성공',
          description: `${getUserTypeLabel(username === 'admin' ? 'admin' : selectedUserType)} 계정으로 로그인되었습니다.`,
        });
      } else {
        throw new Error(data.error || '로그인 실패');
      }
    } catch (error: any) {
      toast({
        title: '로그인 실패',
        description: error.message || '로그인 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDevLogin = async () => {
    setIsLoading(true);
    try {
      const res = await apiRequest('/api/auth/dev-login', {
        method: 'POST',
        body: JSON.stringify({
          userType: selectedUserType
        })
      });
      
      const data = await res.json();
      if (data.success) {
        await refreshUser();
        toast({
          title: '테스트 로그인 성공',
          description: `${getUserTypeLabel(selectedUserType)} 계정으로 로그인되었습니다.`,
        });
      } else {
        throw new Error(data.error || 'Dev login failed');
      }
    } catch (error: any) {
      toast({
        title: '테스트 로그인 실패',
        description: error.message || '테스트 로그인 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: '로그아웃 완료',
        description: '성공적으로 로그아웃되었습니다.',
      });
    } catch (error) {
      toast({
        title: '로그아웃 실패',
        description: '로그아웃 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    }
  };

  const getUserTypeIcon = (type: string) => {
    switch (type) {
      case 'student': return <User className="w-4 h-4" />;
      case 'graduate': return <GraduationCap className="w-4 h-4" />;
      case 'teacher': return <BookOpen className="w-4 h-4" />;
      case 'company': return <Building className="w-4 h-4" />;
      case 'admin': return <Shield className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  const getUserTypeLabel = (type: string) => {
    switch (type) {
      case 'student': return '재학생';
      case 'graduate': return '졸업생';
      case 'teacher': return '교사';
      case 'company': return '기업';
      case 'admin': return '관리자';
      default: return type;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" data-testid="test-login-page">
      <div className="w-full max-w-4xl space-y-6">
        {/* Header */}
        <div className="text-center">
          <Link href="/" className="inline-block" data-testid="logo-home-link">
            <div className="flex items-center space-x-3 mb-4 hover:opacity-80 transition-opacity">
              <div className="relative flex-shrink-0">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                  <i className="fas fa-bridge text-white text-lg" aria-hidden="true"></i>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 lg:w-5 lg:h-5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                  <i className="fas fa-star text-white text-xs" aria-hidden="true"></i>
                </div>
              </div>
              <div className="text-left">
                <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  DREAM BRIDGE
                </div>
                <div className="text-xs text-muted-foreground -mt-1">
                  전주공업고등학교 졸업생 네트워크
                </div>
              </div>
            </div>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">드림브릿지 개발 테스트</h1>
          <p className="text-gray-600">전주공업고등학교 졸업생 네트워크 플랫폼 개발 환경</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Login Section */}
          <Card data-testid="login-section">
            <CardHeader>
              <CardTitle className="flex items-center">
                <LogIn className="w-5 h-5 mr-2" />
                테스트 로그인
              </CardTitle>
              <CardDescription>
                개발 환경에서 다양한 사용자 유형으로 로그인하여 기능을 테스트하세요.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!user ? (
                <>
                  {/* Simple Login Form */}
                  <div className="space-y-3 p-4 border rounded-lg bg-blue-50">
                    <h3 className="font-medium text-blue-900">간편 로그인</h3>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="username">사용자명</Label>
                        <Input
                          id="username"
                          type="text"
                          placeholder="test"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          data-testid="input-username"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password">비밀번호</Label>
                        <Input
                          id="password"
                          type="password"
                          placeholder="test"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          data-testid="input-password"
                        />
                      </div>
                      <Button
                        onClick={handleSimpleLogin}
                        disabled={isLoading || !username || !password}
                        className="w-full"
                        data-testid="button-simple-login"
                      >
                        <LogIn className="w-4 h-4 mr-2" />
                        {isLoading ? '로그인 중...' : '로그인'}
                      </Button>
                    </div>
                    <p className="text-xs text-blue-700">
                      관리자 테스트: <code>admin</code> / <code>admin</code><br/>
                      기타 테스트: <code>student</code> / <code>student</code> (재학생), <code>teacher</code> / <code>teacher</code> (교사), <code>company</code> / <code>company</code> (기업)
                    </p>
                  </div>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-2 text-muted-foreground">
                        또는
                      </span>
                    </div>
                  </div>

                  {/* Role-based Test Login */}
                  <div className="space-y-3">
                    <h3 className="font-medium text-gray-900">역할별 테스트 로그인</h3>
                    <Select value={selectedUserType} onValueChange={setSelectedUserType}>
                      <SelectTrigger data-testid="select-user-type">
                        <SelectValue placeholder="사용자 유형 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">
                          <div className="flex items-center">
                            {getUserTypeIcon('student')}
                            <span className="ml-2">재학생</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="graduate">
                          <div className="flex items-center">
                            {getUserTypeIcon('graduate')}
                            <span className="ml-2">졸업생</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="teacher">
                          <div className="flex items-center">
                            {getUserTypeIcon('teacher')}
                            <span className="ml-2">교사</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="company">
                          <div className="flex items-center">
                            {getUserTypeIcon('company')}
                            <span className="ml-2">기업</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="admin">
                          <div className="flex items-center">
                            {getUserTypeIcon('admin')}
                            <span className="ml-2">관리자</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Button
                      onClick={handleDevLogin}
                      disabled={isLoading}
                      variant="outline"
                      className="w-full"
                      data-testid="button-dev-login"
                    >
                      {getUserTypeIcon(selectedUserType)}
                      <span className="ml-2">
                        {isLoading ? '로그인 중...' : `${getUserTypeLabel(selectedUserType)}으로 테스트 로그인`}
                      </span>
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                        {getUserTypeIcon(user.userType)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-green-900">{user.name}</h3>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-green-700 border-green-300">
                            {getUserTypeLabel(user.userType)}
                          </Badge>
                          <span className="text-sm text-green-700">{user.email}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Button asChild className="w-full">
                      <Link href="/dashboard">
                        대시보드 바로가기
                      </Link>
                    </Button>
                    
                    <Button
                      onClick={handleLogout}
                      variant="outline"
                      className="w-full"
                      data-testid="button-logout"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      로그아웃
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Information Section */}
          <Card data-testid="info-section">
            <CardHeader>
              <CardTitle>사용자 유형별 기능</CardTitle>
              <CardDescription>
                각 사용자 유형별로 접근할 수 있는 기능들을 확인하세요.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    {getUserTypeIcon('student')}
                    <span className="font-medium">재학생</span>
                  </div>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 채용정보 조회 및 지원</li>
                    <li>• 동문 네트워킹</li>
                    <li>• 진로상담 신청</li>
                    <li>• 평생교육 프로그램</li>
                    <li>• 경력 관리</li>
                  </ul>
                </div>

                <div className="p-3 border rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    {getUserTypeIcon('graduate')}
                    <span className="font-medium">졸업생</span>
                  </div>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 모든 재학생 기능</li>
                    <li>• 동문 멘토링 제공</li>
                    <li>• 성공 스토리 공유</li>
                    <li>• 글로벌 취업 정보</li>
                  </ul>
                </div>

                <div className="p-3 border rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    {getUserTypeIcon('teacher')}
                    <span className="font-medium">교사</span>
                  </div>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 학생 상담 관리</li>
                    <li>• 진로지도 도구</li>
                    <li>• 취업 현황 모니터링</li>
                    <li>• 교육 프로그램 관리</li>
                  </ul>
                </div>

                <div className="p-3 border rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    {getUserTypeIcon('company')}
                    <span className="font-medium">기업</span>
                  </div>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 채용공고 등록 및 관리</li>
                    <li>• 지원자 관리</li>
                    <li>• 인재 검색</li>
                    <li>• 채용 분석</li>
                  </ul>
                </div>

                <div className="p-3 border rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    {getUserTypeIcon('admin')}
                    <span className="font-medium">관리자</span>
                  </div>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 전체 시스템 관리</li>
                    <li>• 사용자 및 기업 승인</li>
                    <li>• 통계 및 분석</li>
                    <li>• 콘텐츠 관리</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}