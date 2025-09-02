import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Bot, Users, GraduationCap, BookOpen, ShieldCheck } from "lucide-react";

export default function ResumeServiceHub() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }

    // 사용자 유형별 자동 리다이렉트
    switch (user?.userType) {
      case 'student':
      case 'graduate':
        setLocation('/resume-management');
        break;
      case 'teacher':
        setLocation('/teacher-resume-review');
        break;
      case 'admin':
      case 'company':
      default:
        setLocation('/ai-resume-review');
        break;
    }
  }, [isAuthenticated, user, setLocation]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>로그인이 필요합니다</CardTitle>
            <CardDescription>
              이력서 첨삭 서비스를 이용하시려면 로그인해주세요.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => setLocation('/login')} 
              className="w-full"
              data-testid="button-login"
            >
              로그인하기
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4">
      <div className="max-w-4xl mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4" data-testid="text-title">
            이력서 첨삭 서비스
          </h1>
          <p className="text-lg text-gray-600" data-testid="text-description">
            AI와 전문가의 도움으로 완벽한 이력서를 만들어보세요
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* 학생/졸업생용 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="w-8 h-8 text-blue-600" />
              </div>
              <CardTitle className="text-lg">이력서 관리</CardTitle>
              <CardDescription>학생/졸업생 전용</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2 mb-6">
                <li>• 이력서 작성 및 수정</li>
                <li>• 첨삭 신청 및 현황 조회</li>
                <li>• 진로별 맞춤 가이드</li>
              </ul>
              <Button 
                onClick={() => setLocation('/resume-management')}
                className="w-full"
                data-testid="button-resume-management"
              >
                <FileText className="w-4 h-4 mr-2" />
                이력서 관리
              </Button>
            </CardContent>
          </Card>

          {/* 교사용 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-lg">첨삭 관리</CardTitle>
              <CardDescription>교사 전용</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2 mb-6">
                <li>• 첨삭 요청 확인 및 배정</li>
                <li>• 전문적인 피드백 제공</li>
                <li>• 학생 진로 지도</li>
              </ul>
              <Button 
                onClick={() => setLocation('/teacher-resume-review')}
                className="w-full"
                data-testid="button-teacher-review"
              >
                <BookOpen className="w-4 h-4 mr-2" />
                첨삭 관리
              </Button>
            </CardContent>
          </Card>

          {/* AI 분석 */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-purple-600" />
              </div>
              <CardTitle className="text-lg">AI 분석</CardTitle>
              <CardDescription>모든 사용자</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2 mb-6">
                <li>• 즉시 AI 이력서 분석</li>
                <li>• 섹션별 점수 및 피드백</li>
                <li>• 키워드 및 업계 적합도</li>
              </ul>
              <Button 
                onClick={() => setLocation('/ai-resume-review')}
                className="w-full"
                data-testid="button-ai-review"
              >
                <Bot className="w-4 h-4 mr-2" />
                AI 분석
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center text-blue-900">
              <ShieldCheck className="w-5 h-5 mr-2" />
              드림브릿지 이력서 첨삭 서비스 특징
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-blue-800 mb-2">🎯 개인 맞춤형 서비스</h4>
                <p className="text-sm text-blue-700">
                  전공별, 진로별 특성을 고려한 맞춤형 이력서 첨삭 제공
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-blue-800 mb-2">🤖 AI + 전문가 결합</h4>
                <p className="text-sm text-blue-700">
                  AI의 객관적 분석과 교사의 전문적 피드백을 동시에
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-blue-800 mb-2">⚡ 신속한 피드백</h4>
                <p className="text-sm text-blue-700">
                  AI 분석은 즉시, 전문가 첨삭은 최대 3일 내 완료
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-blue-800 mb-2">📈 지속적 개선</h4>
                <p className="text-sm text-blue-700">
                  여러 차례 첨삭을 통한 단계적 이력서 완성도 향상
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}