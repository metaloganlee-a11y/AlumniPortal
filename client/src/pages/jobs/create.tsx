import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface JobFormData {
  title: string;
  company: string;
  location: string;
  type: string;
  experience: string;
  salary: string;
  description: string;
  requirements: string;
  benefits: string;
  skills: string[];
  department: string;
  deadline: string;
  isUrgent: boolean;
  isRemote: boolean;
  contactEmail: string;
  contactPhone: string;
}

export default function CreateJobPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  
  const [formData, setFormData] = useState<JobFormData>({
    title: "",
    company: "",
    location: "",
    type: "full-time",
    experience: "entry",
    salary: "",
    description: "",
    requirements: "",
    benefits: "",
    skills: [],
    department: "",
    deadline: "",
    isUrgent: false,
    isRemote: false,
    contactEmail: "",
    contactPhone: ""
  });

  const [currentSkill, setCurrentSkill] = useState("");

  const createJobMutation = useMutation({
    mutationFn: async (jobData: JobFormData) => {
      return apiRequest('/api/jobs', 'POST', jobData);
    },
    onSuccess: () => {
      toast({
        title: "채용 공고 등록 완료",
        description: "새로운 채용 공고가 성공적으로 등록되었습니다."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      navigate('/jobs');
    },
    onError: (error) => {
      toast({
        title: "등록 실패",
        description: "채용 공고 등록에 실패했습니다. 다시 시도해주세요.",
        variant: "destructive"
      });
    }
  });

  const handleInputChange = (field: keyof JobFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addSkill = () => {
    if (currentSkill.trim() && !formData.skills.includes(currentSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, currentSkill.trim()]
      }));
      setCurrentSkill("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.requirements) {
      toast({
        title: "필수 입력 사항",
        description: "제목, 상세 설명, 지원 자격은 필수 입력 항목입니다.",
        variant: "destructive"
      });
      return;
    }

    createJobMutation.mutate(formData);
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
          <h1 className="text-3xl font-bold text-gray-900">채용 공고 등록</h1>
          <p className="text-gray-600 mt-2">새로운 채용 공고를 등록하여 우수한 인재를 찾아보세요</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 기본 정보 */}
          <Card>
            <CardHeader>
              <CardTitle>기본 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">직무명 *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="예: 전자회로 설계 엔지니어"
                    data-testid="input-job-title"
                  />
                </div>
                <div>
                  <Label htmlFor="company">회사명</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                    placeholder="회사명"
                    data-testid="input-company-name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="location">근무지</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="예: 서울특별시 강남구"
                    data-testid="input-location"
                  />
                </div>
                <div>
                  <Label htmlFor="department">부서</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                    placeholder="예: 연구개발부"
                    data-testid="input-department"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="type">고용 형태</Label>
                  <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="고용 형태 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-time">정규직</SelectItem>
                      <SelectItem value="part-time">계약직</SelectItem>
                      <SelectItem value="contract">파견직</SelectItem>
                      <SelectItem value="internship">인턴십</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="experience">경력</Label>
                  <Select value={formData.experience} onValueChange={(value) => handleInputChange('experience', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="경력 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entry">신입</SelectItem>
                      <SelectItem value="junior">1-3년</SelectItem>
                      <SelectItem value="mid">3-5년</SelectItem>
                      <SelectItem value="senior">5년 이상</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="salary">급여</Label>
                  <Input
                    id="salary"
                    value={formData.salary}
                    onChange={(e) => handleInputChange('salary', e.target.value)}
                    placeholder="예: 3000-4000만원"
                    data-testid="input-salary"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isUrgent"
                    checked={formData.isUrgent}
                    onCheckedChange={(checked) => handleInputChange('isUrgent', checked as boolean)}
                    data-testid="checkbox-urgent"
                  />
                  <Label htmlFor="isUrgent">긴급 채용</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isRemote"
                    checked={formData.isRemote}
                    onCheckedChange={(checked) => handleInputChange('isRemote', checked as boolean)}
                    data-testid="checkbox-remote"
                  />
                  <Label htmlFor="isRemote">재택근무 가능</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 상세 설명 */}
          <Card>
            <CardHeader>
              <CardTitle>상세 설명</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="description">직무 설명 *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="담당할 업무와 역할에 대해 자세히 설명해주세요..."
                  rows={5}
                  data-testid="textarea-description"
                />
              </div>

              <div>
                <Label htmlFor="requirements">지원 자격 *</Label>
                <Textarea
                  id="requirements"
                  value={formData.requirements}
                  onChange={(e) => handleInputChange('requirements', e.target.value)}
                  placeholder="필요한 학력, 경력, 자격증 등을 입력해주세요..."
                  rows={4}
                  data-testid="textarea-requirements"
                />
              </div>

              <div>
                <Label htmlFor="benefits">복리후생</Label>
                <Textarea
                  id="benefits"
                  value={formData.benefits}
                  onChange={(e) => handleInputChange('benefits', e.target.value)}
                  placeholder="제공되는 복리후생을 입력해주세요..."
                  rows={3}
                  data-testid="textarea-benefits"
                />
              </div>
            </CardContent>
          </Card>

          {/* 기술 스택 */}
          <Card>
            <CardHeader>
              <CardTitle>필요 기술</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={currentSkill}
                  onChange={(e) => setCurrentSkill(e.target.value)}
                  placeholder="기술명 입력 후 추가 버튼 클릭"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  data-testid="input-skill"
                />
                <Button type="button" onClick={addSkill} data-testid="button-add-skill">
                  추가
                </Button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {formData.skills.map((skill, index) => (
                  <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeSkill(skill)}>
                    {skill} ✕
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 연락처 */}
          <Card>
            <CardHeader>
              <CardTitle>연락처 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contactEmail">담당자 이메일</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                    placeholder="hr@company.com"
                    data-testid="input-contact-email"
                  />
                </div>
                <div>
                  <Label htmlFor="contactPhone">담당자 전화번호</Label>
                  <Input
                    id="contactPhone"
                    value={formData.contactPhone}
                    onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                    placeholder="010-1234-5678"
                    data-testid="input-contact-phone"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="deadline">지원 마감일</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => handleInputChange('deadline', e.target.value)}
                  data-testid="input-deadline"
                />
              </div>
            </CardContent>
          </Card>

          {/* 제출 버튼 */}
          <div className="flex gap-4 justify-end">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => navigate('/jobs')}
              data-testid="button-cancel"
            >
              취소
            </Button>
            <Button 
              type="submit" 
              disabled={createJobMutation.isPending}
              data-testid="button-submit"
            >
              {createJobMutation.isPending ? "등록 중..." : "공고 등록"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}