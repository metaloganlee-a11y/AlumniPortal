import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  Building, 
  Globe,
  MapPin,
  Phone,
  Mail,
  Users,
  Calendar,
  CheckCircle,
  AlertCircle,
  FileText
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface CompanyData {
  name: string;
  businessNumber: string;
  industry: string;
  employeeCount: string;
  establishedYear: string;
  address: string;
  website: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  contactPerson: string;
  logoUrl: string;
  benefits: string[];
  isGlobal: boolean;
}

export default function CompanyRegistrationPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<CompanyData>({
    name: '',
    businessNumber: '',
    industry: '',
    employeeCount: '',
    establishedYear: '',
    address: '',
    website: '',
    description: '',
    contactEmail: '',
    contactPhone: '',
    contactPerson: '',
    logoUrl: '',
    benefits: [],
    isGlobal: false
  });

  const industries = [
    '제조업', 'IT/소프트웨어', '건설업', '서비스업', '유통업',
    '금융업', '의료/제약', '교육', '미디어/광고', '운송/물류',
    '에너지', '농업/식품', '화학', '전자/반도체', '기타'
  ];

  const employeeRanges = [
    '1-10명', '11-50명', '51-100명', '101-300명', 
    '301-500명', '501-1000명', '1000명 이상'
  ];

  const handleInputChange = (field: keyof CompanyData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBenefitsChange = (benefitsText: string) => {
    const benefits = benefitsText.split(',').map(s => s.trim()).filter(s => s.length > 0);
    setFormData(prev => ({
      ...prev,
      benefits
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await apiRequest('POST', '/api/company-registrations', formData);
      setSuccess(true);
      
      // 3초 후 폼 초기화
      setTimeout(() => {
        setSuccess(false);
        setFormData({
          name: '',
          businessNumber: '',
          industry: '',
          employeeCount: '',
          establishedYear: '',
          address: '',
          website: '',
          description: '',
          contactEmail: '',
          contactPhone: '',
          contactPerson: '',
          logoUrl: '',
          benefits: [],
          isGlobal: false
        });
      }, 3000);
    } catch (error) {
      console.error('Failed to register company:', error);
      // TODO: Show user-friendly error message
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="company-registration-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">회사 정보 등록</h1>
              <p className="text-gray-600 mt-2">
                채용 파트너로 참여하여 우수한 인재를 만나보세요
              </p>
            </div>
            <Link href="/" className="text-blue-600 hover:text-blue-700">
              ← 메인으로 돌아가기
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {success ? (
          <Card className="text-center">
            <CardContent className="py-12">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">등록 완료!</h2>
              <p className="text-gray-600 mb-4">
                회사 정보가 성공적으로 등록되었습니다. 
                {!user && ' 관리자 검토 후 승인될 예정입니다.'}
              </p>
              <div className="flex justify-center space-x-4">
                <Button asChild>
                  <Link href="/jobs">채용 정보 보기</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/">메인 페이지로</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 기본 회사 정보 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Building className="w-5 h-5 mr-2" />
                  기본 회사 정보
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">회사명 *</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="㈜꿈틀테크"
                      required
                      data-testid="input-company-name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">사업자등록번호</label>
                    <Input
                      value={formData.businessNumber}
                      onChange={(e) => handleInputChange('businessNumber', e.target.value)}
                      placeholder="123-45-67890"
                      data-testid="input-business-number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">업종 *</label>
                    <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="업종 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {industries.map(industry => (
                          <SelectItem key={industry} value={industry}>
                            {industry}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">직원 수</label>
                    <Select value={formData.employeeCount} onValueChange={(value) => handleInputChange('employeeCount', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="직원 수 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {employeeRanges.map(range => (
                          <SelectItem key={range} value={range}>
                            {range}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">설립연도</label>
                    <Select value={formData.establishedYear} onValueChange={(value) => handleInputChange('establishedYear', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="설립연도" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 50 }, (_, i) => 2025 - i).map(year => (
                          <SelectItem key={year} value={year.toString()}>
                            {year}년
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">웹사이트</label>
                    <Input
                      value={formData.website}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      placeholder="https://company.com"
                      data-testid="input-website"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">회사 주소 *</label>
                  <Input
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="서울특별시 강남구 테헤란로 123"
                    required
                    data-testid="input-address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">회사 소개 *</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={4}
                    placeholder="회사의 주요 사업영역, 비전, 특징 등을 소개해주세요"
                    required
                    data-testid="textarea-description"
                  />
                </div>
              </CardContent>
            </Card>

            {/* 담당자 정보 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  담당자 정보
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">담당자명 *</label>
                    <Input
                      value={formData.contactPerson}
                      onChange={(e) => handleInputChange('contactPerson', e.target.value)}
                      placeholder="홍길동"
                      required
                      data-testid="input-contact-person"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">담당자 이메일 *</label>
                    <Input
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                      placeholder="hr@company.com"
                      required
                      data-testid="input-contact-email"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">담당자 연락처 *</label>
                    <Input
                      value={formData.contactPhone}
                      onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                      placeholder="02-1234-5678"
                      required
                      data-testid="input-contact-phone"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 채용 관련 정보 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  채용 정보
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">회사 로고 URL</label>
                  <Input
                    value={formData.logoUrl}
                    onChange={(e) => handleInputChange('logoUrl', e.target.value)}
                    placeholder="https://company.com/logo.png"
                    data-testid="input-logo-url"
                  />
                  <p className="text-xs text-gray-500 mt-1">로고 이미지 URL을 입력해주세요 (선택사항)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">복리후생 및 혜택</label>
                  <Input
                    value={formData.benefits.join(', ')}
                    onChange={(e) => handleBenefitsChange(e.target.value)}
                    placeholder="4대보험, 연차, 교육지원, 야근수당, 점심제공 (쉼표로 구분)"
                    data-testid="input-benefits"
                  />
                  <p className="text-xs text-gray-500 mt-1">쉼표(,)로 구분하여 입력해주세요</p>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="isGlobal"
                    checked={formData.isGlobal}
                    onChange={(e) => handleInputChange('isGlobal', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300"
                    data-testid="checkbox-is-global"
                  />
                  <label htmlFor="isGlobal" className="text-sm font-medium">
                    해외 기업 또는 글로벌 기업입니다
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* 안내 사항 */}
            {!user && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h3 className="font-medium text-blue-900 mb-2">로그인하지 않은 사용자</h3>
                      <p className="text-sm text-blue-700 mb-3">
                        등록하신 회사 정보는 관리자 검토 후 승인됩니다. 
                        더 빠른 처리를 원하시면 로그인 후 등록해주세요.
                      </p>
                      <Button variant="outline" size="sm" asChild>
                        <Link href="/login">로그인하기</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-6">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-green-900 mb-2">등록 후 혜택</h3>
                    <ul className="text-sm text-green-700 space-y-1">
                      <li>• 전주공고 졸업생들에게 직접 채용공고 노출</li>
                      <li>• 우수한 기술 인재와의 연결</li>
                      <li>• 무료 채용 정보 게시</li>
                      <li>• 학교 취업 박람회 참가 우선권</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 제출 버튼 */}
            <div className="flex justify-end space-x-4">
              <Button variant="outline" type="button" asChild>
                <Link href="/">취소</Link>
              </Button>
              <Button 
                type="submit" 
                disabled={loading || !formData.name || !formData.industry || !formData.address || !formData.description || !formData.contactPerson || !formData.contactEmail || !formData.contactPhone}
                data-testid="button-submit"
              >
                {loading ? '등록 중...' : '회사 정보 등록하기'}
              </Button>
            </div>
          </form>
        )}
      </div>
      </div>
    </div>
  );
}