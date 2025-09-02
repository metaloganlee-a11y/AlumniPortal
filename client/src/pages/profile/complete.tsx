import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface StudentProfile {
  id: string;
  name: string;
  avatar?: string;
  email: string;
  phone: string;
  birthDate: string;
  school: string;
  major: string;
  grade: number;
  studentId: string;
  gpa: number;
  graduationYear: number;
  careerGoal: string;
  interests: string[];
  skills: string[];
  certifications: string[];
  projects: string[];
  experiences: string[];
  languages: { language: string; level: string }[];
  portfolioUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  address: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  preferences: {
    jobLocation: string[];
    jobType: string[];
    salaryExpectation: string;
    startDate: string;
  };
}

export default function CompleteProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<StudentProfile>({
    id: "",
    name: "",
    email: "",
    phone: "",
    birthDate: "",
    school: "전주공업고등학교",
    major: "",
    grade: 1,
    studentId: "",
    gpa: 0,
    graduationYear: new Date().getFullYear(),
    careerGoal: "",
    interests: [],
    skills: [],
    certifications: [],
    projects: [],
    experiences: [],
    languages: [],
    portfolioUrl: "",
    githubUrl: "",
    linkedinUrl: "",
    address: "",
    emergencyContact: {
      name: "",
      relationship: "",
      phone: ""
    },
    preferences: {
      jobLocation: [],
      jobType: [],
      salaryExpectation: "",
      startDate: ""
    }
  });

  const [currentInput, setCurrentInput] = useState({
    interest: "",
    skill: "",
    certification: "",
    project: "",
    experience: "",
    language: "",
    languageLevel: "초급",
    jobLocation: "",
    jobType: ""
  });

  // Mock data - 실제로는 API에서 가져와야 함
  const mockProfileData: Partial<StudentProfile> = {
    id: user?.id || "1",
    name: user?.name || "",
    email: user?.email || "",
    school: "전주공업고등학교",
    major: "전자과",
    grade: 3,
    graduationYear: 2024
  };

  const { data: profileData = mockProfileData } = useQuery<Partial<StudentProfile>>({
    queryKey: ['/api/student/profile'],
    enabled: !!user && (user.userType === 'student' || user.userType === 'graduate')
  });

  useEffect(() => {
    if (profileData) {
      setFormData(prev => ({ ...prev, ...profileData }));
    }
  }, [profileData]);

  const updateProfileMutation = useMutation({
    mutationFn: async (profileData: StudentProfile) => {
      return apiRequest('/api/student/profile', 'PUT', profileData);
    },
    onSuccess: () => {
      toast({
        title: "프로필 완성!",
        description: "프로필이 성공적으로 완성되었습니다. 이제 더 많은 기회를 찾을 수 있습니다."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/student/profile'] });
      navigate('/dashboard');
    },
    onError: () => {
      toast({
        title: "저장 실패",
        description: "프로필 저장에 실패했습니다. 다시 시도해주세요.",
        variant: "destructive"
      });
    }
  });

  const calculateProgress = () => {
    const totalFields = 15; // 주요 필드 개수
    let completedFields = 0;
    
    if (formData.name) completedFields++;
    if (formData.email) completedFields++;
    if (formData.phone) completedFields++;
    if (formData.major) completedFields++;
    if (formData.careerGoal) completedFields++;
    if (formData.interests.length > 0) completedFields++;
    if (formData.skills.length > 0) completedFields++;
    if (formData.certifications.length > 0) completedFields++;
    if (formData.projects.length > 0) completedFields++;
    if (formData.experiences.length > 0) completedFields++;
    if (formData.languages.length > 0) completedFields++;
    if (formData.preferences.jobLocation.length > 0) completedFields++;
    if (formData.preferences.jobType.length > 0) completedFields++;
    if (formData.preferences.salaryExpectation) completedFields++;
    if (formData.emergencyContact.name) completedFields++;
    
    return Math.round((completedFields / totalFields) * 100);
  };

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const fields = field.split('.');
      setFormData(prev => {
        const newData = { ...prev };
        let current: any = newData;
        for (let i = 0; i < fields.length - 1; i++) {
          current = current[fields[i]];
        }
        current[fields[fields.length - 1]] = value;
        return newData;
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const addToArray = (field: keyof StudentProfile, value: string, inputKey: string) => {
    if (value.trim() && !(formData[field] as string[]).includes(value.trim())) {
      setFormData(prev => ({
        ...prev,
        [field]: [...(prev[field] as string[]), value.trim()]
      }));
      setCurrentInput(prev => ({ ...prev, [inputKey]: "" }));
    }
  };

  const addLanguage = () => {
    if (currentInput.language.trim()) {
      const newLanguage = {
        language: currentInput.language.trim(),
        level: currentInput.languageLevel
      };
      if (!formData.languages.some(l => l.language === newLanguage.language)) {
        setFormData(prev => ({
          ...prev,
          languages: [...prev.languages, newLanguage]
        }));
        setCurrentInput(prev => ({ ...prev, language: "", languageLevel: "초급" }));
      }
    }
  };

  const removeFromArray = (field: keyof StudentProfile, itemToRemove: string | any) => {
    if (field === 'languages') {
      setFormData(prev => ({
        ...prev,
        languages: prev.languages.filter(item => item.language !== itemToRemove)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: (prev[field] as string[]).filter(item => item !== itemToRemove)
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  if (!user || (user.userType !== 'student' && user.userType !== 'graduate')) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600">접근 권한이 없습니다</h1>
            <p className="text-gray-600 mt-2">학생만 접근 가능합니다.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">프로필 완성하기</h1>
          <p className="text-gray-600 mt-2">프로필을 완성하여 더 많은 취업 기회를 찾아보세요</p>
          
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">완성도</span>
              <span className="text-sm font-medium">{calculateProgress()}%</span>
            </div>
            <Progress value={calculateProgress()} className="w-full" />
          </div>
        </div>

        {/* 단계 표시 */}
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3, 4].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep >= step ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {step}
              </div>
              <div className="ml-2 text-sm font-medium">
                {step === 1 && "기본정보"}
                {step === 2 && "학업정보"}
                {step === 3 && "역량정보"}
                {step === 4 && "진로정보"}
              </div>
              {step < 4 && <div className="w-12 h-px bg-gray-300 mx-4" />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1단계: 기본 정보 */}
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>기본 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 mb-4">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={formData.avatar} />
                    <AvatarFallback>{formData.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Button type="button" variant="outline" data-testid="button-upload-avatar">
                      프로필 사진 업로드
                    </Button>
                    <p className="text-sm text-gray-500 mt-1">권장 크기: 200x200px</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">이름 *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="이름을 입력하세요"
                      data-testid="input-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">이메일 *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="이메일을 입력하세요"
                      data-testid="input-email"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">전화번호 *</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="010-1234-5678"
                      data-testid="input-phone"
                    />
                  </div>
                  <div>
                    <Label htmlFor="birthDate">생년월일</Label>
                    <Input
                      id="birthDate"
                      type="date"
                      value={formData.birthDate}
                      onChange={(e) => handleInputChange('birthDate', e.target.value)}
                      data-testid="input-birth-date"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">주소</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="주소를 입력하세요"
                    data-testid="input-address"
                  />
                </div>

                <div>
                  <Label>비상연락처</Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      value={formData.emergencyContact.name}
                      onChange={(e) => handleInputChange('emergencyContact.name', e.target.value)}
                      placeholder="이름"
                      data-testid="input-emergency-name"
                    />
                    <Input
                      value={formData.emergencyContact.relationship}
                      onChange={(e) => handleInputChange('emergencyContact.relationship', e.target.value)}
                      placeholder="관계 (예: 어머니)"
                      data-testid="input-emergency-relationship"
                    />
                    <Input
                      value={formData.emergencyContact.phone}
                      onChange={(e) => handleInputChange('emergencyContact.phone', e.target.value)}
                      placeholder="전화번호"
                      data-testid="input-emergency-phone"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 2단계: 학업 정보 */}
          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>학업 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="school">학교명</Label>
                    <Input
                      id="school"
                      value={formData.school}
                      onChange={(e) => handleInputChange('school', e.target.value)}
                      data-testid="input-school"
                    />
                  </div>
                  <div>
                    <Label htmlFor="major">전공 *</Label>
                    <Select value={formData.major} onValueChange={(value) => handleInputChange('major', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="전공 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="전자과">전자과</SelectItem>
                        <SelectItem value="기계과">기계과</SelectItem>
                        <SelectItem value="건축과">건축과</SelectItem>
                        <SelectItem value="컴퓨터과">컴퓨터과</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="grade">학년</Label>
                    <Select value={formData.grade.toString()} onValueChange={(value) => handleInputChange('grade', parseInt(value))}>
                      <SelectTrigger>
                        <SelectValue placeholder="학년" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1학년</SelectItem>
                        <SelectItem value="2">2학년</SelectItem>
                        <SelectItem value="3">3학년</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="studentId">학번</Label>
                    <Input
                      id="studentId"
                      value={formData.studentId}
                      onChange={(e) => handleInputChange('studentId', e.target.value)}
                      placeholder="학번을 입력하세요"
                      data-testid="input-student-id"
                    />
                  </div>
                  <div>
                    <Label htmlFor="gpa">GPA</Label>
                    <Input
                      id="gpa"
                      type="number"
                      step="0.1"
                      max="4.5"
                      value={formData.gpa}
                      onChange={(e) => handleInputChange('gpa', parseFloat(e.target.value))}
                      placeholder="0.0"
                      data-testid="input-gpa"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="graduationYear">졸업 예정년도</Label>
                  <Input
                    id="graduationYear"
                    type="number"
                    value={formData.graduationYear}
                    onChange={(e) => handleInputChange('graduationYear', parseInt(e.target.value))}
                    data-testid="input-graduation-year"
                  />
                </div>

                <div>
                  <Label htmlFor="careerGoal">진로 목표 *</Label>
                  <Textarea
                    id="careerGoal"
                    value={formData.careerGoal}
                    onChange={(e) => handleInputChange('careerGoal', e.target.value)}
                    placeholder="원하는 직업이나 진로에 대해 구체적으로 설명해주세요..."
                    rows={3}
                    data-testid="textarea-career-goal"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* 3단계: 역량 정보 */}
          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>역량 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>관심 분야</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={currentInput.interest}
                      onChange={(e) => setCurrentInput(prev => ({ ...prev, interest: e.target.value }))}
                      placeholder="관심 분야 입력"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToArray('interests', currentInput.interest, 'interest'))}
                      data-testid="input-interest"
                    />
                    <Button 
                      type="button" 
                      onClick={() => addToArray('interests', currentInput.interest, 'interest')}
                      data-testid="button-add-interest"
                    >
                      추가
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.interests.map((interest, index) => (
                      <Badge key={index} variant="outline" className="cursor-pointer" onClick={() => removeFromArray('interests', interest)}>
                        {interest} ✕
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>보유 기술</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={currentInput.skill}
                      onChange={(e) => setCurrentInput(prev => ({ ...prev, skill: e.target.value }))}
                      placeholder="기술명 입력"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToArray('skills', currentInput.skill, 'skill'))}
                      data-testid="input-skill"
                    />
                    <Button 
                      type="button" 
                      onClick={() => addToArray('skills', currentInput.skill, 'skill')}
                      data-testid="button-add-skill"
                    >
                      추가
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeFromArray('skills', skill)}>
                        {skill} ✕
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>자격증</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={currentInput.certification}
                      onChange={(e) => setCurrentInput(prev => ({ ...prev, certification: e.target.value }))}
                      placeholder="자격증명 입력"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToArray('certifications', currentInput.certification, 'certification'))}
                      data-testid="input-certification"
                    />
                    <Button 
                      type="button" 
                      onClick={() => addToArray('certifications', currentInput.certification, 'certification')}
                      data-testid="button-add-certification"
                    >
                      추가
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.certifications.map((cert, index) => (
                      <Badge key={index} variant="default" className="cursor-pointer" onClick={() => removeFromArray('certifications', cert)}>
                        {cert} ✕
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>프로젝트 경험</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={currentInput.project}
                      onChange={(e) => setCurrentInput(prev => ({ ...prev, project: e.target.value }))}
                      placeholder="프로젝트명 입력"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToArray('projects', currentInput.project, 'project'))}
                      data-testid="input-project"
                    />
                    <Button 
                      type="button" 
                      onClick={() => addToArray('projects', currentInput.project, 'project')}
                      data-testid="button-add-project"
                    >
                      추가
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.projects.map((project, index) => (
                      <Badge key={index} variant="outline" className="cursor-pointer" onClick={() => removeFromArray('projects', project)}>
                        {project} ✕
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>언어 능력</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={currentInput.language}
                      onChange={(e) => setCurrentInput(prev => ({ ...prev, language: e.target.value }))}
                      placeholder="언어명 입력"
                      data-testid="input-language"
                    />
                    <Select value={currentInput.languageLevel} onValueChange={(value) => setCurrentInput(prev => ({ ...prev, languageLevel: value }))}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="초급">초급</SelectItem>
                        <SelectItem value="중급">중급</SelectItem>
                        <SelectItem value="고급">고급</SelectItem>
                        <SelectItem value="네이티브">네이티브</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      type="button" 
                      onClick={addLanguage}
                      data-testid="button-add-language"
                    >
                      추가
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.languages.map((lang, index) => (
                      <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeFromArray('languages', lang.language)}>
                        {lang.language} ({lang.level}) ✕
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 4단계: 진로 정보 */}
          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>진로 선호도</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>희망 근무지역</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={currentInput.jobLocation}
                      onChange={(e) => setCurrentInput(prev => ({ ...prev, jobLocation: e.target.value }))}
                      placeholder="지역명 입력"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), (() => {
                        if (currentInput.jobLocation.trim() && !formData.preferences.jobLocation.includes(currentInput.jobLocation.trim())) {
                          const newLocations = [...formData.preferences.jobLocation, currentInput.jobLocation.trim()];
                          handleInputChange('preferences.jobLocation', newLocations);
                          setCurrentInput(prev => ({ ...prev, jobLocation: '' }));
                        }
                      })())}
                      data-testid="input-job-location"
                    />
                    <Button 
                      type="button" 
                      onClick={() => {
                        if (currentInput.jobLocation.trim() && !formData.preferences.jobLocation.includes(currentInput.jobLocation.trim())) {
                          const newLocations = [...formData.preferences.jobLocation, currentInput.jobLocation.trim()];
                          handleInputChange('preferences.jobLocation', newLocations);
                          setCurrentInput(prev => ({ ...prev, jobLocation: '' }));
                        }
                      }}
                      data-testid="button-add-job-location"
                    >
                      추가
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.preferences.jobLocation.map((location, index) => (
                      <Badge key={index} variant="outline" className="cursor-pointer" onClick={() => {
                        const newLocations = formData.preferences.jobLocation.filter(l => l !== location);
                        handleInputChange('preferences.jobLocation', newLocations);
                      }}>
                        {location} ✕
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>희망 직무</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={currentInput.jobType}
                      onChange={(e) => setCurrentInput(prev => ({ ...prev, jobType: e.target.value }))}
                      placeholder="직무명 입력"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), (() => {
                        if (currentInput.jobType.trim() && !formData.preferences.jobType.includes(currentInput.jobType.trim())) {
                          const newTypes = [...formData.preferences.jobType, currentInput.jobType.trim()];
                          handleInputChange('preferences.jobType', newTypes);
                          setCurrentInput(prev => ({ ...prev, jobType: '' }));
                        }
                      })())}
                      data-testid="input-job-type"
                    />
                    <Button 
                      type="button" 
                      onClick={() => {
                        if (currentInput.jobType.trim() && !formData.preferences.jobType.includes(currentInput.jobType.trim())) {
                          const newTypes = [...formData.preferences.jobType, currentInput.jobType.trim()];
                          handleInputChange('preferences.jobType', newTypes);
                          setCurrentInput(prev => ({ ...prev, jobType: '' }));
                        }
                      }}
                      data-testid="button-add-job-type"
                    >
                      추가
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.preferences.jobType.map((type, index) => (
                      <Badge key={index} variant="default" className="cursor-pointer" onClick={() => {
                        const newTypes = formData.preferences.jobType.filter(t => t !== type);
                        handleInputChange('preferences.jobType', newTypes);
                      }}>
                        {type} ✕
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="salaryExpectation">희망 연봉</Label>
                    <Input
                      id="salaryExpectation"
                      value={formData.preferences.salaryExpectation}
                      onChange={(e) => handleInputChange('preferences.salaryExpectation', e.target.value)}
                      placeholder="예: 3000-3500만원"
                      data-testid="input-salary-expectation"
                    />
                  </div>
                  <div>
                    <Label htmlFor="startDate">근무 가능일</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.preferences.startDate}
                      onChange={(e) => handleInputChange('preferences.startDate', e.target.value)}
                      data-testid="input-start-date"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="portfolioUrl">포트폴리오 URL</Label>
                    <Input
                      id="portfolioUrl"
                      value={formData.portfolioUrl}
                      onChange={(e) => handleInputChange('portfolioUrl', e.target.value)}
                      placeholder="https://portfolio.com"
                      data-testid="input-portfolio-url"
                    />
                  </div>
                  <div>
                    <Label htmlFor="githubUrl">GitHub URL</Label>
                    <Input
                      id="githubUrl"
                      value={formData.githubUrl}
                      onChange={(e) => handleInputChange('githubUrl', e.target.value)}
                      placeholder="https://github.com/username"
                      data-testid="input-github-url"
                    />
                  </div>
                  <div>
                    <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                    <Input
                      id="linkedinUrl"
                      value={formData.linkedinUrl}
                      onChange={(e) => handleInputChange('linkedinUrl', e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      data-testid="input-linkedin-url"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 단계 네비게이션 */}
          <div className="flex justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={prevStep}
              disabled={currentStep === 1}
              data-testid="button-previous"
            >
              이전
            </Button>
            
            <div className="flex gap-2">
              {currentStep < 4 ? (
                <Button 
                  type="button" 
                  onClick={nextStep}
                  data-testid="button-next"
                >
                  다음
                </Button>
              ) : (
                <Button 
                  type="submit" 
                  disabled={updateProfileMutation.isPending}
                  data-testid="button-complete"
                >
                  {updateProfileMutation.isPending ? "저장 중..." : "프로필 완성"}
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}