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
  BookOpen,
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Calendar,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Link } from 'wouter';

interface StudentData {
  name: string;
  email: string;
  phone: string;
  studentId: string;
  grade: string;
  department: string;
  currentClass: string;
  parentPhone: string;
  address: string;
  bio: string;
  interests: string[];
  careerGoal: string;
  emergencyContact: string;
  emergencyPhone: string;
}

export default function StudentRegistrationPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<StudentData>({
    name: '',
    email: '',
    phone: '',
    studentId: '',
    grade: '',
    department: '',
    currentClass: '',
    parentPhone: '',
    address: '',
    bio: '',
    interests: [],
    careerGoal: '',
    emergencyContact: '',
    emergencyPhone: ''
  });

  const departments = [
    '전자과', '전기과', '기계과', '자동차과', '건축과', 
    '화공과', '컴퓨터응용과', '디자인과', '통신과', '기타'
  ];

  const grades = ['1학년', '2학년', '3학년'];

  const handleInputChange = (field: keyof StudentData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleInterestsChange = (interestsText: string) => {
    const interests = interestsText.split(',').map(s => s.trim()).filter(s => s.length > 0);
    setFormData(prev => ({
      ...prev,
      interests
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await apiRequest('/api/students/register', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      setSuccess(true);
    } catch (error: any) {
      console.error('재학생 등록 실패:', error);
      alert('등록 중 오류가 발생했습니다: ' + (error.message || '알 수 없는 오류'));
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    return formData.name && formData.email && formData.phone && 
           formData.studentId && formData.grade && formData.department;
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="text-center">
            <CardContent className="p-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                재학생 등록 완료!
              </h2>
              <p className="text-gray-600 mb-6">
                드림브릿지 재학생으로 등록되었습니다. 이제 다양한 교육 프로그램과 진로 상담 서비스를 이용하실 수 있습니다.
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900">
              재학생 등록
            </CardTitle>
            <p className="text-gray-600 mt-2">
              전주공업고등학교 재학생을 위한 드림브릿지 등록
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
                      학번 *
                    </label>
                    <Input
                      value={formData.studentId}
                      onChange={(e) => handleInputChange('studentId', e.target.value)}
                      placeholder="학번을 입력하세요"
                      required
                      data-testid="input-student-id"
                    />
                  </div>
                </div>
              </div>

              {/* 학업 정보 */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <GraduationCap className="w-5 h-5 mr-2" />
                  학업 정보
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      학년 *
                    </label>
                    <Select value={formData.grade} onValueChange={(value) => handleInputChange('grade', value)}>
                      <SelectTrigger data-testid="select-grade">
                        <SelectValue placeholder="학년 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {grades.map((grade) => (
                          <SelectItem key={grade} value={grade}>
                            {grade}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      학과 *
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
                      반
                    </label>
                    <Input
                      value={formData.currentClass}
                      onChange={(e) => handleInputChange('currentClass', e.target.value)}
                      placeholder="반을 입력하세요"
                      data-testid="input-class"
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
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      학부모 연락처
                    </label>
                    <Input
                      value={formData.parentPhone}
                      onChange={(e) => handleInputChange('parentPhone', e.target.value)}
                      placeholder="학부모 연락처"
                      data-testid="input-parent-phone"
                    />
                  </div>
                  <div>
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
                      관심 분야 (쉼표로 구분)
                    </label>
                    <Input
                      value={formData.interests.join(', ')}
                      onChange={(e) => handleInterestsChange(e.target.value)}
                      placeholder="프로그래밍, 디자인, 기계공학 등"
                      data-testid="input-interests"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      진로 목표
                    </label>
                    <Textarea
                      value={formData.careerGoal}
                      onChange={(e) => handleInputChange('careerGoal', e.target.value)}
                      placeholder="진로 목표나 꿈을 작성해주세요"
                      rows={3}
                      data-testid="textarea-career-goal"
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
                  {loading ? '등록 중...' : '재학생 등록하기'}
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