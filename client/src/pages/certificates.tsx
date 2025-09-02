import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';
import { 
  Award, 
  Calendar, 
  Download, 
  Search, 
  Shield, 
  FileText,
  CheckCircle,
  ExternalLink
} from 'lucide-react';

export default function Certificates() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCertificate, setSelectedCertificate] = useState<any>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const { user } = useAuth();

  // 내 수료증 조회
  const { data: certificates = [], isLoading } = useQuery({
    queryKey: ['/api/certificates'],
    enabled: !!user,
  });

  // 수료증 검증
  const handleVerifyCertificate = async () => {
    if (!verificationCode.trim()) return;
    
    setIsVerifying(true);
    try {
      const response = await fetch(`/api/verify-certificate/${verificationCode.trim()}`);
      const data = await response.json();
      
      if (data.success) {
        setVerificationResult(data.data);
      } else {
        setVerificationResult({ error: data.error || '수료증을 찾을 수 없습니다.' });
      }
    } catch (error) {
      setVerificationResult({ error: '검증 중 오류가 발생했습니다.' });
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
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      issued: 'default',
      revoked: 'destructive',
      expired: 'secondary',
    };
    
    const labels: Record<string, string> = {
      issued: '유효',
      revoked: '폐기됨',
      expired: '만료됨',
    };

    const colors: Record<string, string> = {
      issued: 'text-green-600 bg-green-50 border-green-200',
      revoked: 'text-red-600 bg-red-50 border-red-200',
      expired: 'text-gray-600 bg-gray-50 border-gray-200',
    };

    return (
      <Badge variant={variants[status] || 'default'} className={colors[status]}>
        {labels[status] || status}
      </Badge>
    );
  };

  const filteredCertificates = certificates.filter((cert: any) =>
    cert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.certificateNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!user) {
    return (
      <div className="container mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold mb-4">로그인이 필요합니다</h1>
        <p className="text-gray-600">수료증을 확인하려면 로그인해주세요.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="certificates-page">
      {/* 헤더 */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <Award className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">내 수료증</h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          취득한 수료증을 확인하고 관리하세요. 수료증의 진위를 검증할 수도 있습니다.
        </p>
      </div>

      {/* 검색 및 검증 */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* 내 수료증 검색 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              수료증 검색
            </CardTitle>
            <CardDescription>
              내 수료증을 검색하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="수료증 제목, 번호 또는 설명으로 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="input-search-certificates"
            />
          </CardContent>
        </Card>

        {/* 수료증 검증 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              수료증 검증
            </CardTitle>
            <CardDescription>
              검증 코드로 수료증의 진위를 확인하세요
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="검증 코드를 입력하세요"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                data-testid="input-verification-code"
              />
              <Button 
                onClick={handleVerifyCertificate}
                disabled={!verificationCode.trim() || isVerifying}
                data-testid="button-verify-certificate"
              >
                {isVerifying ? '검증 중...' : '검증'}
              </Button>
            </div>
            
            {verificationResult && (
              <div className="mt-4 p-4 border rounded-lg">
                {verificationResult.error ? (
                  <div className="text-red-600 flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    {verificationResult.error}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="text-green-600 flex items-center gap-2 font-semibold">
                      <CheckCircle className="h-4 w-4" />
                      유효한 수료증입니다
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p><strong>제목:</strong> {verificationResult.title}</p>
                      <p><strong>수령자:</strong> {verificationResult.recipientName}</p>
                      <p><strong>발급일:</strong> {new Date(verificationResult.issueDate).toLocaleDateString()}</p>
                      <p><strong>상태:</strong> {getStatusBadge(verificationResult.status)}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 수료증 목록 */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <FileText className="h-5 w-5" />
          내 수료증 목록 ({filteredCertificates.length})
        </h2>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">수료증을 불러오는 중...</p>
          </div>
        ) : filteredCertificates.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                {searchTerm ? '검색 결과가 없습니다' : '아직 수료증이 없습니다'}
              </h3>
              <p className="text-gray-500">
                {searchTerm 
                  ? '다른 검색어로 시도해보세요.' 
                  : '교육 과정을 이수하거나 행사에 참여하여 수료증을 받아보세요.'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredCertificates.map((certificate: any) => (
              <Card 
                key={certificate.id} 
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedCertificate(certificate)}
                data-testid={`certificate-card-${certificate.id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-2">
                        {certificate.title}
                      </CardTitle>
                      <CardDescription className="mt-2">
                        <Badge variant="secondary" className="mr-2">
                          {getTypeLabel(certificate.type)}
                        </Badge>
                        {getStatusBadge(certificate.status)}
                      </CardDescription>
                    </div>
                    <Award className="h-6 w-6 text-blue-600 flex-shrink-0" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="h-4 w-4" />
                      발급일: {new Date(certificate.issueDate).toLocaleDateString()}
                    </div>
                    {certificate.expirationDate && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="h-4 w-4" />
                        만료일: {new Date(certificate.expirationDate).toLocaleDateString()}
                      </div>
                    )}
                    <div className="text-xs text-gray-500 font-mono">
                      번호: {certificate.certificateNumber}
                    </div>
                  </div>
                  {certificate.description && (
                    <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                      {certificate.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 수료증 상세 모달 */}
      {selectedCertificate && (
        <Dialog 
          open={!!selectedCertificate} 
          onOpenChange={() => setSelectedCertificate(null)}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Award className="h-6 w-6 text-blue-600" />
                수료증 상세 정보
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* 수료증 정보 */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-lg border">
                <div className="text-center space-y-4">
                  <div className="flex items-center justify-center gap-2">
                    <Award className="h-8 w-8 text-blue-600" />
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {selectedCertificate.title}
                    </h3>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-lg text-gray-700 dark:text-gray-300">
                      <strong>{selectedCertificate.recipientName}</strong>님께 수여함
                    </p>
                    
                    <div className="flex items-center justify-center gap-4">
                      <Badge variant="secondary" className="text-sm">
                        {getTypeLabel(selectedCertificate.type)}
                      </Badge>
                      {getStatusBadge(selectedCertificate.status)}
                    </div>
                  </div>

                  {selectedCertificate.description && (
                    <p className="text-gray-600 dark:text-gray-400 max-w-lg mx-auto">
                      {selectedCertificate.description}
                    </p>
                  )}
                </div>
              </div>

              {/* 세부 정보 */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900 dark:text-white">수료증 정보</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">번호:</span>
                      <span className="font-mono">{selectedCertificate.certificateNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">발급일:</span>
                      <span>{new Date(selectedCertificate.issueDate).toLocaleDateString()}</span>
                    </div>
                    {selectedCertificate.expirationDate && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">만료일:</span>
                        <span>{new Date(selectedCertificate.expirationDate).toLocaleDateString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">검증 코드:</span>
                      <span className="font-mono text-blue-600">
                        {selectedCertificate.verificationCode}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900 dark:text-white">상세 내용</h4>
                  <div className="text-sm text-gray-600 space-y-2">
                    {selectedCertificate.certificateData?.courseName && (
                      <div>
                        <span className="font-medium">과정명:</span>{' '}
                        {selectedCertificate.certificateData.courseName}
                      </div>
                    )}
                    {selectedCertificate.certificateData?.instructor && (
                      <div>
                        <span className="font-medium">강사:</span>{' '}
                        {selectedCertificate.certificateData.instructor}
                      </div>
                    )}
                    {selectedCertificate.certificateData?.completionDate && (
                      <div>
                        <span className="font-medium">완료일:</span>{' '}
                        {new Date(selectedCertificate.certificateData.completionDate).toLocaleDateString()}
                      </div>
                    )}
                    {selectedCertificate.certificateData?.grade && (
                      <div>
                        <span className="font-medium">성적:</span>{' '}
                        {selectedCertificate.certificateData.grade}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 액션 버튼 */}
              <div className="flex gap-3 pt-4 border-t">
                {selectedCertificate.pdfUrl && (
                  <Button className="flex-1" data-testid="button-download-certificate">
                    <Download className="h-4 w-4 mr-2" />
                    PDF 다운로드
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    const url = `/verify-certificate?code=${selectedCertificate.verificationCode}`;
                    window.open(url, '_blank');
                  }}
                  data-testid="button-public-verify"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  공개 검증 페이지
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}