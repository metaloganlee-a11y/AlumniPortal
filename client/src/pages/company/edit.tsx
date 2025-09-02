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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface CompanyProfile {
  id: string;
  name: string;
  logo?: string;
  description: string;
  industry: string;
  size: string;
  founded: number;
  location: string;
  website: string;
  email: string;
  phone: string;
  address: string;
  benefits: string[];
  culture: string;
  mission: string;
  vision: string;
  values: string[];
  technologies: string[];
  certifications: string[];
  awards: string[];
  socialResponsibility: string;
  workEnvironment: {
    flexibleHours: boolean;
    remoteWork: boolean;
    casualDress: boolean;
    petFriendly: boolean;
    freeSnacks: boolean;
    gymAccess: boolean;
  };
  recruitmentInfo: {
    activePositions: number;
    averageSalary: string;
    hiringProcess: string;
    internshipProgram: boolean;
    graduateProgram: boolean;
  };
}

export default function EditCompanyPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  
  const [formData, setFormData] = useState<CompanyProfile>({
    id: "",
    name: "",
    description: "",
    industry: "",
    size: "",
    founded: new Date().getFullYear(),
    location: "",
    website: "",
    email: "",
    phone: "",
    address: "",
    benefits: [],
    culture: "",
    mission: "",
    vision: "",
    values: [],
    technologies: [],
    certifications: [],
    awards: [],
    socialResponsibility: "",
    workEnvironment: {
      flexibleHours: false,
      remoteWork: false,
      casualDress: false,
      petFriendly: false,
      freeSnacks: false,
      gymAccess: false
    },
    recruitmentInfo: {
      activePositions: 0,
      averageSalary: "",
      hiringProcess: "",
      internshipProgram: false,
      graduateProgram: false
    }
  });

  const [currentBenefit, setCurrentBenefit] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [currentTech, setCurrentTech] = useState("");
  const [currentCert, setCurrentCert] = useState("");
  const [currentAward, setCurrentAward] = useState("");

  // Mock data - 실제로는 API에서 가져와야 함
  const mockCompanyData: CompanyProfile = {
    id: "1",
    name: "테크이노베이션 주식회사",
    logo: "/api/placeholder/100/100",
    description: "혁신적인 기술로 미래를 만들어가는 전자부품 전문 기업입니다.",
    industry: "전자/IT",
    size: "중소기업 (50-200명)",
    founded: 2015,
    location: "서울특별시 강남구",
    website: "https://techinnovation.co.kr",
    email: "hr@techinnovation.co.kr",
    phone: "02-1234-5678",
    address: "서울특별시 강남구 테헤란로 123",
    benefits: ["4대보험 완비", "연봉제", "성과급", "교육비 지원", "건강검진"],
    culture: "수평적 조직문화와 창의적 사고를 중시하며, 개인의 성장과 회사의 발전이 함께하는 문화를 만들어갑니다.",
    mission: "기술 혁신을 통해 고객에게 최고의 가치를 제공한다.",
    vision: "글로벌 전자부품 시장의 선도기업이 되다.",
    values: ["혁신", "품질", "신뢰", "협력"],
    technologies: ["PCB 설계", "임베디드 시스템", "IoT", "AI"],
    certifications: ["ISO 9001", "ISO 14001", "벤처기업 인증"],
    awards: ["중소기업청장상", "기술혁신상", "우수기업상"],
    socialResponsibility: "지역사회 발전과 환경보호를 위한 다양한 활동을 펼치고 있습니다.",
    workEnvironment: {
      flexibleHours: true,
      remoteWork: true,
      casualDress: true,
      petFriendly: false,
      freeSnacks: true,
      gymAccess: false
    },
    recruitmentInfo: {
      activePositions: 5,
      averageSalary: "3500-4500만원",
      hiringProcess: "서류전형 → 1차 면접 → 2차 면접 → 최종합격",
      internshipProgram: true,
      graduateProgram: true
    }
  };

  const { data: companyData = mockCompanyData } = useQuery<CompanyProfile>({
    queryKey: ['/api/company/profile'],
    enabled: !!user && user.userType === 'company'
  });

  useEffect(() => {
    if (companyData) {
      setFormData(companyData);
    }
  }, [companyData]);

  const updateCompanyMutation = useMutation({
    mutationFn: async (profileData: CompanyProfile) => {
      return apiRequest('/api/company/profile', 'PUT', profileData);
    },
    onSuccess: () => {
      toast({
        title: "프로필 업데이트 완료",
        description: "회사 프로필이 성공적으로 업데이트되었습니다."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/company/profile'] });
      navigate('/dashboard');
    },
    onError: () => {
      toast({
        title: "업데이트 실패",
        description: "프로필 업데이트에 실패했습니다. 다시 시도해주세요.",
        variant: "destructive"
      });
    }
  });

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parentField, childField] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parentField]: {
          ...prev[parentField as keyof CompanyProfile] as any,
          [childField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const addToArray = (field: keyof CompanyProfile, value: string, currentValue: string, setCurrentValue: (value: string) => void) => {
    if (currentValue.trim() && !(formData[field] as string[]).includes(currentValue.trim())) {
      setFormData(prev => ({
        ...prev,
        [field]: [...(prev[field] as string[]), currentValue.trim()]
      }));
      setCurrentValue("");
    }
  };

  const removeFromArray = (field: keyof CompanyProfile, itemToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).filter(item => item !== itemToRemove)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description || !formData.industry) {
      toast({
        title: "필수 입력 사항",
        description: "회사명, 회사 소개, 업종은 필수 입력 항목입니다.",
        variant: "destructive"
      });
      return;
    }

    updateCompanyMutation.mutate(formData);
  };

  if (!user || user.userType !== 'company') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600">접근 권한이 없습니다</h1>
            <p className="text-gray-600 mt-2">기업 회원만 접근 가능합니다.</p>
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
          <h1 className="text-3xl font-bold text-gray-900">회사 프로필 수정</h1>
          <p className="text-gray-600 mt-2">회사 정보를 업데이트하여 더 많은 인재에게 어필하세요</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 기본 정보 */}
          <Card>
            <CardHeader>
              <CardTitle>기본 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 mb-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={formData.logo} />
                  <AvatarFallback>{formData.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <Button type="button" variant="outline" data-testid="button-upload-logo">
                    로고 업로드
                  </Button>
                  <p className="text-sm text-gray-500 mt-1">권장 크기: 200x200px</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">회사명 *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="회사명을 입력하세요"
                    data-testid="input-company-name"
                  />
                </div>
                <div>
                  <Label htmlFor="industry">업종 *</Label>
                  <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="업종 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="전자/IT">전자/IT</SelectItem>
                      <SelectItem value="기계/자동차">기계/자동차</SelectItem>
                      <SelectItem value="건설/건축">건설/건축</SelectItem>
                      <SelectItem value="화학/소재">화학/소재</SelectItem>
                      <SelectItem value="제조업">제조업</SelectItem>
                      <SelectItem value="서비스업">서비스업</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="size">회사 규모</Label>
                  <Select value={formData.size} onValueChange={(value) => handleInputChange('size', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="규모 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="스타트업 (1-10명)">스타트업 (1-10명)</SelectItem>
                      <SelectItem value="소기업 (11-50명)">소기업 (11-50명)</SelectItem>
                      <SelectItem value="중소기업 (50-200명)">중소기업 (50-200명)</SelectItem>
                      <SelectItem value="중견기업 (200-1000명)">중견기업 (200-1000명)</SelectItem>
                      <SelectItem value="대기업 (1000명 이상)">대기업 (1000명 이상)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="founded">설립년도</Label>
                  <Input
                    id="founded"
                    type="number"
                    value={formData.founded}
                    onChange={(e) => handleInputChange('founded', parseInt(e.target.value))}
                    placeholder="설립년도"
                    data-testid="input-founded"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">회사 소개 *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="회사에 대해 소개해주세요..."
                  rows={4}
                  data-testid="textarea-description"
                />
              </div>
            </CardContent>
          </Card>

          {/* 연락처 정보 */}
          <Card>
            <CardHeader>
              <CardTitle>연락처 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">이메일</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="contact@company.com"
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">전화번호</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="02-1234-5678"
                    data-testid="input-phone"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="website">웹사이트</Label>
                  <Input
                    id="website"
                    value={formData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    placeholder="https://company.com"
                    data-testid="input-website"
                  />
                </div>
                <div>
                  <Label htmlFor="location">위치</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="서울특별시 강남구"
                    data-testid="input-location"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">주소</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="상세 주소를 입력하세요"
                  data-testid="input-address"
                />
              </div>
            </CardContent>
          </Card>

          {/* 회사 비전 및 문화 */}
          <Card>
            <CardHeader>
              <CardTitle>비전 및 문화</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="mission">미션</Label>
                <Textarea
                  id="mission"
                  value={formData.mission}
                  onChange={(e) => handleInputChange('mission', e.target.value)}
                  placeholder="회사의 미션을 입력하세요..."
                  rows={2}
                  data-testid="textarea-mission"
                />
              </div>

              <div>
                <Label htmlFor="vision">비전</Label>
                <Textarea
                  id="vision"
                  value={formData.vision}
                  onChange={(e) => handleInputChange('vision', e.target.value)}
                  placeholder="회사의 비전을 입력하세요..."
                  rows={2}
                  data-testid="textarea-vision"
                />
              </div>

              <div>
                <Label htmlFor="culture">기업 문화</Label>
                <Textarea
                  id="culture"
                  value={formData.culture}
                  onChange={(e) => handleInputChange('culture', e.target.value)}
                  placeholder="회사의 문화와 분위기를 설명해주세요..."
                  rows={3}
                  data-testid="textarea-culture"
                />
              </div>

              <div>
                <Label>핵심 가치</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    placeholder="핵심 가치 입력"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToArray('values', currentValue, currentValue, setCurrentValue))}
                    data-testid="input-value"
                  />
                  <Button 
                    type="button" 
                    onClick={() => addToArray('values', currentValue, currentValue, setCurrentValue)}
                    data-testid="button-add-value"
                  >
                    추가
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.values.map((value, index) => (
                    <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeFromArray('values', value)}>
                      {value} ✕
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 근무 환경 */}
          <Card>
            <CardHeader>
              <CardTitle>근무 환경</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="flexibleHours"
                    checked={formData.workEnvironment.flexibleHours}
                    onCheckedChange={(checked) => handleInputChange('workEnvironment.flexibleHours', checked)}
                    data-testid="checkbox-flexible-hours"
                  />
                  <Label htmlFor="flexibleHours">유연근무제</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remoteWork"
                    checked={formData.workEnvironment.remoteWork}
                    onCheckedChange={(checked) => handleInputChange('workEnvironment.remoteWork', checked)}
                    data-testid="checkbox-remote-work"
                  />
                  <Label htmlFor="remoteWork">재택근무</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="casualDress"
                    checked={formData.workEnvironment.casualDress}
                    onCheckedChange={(checked) => handleInputChange('workEnvironment.casualDress', checked)}
                    data-testid="checkbox-casual-dress"
                  />
                  <Label htmlFor="casualDress">자유복장</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="petFriendly"
                    checked={formData.workEnvironment.petFriendly}
                    onCheckedChange={(checked) => handleInputChange('workEnvironment.petFriendly', checked)}
                    data-testid="checkbox-pet-friendly"
                  />
                  <Label htmlFor="petFriendly">반려동물 동반</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="freeSnacks"
                    checked={formData.workEnvironment.freeSnacks}
                    onCheckedChange={(checked) => handleInputChange('workEnvironment.freeSnacks', checked)}
                    data-testid="checkbox-free-snacks"
                  />
                  <Label htmlFor="freeSnacks">간식 제공</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="gymAccess"
                    checked={formData.workEnvironment.gymAccess}
                    onCheckedChange={(checked) => handleInputChange('workEnvironment.gymAccess', checked)}
                    data-testid="checkbox-gym-access"
                  />
                  <Label htmlFor="gymAccess">헬스장 이용</Label>
                </div>
              </div>

              <div>
                <Label>복리후생</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={currentBenefit}
                    onChange={(e) => setCurrentBenefit(e.target.value)}
                    placeholder="복리후생 입력"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addToArray('benefits', currentBenefit, currentBenefit, setCurrentBenefit))}
                    data-testid="input-benefit"
                  />
                  <Button 
                    type="button" 
                    onClick={() => addToArray('benefits', currentBenefit, currentBenefit, setCurrentBenefit)}
                    data-testid="button-add-benefit"
                  >
                    추가
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.benefits.map((benefit, index) => (
                    <Badge key={index} variant="outline" className="cursor-pointer" onClick={() => removeFromArray('benefits', benefit)}>
                      {benefit} ✕
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 제출 버튼 */}
          <div className="flex gap-4 justify-end">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => navigate('/dashboard')}
              data-testid="button-cancel"
            >
              취소
            </Button>
            <Button 
              type="submit" 
              disabled={updateCompanyMutation.isPending}
              data-testid="button-save"
            >
              {updateCompanyMutation.isPending ? "저장 중..." : "저장"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}