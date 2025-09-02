import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { MessageCircle, User, GraduationCap, Building, Shield, LogIn, Smartphone, Zap, Home, Users } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { Link } from 'wouter';

export function KakaoLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedUserType, setSelectedUserType] = useState('student');
  const { login, refreshUser } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const userTypes = [
    { type: 'student', label: '재학생', color: 'bg-blue-500', icon: <User className="w-4 h-4" /> },
    { type: 'graduate', label: '졸업생', color: 'bg-green-500', icon: <GraduationCap className="w-4 h-4" /> },
    { type: 'teacher', label: '교사', color: 'bg-purple-500', icon: <Users className="w-4 h-4" /> },
    { type: 'company', label: '기업', color: 'bg-orange-500', icon: <Building className="w-4 h-4" /> },
    { type: 'admin', label: '관리자', color: 'bg-red-500', icon: <Shield className="w-4 h-4" /> }
  ];

  const testAccounts = [
    { type: 'student', label: '재학생', color: 'bg-blue-500' },
    { type: 'graduate', label: '졸업생', color: 'bg-green-500' },
    { type: 'teacher', label: '교사', color: 'bg-purple-500' },
    { type: 'company', label: '기업', color: 'bg-orange-500' },
    { type: 'admin', label: '관리자', color: 'bg-red-500' }
  ];

  const handleKakaoLogin = async () => {
    setIsLoading(true);
    try {
      // 실제 구현에서는 Kakao JavaScript SDK를 사용
      // 여기서는 시뮬레이션으로 구현
      const simulatedUserInfo = {
        id: Math.floor(Math.random() * 1000000),
        properties: {
          nickname: '드림브릿지 사용자',
          profile_image: null,
        },
        kakao_account: {
          email: `user${Math.floor(Math.random() * 1000000)}@dreambridge.com`,
        },
        userType: selectedUserType // 선택된 사용자 타입 포함
      };

      // 카카오 로그인과 동시에 사용자 타입으로 바로 로그인 처리
      await login(simulatedUserInfo, selectedUserType);
      
      toast({
        title: '카카오톡 로그인 성공',
        description: `${getUserTypeLabel(selectedUserType)} 계정으로 로그인되었습니다!`,
      });
      
      // 사용자 타입별 대시보드로 이동
      setTimeout(() => {
        redirectToDashboard(selectedUserType);
      }, 1000);
    } catch (error) {
      toast({
        title: '카카오톡 로그인 실패',
        description: '로그인 중 오류가 발생했습니다. 다시 시도해주세요.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 특정 테스트 계정으로 로그인 및 대시보드 이동
  const handleTestAccountLogin = async (userType: string) => {
    setIsLoading(true);
    try {
      const res = await apiRequest('/api/auth/dev-login', {
        method: 'POST',
        body: JSON.stringify({ userType })
      });
      
      await refreshUser();
      
      toast({
        title: '테스트 로그인 성공',
        description: `${getUserTypeLabel(userType)} 계정으로 로그인되었습니다.`,
      });
      
      // 사용자 타입별 대시보드로 이동
      setTimeout(() => {
        redirectToDashboard(userType);
      }, 1000);
    } catch (error) {
      toast({
        title: '테스트 로그인 실패',
        description: '로그인 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 수동 테스트 로그인
  const handleManualTestLogin = async () => {
    setIsLoading(true);
    try {
      const res = await apiRequest('/api/auth/test-login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      
      await refreshUser();
      
      toast({
        title: '로그인 성공',
        description: '테스트 계정으로 로그인되었습니다.',
      });
      
      // 로그인 후 대시보드로 이동
      setTimeout(() => {
        setLocation('/dashboard');
      }, 1000);
    } catch (error) {
      toast({
        title: '로그인 실패',
        description: '아이디 또는 비밀번호가 잘못되었습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const redirectToDashboard = (userType: string) => {
    switch (userType) {
      case 'student':
        setLocation('/dashboard/student');
        break;
      case 'graduate':
        setLocation('/dashboard/graduate');
        break;
      case 'teacher':
        setLocation('/dashboard/teacher');
        break;
      case 'company':
        setLocation('/dashboard/company');
        break;
      case 'admin':
        setLocation('/dashboard/admin');
        break;
      default:
        setLocation('/dashboard');
    }
  };

  const getUserTypeLabel = (type: string) => {
    const userType = userTypes.find(t => t.type === type);
    return userType?.label || type;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4" data-testid="login-page">
      <Card className="w-full max-w-md" data-testid="login-card">
        <CardHeader className="text-center">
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
                <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  DREAM BRIDGE
                </div>
                <div className="text-xs text-muted-foreground -mt-1">
                  전주공업고등학교 졸업생 네트워크
                </div>
              </div>
            </div>
          </Link>
          <CardTitle className="text-2xl font-bold text-gray-900">
            드림브릿지 로그인
          </CardTitle>
          <CardDescription className="text-gray-600">
            전주공업고등학교 졸업생 네트워크 플랫폼
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="kakao" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="kakao" className="flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                카카오톡
              </TabsTrigger>
              <TabsTrigger value="test" className="flex items-center gap-2">
                <LogIn className="w-4 h-4" />
                테스트
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="kakao" className="space-y-4">
              {/* 사용자 타입 선택 */}
              <div className="mb-4">
                <Label className="text-sm font-medium text-gray-700 mb-3 block">
                  사용자 유형을 선택하세요
                </Label>
                <div className="grid grid-cols-1 gap-2">
                  {userTypes.map((userType) => (
                    <div key={userType.type} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id={userType.type}
                        name="userType"
                        value={userType.type}
                        checked={selectedUserType === userType.type}
                        onChange={(e) => setSelectedUserType(e.target.value)}
                        className="text-blue-600"
                        data-testid={`radio-user-type-${userType.type}`}
                      />
                      <label
                        htmlFor={userType.type}
                        className="flex items-center space-x-2 text-sm text-gray-700 cursor-pointer"
                      >
                        <div className={`w-6 h-6 rounded ${userType.color} flex items-center justify-center text-white text-xs`}>
                          {userType.icon}
                        </div>
                        <span>{userType.label}</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleKakaoLogin}
                disabled={isLoading}
                className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-medium py-3 rounded-lg"
                data-testid="button-kakao-login"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                {isLoading ? '로그인 중...' : '카카오톡으로 로그인'}
              </Button>
              
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2 flex items-center">
                  <Smartphone className="w-4 h-4 mr-2" />
                  실시간 알림 서비스
                </h4>
                <p className="text-sm text-blue-800">
                  카카오톡 로그인 시 졸업생과 재학생에게 맞춤형 정보를 실시간으로 알려드립니다.
                </p>
                <ul className="text-xs text-blue-700 mt-2 space-y-1">
                  <li>• 오전 10시, 오후 5시 정기 알림</li>
                  <li>• AI 맞춤 채용정보 및 교육프로그램</li>
                  <li>• 관심 콘텐츠 북마크 자동 알림</li>
                </ul>
              </div>
            </TabsContent>

            <TabsContent value="test" className="space-y-4">
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900 text-sm">🎯 관리자 페이지 바로 접속</h4>
                <p className="text-xs text-gray-600">각 버튼을 클릭하면 해당 관리자 페이지로 바로 이동합니다</p>
                <div className="grid grid-cols-1 gap-2">
                  {testAccounts.map((account) => (
                    <Button
                      key={account.type}
                      onClick={() => handleTestAccountLogin(account.type)}
                      disabled={isLoading}
                      variant="outline"
                      className="w-full justify-start hover:bg-gray-50 transition-colors"
                      data-testid={`button-test-${account.type}`}
                    >
                      <div className="flex items-center w-full">
                        <div className={`w-3 h-3 rounded-full ${account.color} mr-3`} />
                        <span className="flex-1 text-left font-medium">{account.label} 관리자</span>
                        <Badge variant="secondary" className="text-xs bg-gray-100">
                          바로 접속
                        </Badge>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900 text-sm">수동 로그인</h4>
                <div className="space-y-2">
                  <div>
                    <Label htmlFor="username" className="text-sm">아이디</Label>
                    <Input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="테스트 계정 입력 (예: student)"
                      className="mt-1"
                      data-testid="input-username"
                    />
                  </div>
                  <div>
                    <Label htmlFor="password" className="text-sm">비밀번호</Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="비밀번호 입력"
                      className="mt-1"
                      data-testid="input-password"
                    />
                  </div>
                  <Button
                    onClick={handleManualTestLogin}
                    disabled={isLoading || !username || !password}
                    className="w-full"
                    data-testid="button-manual-login"
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    {isLoading ? '로그인 중...' : '로그인'}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6 border-t pt-4">
            <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
              <Zap className="w-4 h-4 mr-2 text-blue-600" />
              드림브릿지 주요 서비스
            </h4>
            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
              <div>✓ 취업 정보</div>
              <div>✓ 동문 네트워킹</div>
              <div>✓ 진로 상담</div>
              <div>✓ 평생 교육</div>
              <div>✓ 경력 관리</div>
              <div>✓ AI 추천</div>
              <div>✓ 창업 지원</div>
              <div>✓ 글로벌 프로그램</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}