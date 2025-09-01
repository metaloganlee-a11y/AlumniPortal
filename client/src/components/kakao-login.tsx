import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { MessageCircle } from 'lucide-react';

export function KakaoLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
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