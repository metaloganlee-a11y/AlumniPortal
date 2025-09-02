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
  Shield,
  Settings,
  MapPin,
  Phone,
  Mail,
  Calendar,
  CheckCircle,
  AlertCircle,
  Key
} from 'lucide-react';
import { Link } from 'wouter';

interface AdminData {
  name: string;
  email: string;
  phone: string;
  employeeId: string;
  department: string;
  position: string;
  adminLevel: string;
  responsibilities: string[];
  accessLevel: string;
  experience: string;
  address: string;
  bio: string;
  specializations: string[];
  certifications: string[];
  emergencyContact: string;
  emergencyPhone: string;
  authorizationCode: string;
}

export default function AdminRegistrationPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<AdminData>({
    name: '',
    email: '',
    phone: '',
    employeeId: '',
    department: '',
    position: '',
    adminLevel: '',
    responsibilities: [],
    accessLevel: '',
    experience: '',
    address: '',
    bio: '',
    specializations: [],
    certifications: [],
    emergencyContact: '',
    emergencyPhone: '',
    authorizationCode: ''
  });

  const departments = [
    '행정실', '교무실', 'IT부서', '인사부서', '재무부서', 
    '학생부', '진로진학부', '총무부', '교육과정부', '기타'
  ];

  const positions = [
    '시스템관리자', '총무', '교무부장', '학생부장', '진로진학부장',
    '부교감', '교장', '사무장', '기술지원팀장', '기타'
  ];

  const adminLevels = [
    '시스템관리자', '부서관리자', '일반관리자', '임시관리자'
  ];

  const accessLevels = [
    '전체 시스템 접근', '부서별 시스템 접근', '제한적 접근', '읽기 전용'
  ];

  const handleInputChange = (field: keyof AdminData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayChange = (field: keyof AdminData, text: string) => {
    const array = text.split(',').map(s => s.trim()).filter(s => s.length > 0);
    setFormData(prev => ({
      ...prev,
      [field]: array
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await apiRequest('/api/admins/register', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      setSuccess(true);
    } catch (error: any) {
      console.error('관리자 등록 실패:', error);
      alert('등록 중 오류가 발생했습니다: ' + (error.message || '알 수 없는 오류'));
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    return formData.name && formData.email && formData.phone && 
           formData.employeeId && formData.department && formData.position &&
           formData.authorizationCode;
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="text-center">
            <CardContent className="p-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                관리자 등록 완료!
              </h2>
              <p className="text-gray-600 mb-6">
                드림브릿지 관리자로 등록되었습니다. 시스템 관리 및 운영 권한이 부여되었습니다.
              </p>
              <div className="space-y-3">
                <Link href="/login">
                  <Button className="w-full">
                    로그인하기
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="w-full">
                    홈으로 돌아가기
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <Shield className="w-8 h-8 text-red-600" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900">
              관리자 등록
            </CardTitle>
            <p className="text-gray-600 mt-2">
              드림브릿지 시스템 관리자 등록 (인증 필요)
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 인증 코드 */}
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <h3 className="font-semibold text-red-900 mb-4 flex items-center">
                  <Key className="w-5 h-5 mr-2" />
                  관리자 인증
                </h3>
                <div>
                  <label className="block text-sm font-medium text-red-700 mb-1">
                    관리자 인증 코드 *
                  </label>
                  <Input
                    type="password"
                    value={formData.authorizationCode}
                    onChange={(e) => handleInputChange('authorizationCode', e.target.value)}
                    placeholder="관리자 인증 코드를 입력하세요"
                    required
                    data-testid="input-auth-code"
                  />
                  <p className="text-xs text-red-600 mt-1">
                    ⚠️ 관리자 인증 코드는 기관에서 발급받으신 코드를 입력해주세요.
                  </p>
                </div>
              </div>

              {/* 기본 정보 */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  기본 정보
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      이름 *
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="이름을 입력하세요"
                      required
                      data-testid="input-name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      이메일 *
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="관리자 이메일을 입력하세요"
                      required
                      data-testid="input-email"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      휴대폰 번호 *
                    </label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="010-0000-0000"
                      required
                      data-testid="input-phone"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      직원 번호 *
                    </label>
                    <Input
                      value={formData.employeeId}
                      onChange={(e) => handleInputChange('employeeId', e.target.value)}
                      placeholder="직원 번호를 입력하세요"
                      required
                      data-testid="input-employee-id"
                    />
                  </div>
                </div>
              </div>

              {/* 관리자 정보 */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <Settings className="w-5 h-5 mr-2" />
                  관리자 정보
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      소속 부서 *
                    </label>
                    <Select value={formData.department} onValueChange={(value) => handleInputChange('department', value)}>
                      <SelectTrigger data-testid="select-department">
                        <SelectValue placeholder="부서 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      직책 *
                    </label>
                    <Select value={formData.position} onValueChange={(value) => handleInputChange('position', value)}>
                      <SelectTrigger data-testid="select-position">
                        <SelectValue placeholder="직책 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {positions.map((pos) => (
                          <SelectItem key={pos} value={pos}>
                            {pos}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      관리자 등급
                    </label>
                    <Select value={formData.adminLevel} onValueChange={(value) => handleInputChange('adminLevel', value)}>
                      <SelectTrigger data-testid="select-admin-level">
                        <SelectValue placeholder="관리자 등급 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {adminLevels.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      접근 권한
                    </label>
                    <Select value={formData.accessLevel} onValueChange={(value) => handleInputChange('accessLevel', value)}>
                      <SelectTrigger data-testid="select-access-level">
                        <SelectValue placeholder="접근 권한 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {accessLevels.map((access) => (
                          <SelectItem key={access} value={access}>
                            {access}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      담당 업무 (쉼표로 구분)
                    </label>
                    <Input
                      value={formData.responsibilities.join(', ')}
                      onChange={(e) => handleArrayChange('responsibilities', e.target.value)}
                      placeholder="시스템관리, 사용자지원, 데이터관리 등"
                      data-testid="input-responsibilities"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      관리 경력 (년수)
                    </label>
                    <Input
                      value={formData.experience}
                      onChange={(e) => handleInputChange('experience', e.target.value)}
                      placeholder="5년, 10년 등"
                      data-testid="input-experience"
                    />
                  </div>
                </div>
              </div>

              {/* 연락처 정보 */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <Phone className="w-5 h-5 mr-2" />
                  연락처 정보
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      주소
                    </label>
                    <Input
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="주소를 입력하세요"
                      data-testid="input-address"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      비상연락처 이름
                    </label>
                    <Input
                      value={formData.emergencyContact}
                      onChange={(e) => handleInputChange('emergencyContact', e.target.value)}
                      placeholder="비상연락처 이름"
                      data-testid="input-emergency-contact"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      비상연락처 번호
                    </label>
                    <Input
                      value={formData.emergencyPhone}
                      onChange={(e) => handleInputChange('emergencyPhone', e.target.value)}
                      placeholder="비상연락처 번호"
                      data-testid="input-emergency-phone"
                    />
                  </div>
                </div>
              </div>

              {/* 추가 정보 */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4">
                  추가 정보
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      자기소개
                    </label>
                    <Textarea
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      placeholder="자기소개를 작성해주세요"
                      rows={3}
                      data-testid="textarea-bio"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      전문 분야 (쉼표로 구분)
                    </label>
                    <Input
                      value={formData.specializations.join(', ')}
                      onChange={(e) => handleArrayChange('specializations', e.target.value)}
                      placeholder="네트워크관리, 데이터베이스, 보안 등"
                      data-testid="input-specializations"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      자격증 (쉼표로 구분)
                    </label>
                    <Input
                      value={formData.certifications.join(', ')}
                      onChange={(e) => handleArrayChange('certifications', e.target.value)}
                      placeholder="정보처리기사, 네트워크관리사 등"
                      data-testid="input-certifications"
                    />
                  </div>
                </div>
              </div>

              {/* 제출 버튼 */}
              <div className="pt-4">
                <Button 
                  type="submit" 
                  className="w-full bg-red-600 hover:bg-red-700" 
                  disabled={loading || !isFormValid()}
                  data-testid="button-submit"
                >
                  {loading ? '등록 중...' : '관리자 등록하기'}
                </Button>
              </div>

              {/* 로그인 링크 */}
              <div className="text-center pt-4 border-t">
                <p className="text-sm text-gray-600">
                  이미 계정이 있으신가요?{' '}
                  <Link href="/login" className="text-blue-600 hover:text-blue-800 font-medium">
                    로그인하기
                  </Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}