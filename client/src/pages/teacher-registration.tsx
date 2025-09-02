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
  Users,
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Calendar,
  CheckCircle,
  AlertCircle,
  Award
} from 'lucide-react';
import { Link } from 'wouter';

interface TeacherData {
  name: string;
  email: string;
  phone: string;
  employeeId: string;
  department: string;
  position: string;
  subjects: string[];
  educationLevel: string;
  graduatedUniversity: string;
  major: string;
  experience: string;
  address: string;
  bio: string;
  specialties: string[];
  certifications: string[];
  emergencyContact: string;
  emergencyPhone: string;
}

export default function TeacherRegistrationPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<TeacherData>({
    name: '',
    email: '',
    phone: '',
    employeeId: '',
    department: '',
    position: '',
    subjects: [],
    educationLevel: '',
    graduatedUniversity: '',
    major: '',
    experience: '',
    address: '',
    bio: '',
    specialties: [],
    certifications: [],
    emergencyContact: '',
    emergencyPhone: ''
  });

  const departments = [
    '전자과', '전기과', '기계과', '자동차과', '건축과', 
    '화공과', '컴퓨터응용과', '디자인과', '통신과', '교양과', '기타'
  ];

  const positions = [
    '교사', '부장교사', '교감', '교장', '상담교사', '실습지도교사', '특수교사', '기타'
  ];

  const educationLevels = [
    '학사', '석사', '박사', '기타'
  ];

  const handleInputChange = (field: keyof TeacherData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayChange = (field: keyof TeacherData, text: string) => {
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
      await apiRequest('/api/teachers/register', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      setSuccess(true);
    } catch (error: any) {
      console.error('교사 등록 실패:', error);
      alert('등록 중 오류가 발생했습니다: ' + (error.message || '알 수 없는 오류'));
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    return formData.name && formData.email && formData.phone && 
           formData.employeeId && formData.department && formData.position;
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="text-center">
            <CardContent className="p-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                교사 등록 완료!
              </h2>
              <p className="text-gray-600 mb-6">
                드림브릿지 교사로 등록되었습니다. 이제 학생들의 진로 상담과 교육 지원 서비스를 제공하실 수 있습니다.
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                <Users className="w-8 h-8 text-purple-600" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900">
              교사 등록
            </CardTitle>
            <p className="text-gray-600 mt-2">
              전주공업고등학교 교사를 위한 드림브릿지 등록
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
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
                      placeholder="이메일을 입력하세요"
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
                      교직원 번호 *
                    </label>
                    <Input
                      value={formData.employeeId}
                      onChange={(e) => handleInputChange('employeeId', e.target.value)}
                      placeholder="교직원 번호를 입력하세요"
                      required
                      data-testid="input-employee-id"
                    />
                  </div>
                </div>
              </div>

              {/* 근무 정보 */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  근무 정보
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      소속 학과 *
                    </label>
                    <Select value={formData.department} onValueChange={(value) => handleInputChange('department', value)}>
                      <SelectTrigger data-testid="select-department">
                        <SelectValue placeholder="학과 선택" />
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
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      담당 과목 (쉼표로 구분)
                    </label>
                    <Input
                      value={formData.subjects.join(', ')}
                      onChange={(e) => handleArrayChange('subjects', e.target.value)}
                      placeholder="전자회로, 프로그래밍, 기계설계 등"
                      data-testid="input-subjects"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      경력 (년수)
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

              {/* 학력 정보 */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <GraduationCap className="w-5 h-5 mr-2" />
                  학력 정보
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      최종 학력
                    </label>
                    <Select value={formData.educationLevel} onValueChange={(value) => handleInputChange('educationLevel', value)}>
                      <SelectTrigger data-testid="select-education-level">
                        <SelectValue placeholder="학력 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {educationLevels.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      출신 대학교
                    </label>
                    <Input
                      value={formData.graduatedUniversity}
                      onChange={(e) => handleInputChange('graduatedUniversity', e.target.value)}
                      placeholder="출신 대학교"
                      data-testid="input-university"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      전공
                    </label>
                    <Input
                      value={formData.major}
                      onChange={(e) => handleInputChange('major', e.target.value)}
                      placeholder="전공을 입력하세요"
                      data-testid="input-major"
                    />
                  </div>
                </div>
              </div>

              {/* 연락처 및 주소 */}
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
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <Award className="w-5 h-5 mr-2" />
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
                      value={formData.specialties.join(', ')}
                      onChange={(e) => handleArrayChange('specialties', e.target.value)}
                      placeholder="진로상담, 취업지도, 기술지도 등"
                      data-testid="input-specialties"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      자격증 (쉼표로 구분)
                    </label>
                    <Input
                      value={formData.certifications.join(', ')}
                      onChange={(e) => handleArrayChange('certifications', e.target.value)}
                      placeholder="교원자격증, 기술자격증 등"
                      data-testid="input-certifications"
                    />
                  </div>
                </div>
              </div>

              {/* 제출 버튼 */}
              <div className="pt-4">
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading || !isFormValid()}
                  data-testid="button-submit"
                >
                  {loading ? '등록 중...' : '교사 등록하기'}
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