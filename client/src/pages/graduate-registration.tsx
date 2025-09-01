import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  User, 
  GraduationCap,
  Building,
  MapPin,
  Phone,
  Mail,
  Calendar,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface GraduateData {
  name: string;
  email: string;
  phone: string;
  graduationYear: string;
  department: string;
  currentCompany: string;
  currentPosition: string;
  location: string;
  bio: string;
  skills: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
}

export default function GraduateRegistrationPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<GraduateData>({
    name: '',
    email: '',
    phone: '',
    graduationYear: '',
    department: '',
    currentCompany: '',
    currentPosition: '',
    location: '',
    bio: '',
    skills: [],
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: ''
  });

  const departments = [
    '전자과', '전기과', '기계과', '자동차과', '건축과', 
    '화공과', '컴퓨터응용과', '디자인과', '통신과', '기타'
  ];

  const handleInputChange = (field: keyof GraduateData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSkillsChange = (skillsText: string) => {
    const skills = skillsText.split(',').map(s => s.trim()).filter(s => s.length > 0);
    setFormData(prev => ({
      ...prev,
      skills
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await apiRequest('POST', '/api/graduates', formData);
      setSuccess(true);
      
      // 3초 후 폼 초기화
      setTimeout(() => {
        setSuccess(false);
        setFormData({
          name: '',
          email: '',
          phone: '',
          graduationYear: '',
          department: '',
          currentCompany: '',
          currentPosition: '',
          location: '',
          bio: '',
          skills: [],
          linkedinUrl: '',
          githubUrl: '',
          portfolioUrl: ''
        });
      }, 3000);
    } catch (error) {
      console.error('Failed to register graduate:', error);
      // TODO: Show user-friendly error message
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="graduate-registration-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">졸업생 등록</h1>
              <p className="text-gray-600 mt-2">
                동문 네트워크에 참여하여 다른 졸업생들과 연결되세요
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
                졸업생 정보가 성공적으로 등록되었습니다. 
                {!user && ' 관리자 검토 후 승인될 예정입니다.'}
              </p>
              <div className="flex justify-center space-x-4">
                <Button asChild>
                  <Link href="/networking">동문 네트워킹 보기</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/">메인 페이지로</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 기본 정보 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  기본 정보
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">이름 *</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="홍길동"
                      required
                      data-testid="input-name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">이메일 *</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="hong@example.com"
                      required
                      data-testid="input-email"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">연락처 *</label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="010-1234-5678"
                      required
                      data-testid="input-phone"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">졸업연도 *</label>
                    <Select value={formData.graduationYear} onValueChange={(value) => handleInputChange('graduationYear', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="졸업연도 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 30 }, (_, i) => 2025 - i).map(year => (
                          <SelectItem key={year} value={year.toString()}>
                            {year}년
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">학과 *</label>
                    <Select value={formData.department} onValueChange={(value) => handleInputChange('department', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="학과 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map(dept => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">거주지역</label>
                    <Input
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="서울시 강남구"
                      data-testid="input-location"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 직업 정보 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Building className="w-5 h-5 mr-2" />
                  현재 직업 정보
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">현재 회사</label>
                    <Input
                      value={formData.currentCompany}
                      onChange={(e) => handleInputChange('currentCompany', e.target.value)}
                      placeholder="㈜꿈틀테크"
                      data-testid="input-company"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">현재 직책</label>
                    <Input
                      value={formData.currentPosition}
                      onChange={(e) => handleInputChange('currentPosition', e.target.value)}
                      placeholder="소프트웨어 엔지니어"
                      data-testid="input-position"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">보유 기술/스킬</label>
                  <Input
                    value={formData.skills.join(', ')}
                    onChange={(e) => handleSkillsChange(e.target.value)}
                    placeholder="JavaScript, React, Node.js, Python (쉼표로 구분)"
                    data-testid="input-skills"
                  />
                  <p className="text-xs text-gray-500 mt-1">쉼표(,)로 구분하여 입력해주세요</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">자기소개</label>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    rows={4}
                    placeholder="간단한 자기소개와 경력사항을 작성해주세요"
                    data-testid="textarea-bio"
                  />
                </div>
              </CardContent>
            </Card>

            {/* SNS/포트폴리오 링크 */}
            <Card>
              <CardHeader>
                <CardTitle>SNS 및 포트폴리오 (선택사항)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">LinkedIn</label>
                    <Input
                      value={formData.linkedinUrl}
                      onChange={(e) => handleInputChange('linkedinUrl', e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      data-testid="input-linkedin"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">GitHub</label>
                    <Input
                      value={formData.githubUrl}
                      onChange={(e) => handleInputChange('githubUrl', e.target.value)}
                      placeholder="https://github.com/username"
                      data-testid="input-github"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">포트폴리오</label>
                    <Input
                      value={formData.portfolioUrl}
                      onChange={(e) => handleInputChange('portfolioUrl', e.target.value)}
                      placeholder="https://portfolio.example.com"
                      data-testid="input-portfolio"
                    />
                  </div>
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
                        등록하신 정보는 관리자 검토 후 승인됩니다. 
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

            {/* 제출 버튼 */}
            <div className="flex justify-end space-x-4">
              <Button variant="outline" type="button" asChild>
                <Link href="/">취소</Link>
              </Button>
              <Button 
                type="submit" 
                disabled={loading || !formData.name || !formData.email || !formData.phone || !formData.graduationYear || !formData.department}
                data-testid="button-submit"
              >
                {loading ? '등록 중...' : '졸업생 등록하기'}
              </Button>
            </div>
          </form>
        )}
      </div>
      </div>
    </div>
  );
}