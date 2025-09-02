import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, LogIn, UserPlus, ArrowRight, Lock } from "lucide-react";
import Navigation from "@/components/navigation";

interface LoginRequiredProps {
  children: React.ReactNode;
  requiredUserTypes?: string[];
  message?: string;
}

function LoginRequiredPage({ requiredUserTypes, message }: { requiredUserTypes?: string[]; message?: string }) {
  const typeLabels = {
    student: '재학생',
    graduate: '졸업생', 
    teacher: '교사',
    company: '기업',
    admin: '관리자'
  };

  const requiredTypeLabels = requiredUserTypes?.map(type => typeLabels[type as keyof typeof typeLabels]).join(', ');

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md mx-auto shadow-xl border-0">
          <CardHeader className="text-center pb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mb-4 mx-auto shadow-lg">
              <Lock className="h-10 w-10 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-800">
              로그인이 필요합니다
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="text-center">
              <p className="text-gray-600 mb-4">
                {message || "이 페이지는 로그인한 사용자만 이용할 수 있습니다."}
              </p>
              
              {requiredUserTypes && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-center mb-2">
                    <Shield className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-sm font-medium text-blue-800">접근 권한</span>
                  </div>
                  <p className="text-sm text-blue-700">
                    이 페이지는 <strong>{requiredTypeLabels}</strong>만 접근할 수 있습니다.
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Link href="/login" className="block">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium py-3" data-testid="button-login">
                  <LogIn className="w-5 h-5 mr-2" />
                  로그인하기
                </Button>
              </Link>

              <div className="text-center">
                <p className="text-sm text-gray-500 mb-3">
                  아직 계정이 없으신가요?
                </p>
                
                <div className="space-y-2">
                  <Link href="/graduate-registration" className="block">
                    <Button variant="outline" className="w-full border-blue-200 text-blue-600 hover:bg-blue-50" data-testid="button-graduate-register">
                      <UserPlus className="w-4 h-4 mr-2" />
                      졸업생으로 가입하기
                      <ArrowRight className="w-4 h-4 ml-auto" />
                    </Button>
                  </Link>
                  
                  <Link href="/company-registration" className="block">
                    <Button variant="outline" className="w-full border-green-200 text-green-600 hover:bg-green-50" data-testid="button-company-register">
                      <UserPlus className="w-4 h-4 mr-2" />
                      기업으로 가입하기
                      <ArrowRight className="w-4 h-4 ml-auto" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <div className="text-center pt-4 border-t border-gray-200">
              <Link href="/landing" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">
                메인페이지로 돌아가기
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export function LoginRequired({ children, requiredUserTypes, message }: LoginRequiredProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginRequiredPage requiredUserTypes={requiredUserTypes} message={message} />;
  }

  if (requiredUserTypes && !requiredUserTypes.includes(user.userType)) {
    return (
      <LoginRequiredPage 
        requiredUserTypes={requiredUserTypes} 
        message={`이 페이지는 ${requiredUserTypes.map(type => {
          const typeLabels = { student: '재학생', graduate: '졸업생', teacher: '교사', company: '기업', admin: '관리자' };
          return typeLabels[type as keyof typeof typeLabels];
        }).join(', ')}만 접근할 수 있습니다.`}
      />
    );
  }

  return <>{children}</>;
}

export default LoginRequired;