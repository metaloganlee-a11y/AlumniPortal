import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Award, 
  Calendar, 
  Search, 
  Shield, 
  CheckCircle, 
  XCircle,
  AlertTriangle,
  Home,
  RefreshCw
} from 'lucide-react';

export default function VerifyCertificate() {
  const [location] = useLocation();
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // URL에서 검증 코드 추출
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codeFromUrl = params.get('code');
    if (codeFromUrl) {
      setVerificationCode(codeFromUrl);
      handleVerifyCertificate(codeFromUrl);
    }
  }, [location]);

  const handleVerifyCertificate = async (code?: string) => {
    const codeToVerify = code || verificationCode;
    if (!codeToVerify.trim()) return;
    
    setIsVerifying(true);
    setHasSearched(true);
    try {
      const response = await fetch(`/api/verify-certificate/${codeToVerify.trim()}`);
      const data = await response.json();
      
      if (data.success) {
        setVerificationResult({ ...data.data, verified: true });
      } else {
        setVerificationResult({ 
          error: data.error || '수료증을 찾을 수 없습니다.', 
          verified: false 
        });
      }
    } catch (error) {
      setVerificationResult({ 
        error: '검증 중 오류가 발생했습니다. 네트워크 연결을 확인해주세요.', 
        verified: false 
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      course_completion: '과정 수료',
      event_attendance: '행사 참석',
      skill_certification: '기술 인증',
      achievement: '성과 인정',
      custom: '사용자 정의',
    };
    return labels[type] || type;
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { label: string; className: string; icon: any }> = {
      issued: {
        label: '유효',
        className: 'bg-green-100 text-green-800 border-green-300',
        icon: CheckCircle,
      },
      revoked: {
        label: '폐기됨',
        className: 'bg-red-100 text-red-800 border-red-300',
        icon: XCircle,
      },
      expired: {
        label: '만료됨',
        className: 'bg-gray-100 text-gray-800 border-gray-300',
        icon: AlertTriangle,
      },
    };
    
    const { label, className, icon: Icon } = config[status] || config.issued;

    return (
      <Badge className={`${className} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    );
  };

  const handleReset = () => {
    setVerificationCode('');
    setVerificationResult(null);
    setHasSearched(false);
    // URL에서 code 파라미터 제거
    const url = new URL(window.location.href);
    url.searchParams.delete('code');
    window.history.replaceState({}, '', url.toString());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto p-6 space-y-8" data-testid="verify-certificate-page">
        {/* 헤더 */}
        <div className="text-center space-y-4 pt-8">
          <div className="flex items-center justify-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
              <Shield className="h-8 w-8 text-blue-600" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              수료증 검증
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-lg">
            전주공업고등학교에서 발급한 수료증의 진위를 확인하세요. 
            검증 코드를 입력하여 수료증이 정식으로 발급된 것인지 확인할 수 있습니다.
          </p>
        </div>

        {/* 검증 입력 */}
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Search className="h-5 w-5" />
                검증 코드 입력
              </CardTitle>
              <CardDescription>
                수료증에 기재된 검증 코드를 입력해주세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <Input
                  placeholder="예: ABC123DEF456"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.toUpperCase())}
                  className="text-center font-mono text-lg tracking-wider"
                  data-testid="input-verification-code"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleVerifyCertificate();
                    }
                  }}
                />
                <Button 
                  onClick={() => handleVerifyCertificate()}
                  disabled={!verificationCode.trim() || isVerifying}
                  size="lg"
                  data-testid="button-verify"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      검증 중...
                    </>
                  ) : (
                    <>
                      <Shield className="h-4 w-4 mr-2" />
                      검증
                    </>
                  )}
                </Button>
              </div>
              
              {hasSearched && (
                <div className="text-center">
                  <Button 
                    variant="outline" 
                    onClick={handleReset}
                    data-testid="button-reset"
                  >
                    다시 검색
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 검증 결과 */}
        {verificationResult && (
          <div className="max-w-4xl mx-auto">
            {verificationResult.verified ? (
              /* 검증 성공 */
              <Card className="shadow-xl border-green-200 bg-green-50/50 dark:bg-green-900/10">
                <CardContent className="pt-6">
                  <div className="text-center space-y-6">
                    {/* 성공 아이콘 */}
                    <div className="flex justify-center">
                      <div className="p-4 bg-green-100 dark:bg-green-900/30 rounded-full">
                        <CheckCircle className="h-12 w-12 text-green-600" />
                      </div>
                    </div>

                    {/* 성공 메시지 */}
                    <div>
                      <h2 className="text-2xl font-bold text-green-800 dark:text-green-400 mb-2">
                        ✅ 유효한 수료증입니다
                      </h2>
                      <p className="text-green-700 dark:text-green-300">
                        이 수료증은 전주공업고등학교에서 정식으로 발급된 것입니다.
                      </p>
                    </div>

                    {/* 수료증 정보 */}
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg border shadow-sm">
                      <div className="text-center space-y-6">
                        <div className="flex items-center justify-center gap-3">
                          <Award className="h-8 w-8 text-blue-600" />
                          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                            {verificationResult.title}
                          </h3>
                        </div>
                        
                        <div className="space-y-3">
                          <p className="text-xl text-gray-700 dark:text-gray-300">
                            <strong>{verificationResult.recipientName}</strong>님께 수여함
                          </p>
                          
                          <div className="flex items-center justify-center gap-4">
                            <Badge variant="secondary" className="text-sm px-3 py-1">
                              {getTypeLabel(verificationResult.type)}
                            </Badge>
                            {getStatusBadge(verificationResult.status)}
                          </div>
                        </div>

                        {verificationResult.description && (
                          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                            {verificationResult.description}
                          </p>
                        )}

                        {/* 세부 정보 */}
                        <div className="grid gap-6 md:grid-cols-2 text-left">
                          <div className="space-y-3">
                            <h4 className="font-semibold text-gray-900 dark:text-white text-center">
                              수료증 정보
                            </h4>
                            <div className="space-y-2 text-sm bg-gray-50 dark:bg-gray-700 p-4 rounded">
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">번호:</span>
                                <span className="font-mono text-gray-900 dark:text-white">
                                  {verificationResult.certificateNumber}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">발급일:</span>
                                <span className="text-gray-900 dark:text-white">
                                  {new Date(verificationResult.issueDate).toLocaleDateString('ko-KR', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </span>
                              </div>
                              {verificationResult.expirationDate && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">만료일:</span>
                                  <span className="text-gray-900 dark:text-white">
                                    {new Date(verificationResult.expirationDate).toLocaleDateString('ko-KR', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric'
                                    })}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <h4 className="font-semibold text-gray-900 dark:text-white text-center">
                              검증 정보
                            </h4>
                            <div className="space-y-2 text-sm bg-gray-50 dark:bg-gray-700 p-4 rounded">
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">검증 시간:</span>
                                <span className="text-gray-900 dark:text-white">
                                  {new Date().toLocaleString('ko-KR')}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">발급 기관:</span>
                                <span className="text-gray-900 dark:text-white">
                                  전주공업고등학교
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">검증 상태:</span>
                                <span className="text-green-600 font-semibold">
                                  정상 확인됨
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              /* 검증 실패 */
              <Card className="shadow-xl border-red-200 bg-red-50/50 dark:bg-red-900/10">
                <CardContent className="pt-6">
                  <div className="text-center space-y-6">
                    {/* 실패 아이콘 */}
                    <div className="flex justify-center">
                      <div className="p-4 bg-red-100 dark:bg-red-900/30 rounded-full">
                        <XCircle className="h-12 w-12 text-red-600" />
                      </div>
                    </div>

                    {/* 실패 메시지 */}
                    <div>
                      <h2 className="text-2xl font-bold text-red-800 dark:text-red-400 mb-2">
                        ❌ 수료증을 찾을 수 없습니다
                      </h2>
                      <p className="text-red-700 dark:text-red-300 mb-4">
                        {verificationResult.error}
                      </p>
                      
                      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border">
                        <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">
                          가능한 원인:
                        </h3>
                        <ul className="text-left text-sm text-gray-600 dark:text-gray-400 space-y-2">
                          <li>• 검증 코드가 잘못 입력되었습니다</li>
                          <li>• 수료증이 폐기되었거나 만료되었습니다</li>
                          <li>• 위조된 수료증일 가능성이 있습니다</li>
                          <li>• 시스템 오류가 발생했습니다</li>
                        </ul>
                        
                        <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded">
                          <p className="text-sm text-yellow-800 dark:text-yellow-300">
                            <strong>주의:</strong> 검증되지 않은 수료증은 공식 문서로 인정되지 않습니다. 
                            정확한 검증 코드를 다시 확인해주세요.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* 하단 안내 */}
        <div className="text-center space-y-4">
          <div className="max-w-3xl mx-auto">
            <Card className="bg-blue-50/50 dark:bg-blue-900/10 border-blue-200">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full flex-shrink-0">
                    <Shield className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-blue-900 dark:text-blue-400 mb-2">
                      수료증 검증 안내
                    </h3>
                    <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
                      <li>• 검증 코드는 각 수료증마다 고유하게 부여됩니다</li>
                      <li>• 모든 검증 과정은 실시간으로 기록됩니다</li>
                      <li>• 위조나 변조된 수료증은 검증되지 않습니다</li>
                      <li>• 문의사항이 있으시면 학교로 연락해주세요</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Button 
            variant="outline" 
            onClick={() => window.location.href = '/'}
            className="mt-6"
            data-testid="button-home"
          >
            <Home className="h-4 w-4 mr-2" />
            홈으로 돌아가기
          </Button>
        </div>
      </div>
    </div>
  );
}