import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { MessageCircle, User, GraduationCap, Building, Shield } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

export function KakaoLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUserType, setSelectedUserType] = useState('student');
  const { login, refreshUser } = useAuth();
  const { toast } = useToast();

  const handleKakaoLogin = async () => {
    setIsLoading(true);
    try {
      // 실제 구현에서는 Kakao JavaScript SDK를 사용
      // 여기서는 시뮬레이션으로 구현
      const simulatedUserInfo = {
        id: Math.floor(Math.random() * 1000000),
        properties: {
          nickname: '김꿈틀',
          profile_image: null,
        },
        kakao_account: {
          email: 'test@example.com',
        },
      };

      await login(simulatedUserInfo);
      
      toast({
        title: '로그인 성공',
        description: '카카오톡 로그인이 완료되었습니다.',
      });
    } catch (error) {
      toast({
        title: '로그인 실패',
        description: '로그인 중 오류가 발생했습니다. 다시 시도해주세요.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDevLogin = async () => {
    setIsLoading(true);
    try {
      const res = await apiRequest('POST', '/api/auth/dev-login', {
        userType: selectedUserType
      });
      
      if (res.ok) {
        await refreshUser();
        toast({
          title: '개발 로그인 성공',
          description: `${selectedUserType} 계정으로 로그인되었습니다.`,
        });
      } else {
        throw new Error('Dev login failed');
      }
    } catch (error) {
      toast({
        title: '개발 로그인 실패',
        description: '개발 로그인 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getUserTypeIcon = (type: string) => {
    switch (type) {
      case 'student': return <User className="w-4 h-4" />;
      case 'graduate': return <GraduationCap className="w-4 h-4" />;
      case 'teacher': return <User className="w-4 h-4" />;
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4" data-testid="login-page">
      <Card className="w-full max-w-md" data-testid="login-card">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <span className="text-white font-bold text-xl">꿈</span>
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            꿈틀 로그인
          </CardTitle>
          <CardDescription className="text-gray-600">
            전주공업고등학교 졸업생 네트워크 플랫폼
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={handleKakaoLogin}
            disabled={isLoading}
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-medium py-3 rounded-lg"
            data-testid="button-kakao-login"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            {isLoading ? '로그인 중...' : '카카오톡으로 로그인'}
          </Button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-muted-foreground">
                개발 테스트
              </span>
            </div>
          </div>

          <div className="space-y-3">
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
          
          <div className="text-center text-sm text-gray-500">
            <p>카카오톡 계정으로 간편하게 로그인하고</p>
            <p>동문 네트워크에 참여하세요!</p>
          </div>

          <div className="mt-6 border-t pt-4">
            <h4 className="font-semibold text-gray-900 mb-2">주요 서비스</h4>
            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
              <div>✓ 취업 정보</div>
              <div>✓ 동문 네트워킹</div>
              <div>✓ 진로 상담</div>
              <div>✓ 평생 교육</div>
              <div>✓ 경력 관리</div>
              <div>✓ AI 추천</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}