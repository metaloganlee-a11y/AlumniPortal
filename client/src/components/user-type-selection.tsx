import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { User, GraduationCap, Building, Shield, Users, ArrowLeft } from 'lucide-react';

interface UserTypeSelectionProps {
  kakaoUserInfo: any;
  onBack: () => void;
}

export function UserTypeSelection({ kakaoUserInfo, onBack }: UserTypeSelectionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('');
  const { login } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const userTypes = [
    {
      type: 'student',
      label: '재학생',
      description: '현재 전주공업고등학교에 재학 중인 학생',
      icon: <User className="w-6 h-6" />,
      color: 'bg-blue-500',
      benefits: ['학업 지원', '진로 상담', '멘토링 프로그램', '인턴십 정보']
    },
    {
      type: 'graduate',
      label: '졸업생',
      description: '전주공업고등학교 졸업생',
      icon: <GraduationCap className="w-6 h-6" />,
      color: 'bg-green-500',
      benefits: ['취업 정보', '동문 네트워크', '경력 관리', 'AI 이력서 분석']
    },
    {
      type: 'teacher',
      label: '교사',
      description: '전주공업고등학교 교사 및 교직원',
      icon: <Users className="w-6 h-6" />,
      color: 'bg-purple-500',
      benefits: ['학생 관리', '진로 상담 도구', '교육 자료', '성과 분석']
    },
    {
      type: 'company',
      label: '기업',
      description: '채용 및 산학협력을 위한 기업 담당자',
      icon: <Building className="w-6 h-6" />,
      color: 'bg-orange-500',
      benefits: ['인재 채용', '구인 공고', '산학협력', '인재풀 관리']
    },
    {
      type: 'admin',
      label: '관리자',
      description: '시스템 관리자 및 운영진',
      icon: <Shield className="w-6 h-6" />,
      color: 'bg-red-500',
      benefits: ['통합 관리', '사용자 관리', '시스템 설정', '통계 분석']
    }
  ];

  const handleUserTypeSelect = async (userType: string) => {
    if (!userType) return;
    
    setIsLoading(true);
    try {
      // 2차 로그인: useAuth의 login 메서드를 사용하여 통합 처리
      await login(kakaoUserInfo, userType);
      
      toast({
        title: '로그인 완료',
        description: `${getUserTypeLabel(userType)} 계정으로 로그인되었습니다.`,
      });

      // 사용자 타입별 대시보드로 이동
      redirectToDashboard(userType);
    } catch (error) {
      toast({
        title: '로그인 실패',
        description: '사용자 타입 선택 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const redirectToDashboard = (userType: string) => {
    setTimeout(() => {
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
    }, 1000);
  };

  const getUserTypeLabel = (type: string) => {
    const userType = userTypes.find(t => t.type === type);
    return userType?.label || type;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4" data-testid="user-type-selection-page">
      <Card className="w-full max-w-4xl" data-testid="user-type-selection-card">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="relative flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                <i className="fas fa-bridge text-white text-lg" aria-hidden="true"></i>
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <i className="fas fa-star text-white text-xs" aria-hidden="true"></i>
              </div>
            </div>
            <div className="ml-3 text-left">
              <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                DREAM BRIDGE
              </div>
              <div className="text-xs text-muted-foreground -mt-1">
                전주공업고등학교 졸업생 네트워크
              </div>
            </div>
          </div>
          
          <CardTitle className="text-2xl font-bold text-gray-900">
            사용자 유형 선택
          </CardTitle>
          <CardDescription className="text-gray-600">
            카카오톡 로그인이 완료되었습니다. 귀하의 신분을 선택해주세요.
          </CardDescription>
          
          <div className="mt-4 p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-green-800">
              ✅ 카카오톡 로그인 완료: <strong>{kakaoUserInfo?.properties?.nickname || '사용자'}</strong>
            </p>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {userTypes.map((userType) => (
              <Card
                key={userType.type}
                className={`cursor-pointer transition-all duration-200 hover:shadow-lg border-2 ${
                  selectedType === userType.type 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedType(userType.type)}
                data-testid={`card-user-type-${userType.type}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center mb-3">
                    <div className={`w-10 h-10 rounded-lg ${userType.color} flex items-center justify-center text-white mr-3`}>
                      {userType.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{userType.label}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {selectedType === userType.type ? '선택됨' : '선택'}
                      </Badge>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">
                    {userType.description}
                  </p>
                  
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-gray-700">주요 기능:</p>
                    {userType.benefits.slice(0, 2).map((benefit, index) => (
                      <p key={index} className="text-xs text-gray-600">• {benefit}</p>
                    ))}
                    {userType.benefits.length > 2 && (
                      <p className="text-xs text-gray-500">
                        +{userType.benefits.length - 2}개 더
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={onBack}
              disabled={isLoading}
              className="flex items-center"
              data-testid="button-back-to-kakao"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              카카오 로그인으로 돌아가기
            </Button>
            
            <Button
              onClick={() => handleUserTypeSelect(selectedType)}
              disabled={isLoading || !selectedType}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8"
              data-testid="button-complete-login"
            >
              {isLoading ? '로그인 중...' : '로그인 완료'}
            </Button>
          </div>
          
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
            <h4 className="font-semibold text-yellow-900 mb-2">⚠️ 중요 안내</h4>
            <ul className="text-sm text-yellow-800 space-y-1">
              <li>• 사용자 유형 선택 후에는 해당 유형의 전용 기능을 사용할 수 있습니다.</li>
              <li>• 로그아웃 시 카카오톡 로그인과 유형 선택을 다시 진행해야 합니다.</li>
              <li>• 잘못된 유형을 선택한 경우 로그아웃 후 다시 로그인해주세요.</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}