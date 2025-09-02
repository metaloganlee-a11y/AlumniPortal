import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface TalentProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  school: string;
  major: string;
  graduationYear: number;
  experience: string;
  currentStatus: 'student' | 'graduate' | 'employed' | 'seeking';
  skills: string[];
  certifications: string[];
  projects: string[];
  gpa: number;
  location: string;
  preferredJobType: string[];
  salaryExpectation: string;
  availableFrom: string;
  lastActive: string;
  profileCompleteness: number;
  isBookmarked: boolean;
  contactAttempts: number;
  notes: string;
}

interface SearchFilters {
  skills: string[];
  experience: string;
  location: string;
  status: string;
  graduationYear: string;
  major: string;
}

export default function TalentPoolPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTalent, setSelectedTalent] = useState<TalentProfile | null>(null);
  const [contactMessage, setContactMessage] = useState("");
  const [filters, setFilters] = useState<SearchFilters>({
    skills: [],
    experience: "all",
    location: "all",
    status: "all",
    graduationYear: "all",
    major: "all"
  });

  // Mock data - 실제로는 API에서 가져와야 함
  const mockTalents: TalentProfile[] = [
    {
      id: "1",
      name: "김전자",
      email: "kim.electronic@email.com",
      phone: "010-1234-5678",
      avatar: "/api/placeholder/64/64",
      school: "전주공업고등학교",
      major: "전자과",
      graduationYear: 2023,
      experience: "1년",
      currentStatus: "seeking",
      skills: ["PCB 설계", "Altium Designer", "C++", "아두이노"],
      certifications: ["전자기기기능사", "PCB설계산업기사"],
      projects: ["IoT 스마트홈 시스템", "드론 제어 시스템"],
      gpa: 3.8,
      location: "서울",
      preferredJobType: ["하드웨어 엔지니어", "임베디드 개발자"],
      salaryExpectation: "3000-3500만원",
      availableFrom: "즉시",
      lastActive: "2024-01-15",
      profileCompleteness: 95,
      isBookmarked: false,
      contactAttempts: 0,
      notes: ""
    },
    {
      id: "2", 
      name: "이기계",
      email: "lee.mechanical@email.com",
      phone: "010-2345-6789",
      school: "전주공업고등학교",
      major: "기계과",
      graduationYear: 2022,
      experience: "2년",
      currentStatus: "employed",
      skills: ["SolidWorks", "AutoCAD", "3D 프린팅", "CNC"],
      certifications: ["기계설계산업기사", "컴활1급"],
      projects: ["자동화 설비 설계", "로봇 암 설계"],
      gpa: 3.6,
      location: "경기",
      preferredJobType: ["기계설계", "생산기술"],
      salaryExpectation: "3500-4000만원",
      availableFrom: "2개월 후",
      lastActive: "2024-01-10",
      profileCompleteness: 88,
      isBookmarked: true,
      contactAttempts: 2,
      notes: "현재 직장에서 근무 중, 이직 검토 중"
    },
    {
      id: "3",
      name: "박컴퓨터",
      email: "park.computer@email.com", 
      phone: "010-3456-7890",
      school: "전주공업고등학교",
      major: "컴퓨터과",
      graduationYear: 2024,
      experience: "신입",
      currentStatus: "student",
      skills: ["Python", "JavaScript", "React", "Node.js"],
      certifications: ["정보처리기능사", "웹디자인기능사"],
      projects: ["쇼핑몰 웹사이트", "모바일 앱 개발"],
      gpa: 4.0,
      location: "전주",
      preferredJobType: ["웹 개발자", "앱 개발자"],
      salaryExpectation: "2800-3200만원",
      availableFrom: "졸업 후",
      lastActive: "2024-01-16",
      profileCompleteness: 92,
      isBookmarked: false,
      contactAttempts: 0,
      notes: ""
    }
  ];

  const { data: talents = mockTalents } = useQuery<TalentProfile[]>({
    queryKey: ['/api/talent-pool'],
    enabled: !!user && user.userType === 'company'
  });

  const bookmarkTalentMutation = useMutation({
    mutationFn: async (talentId: string) => {
      return apiRequest(`/api/talent-pool/${talentId}/bookmark`, 'POST', {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/talent-pool'] });
    }
  });

  const contactTalentMutation = useMutation({
    mutationFn: async (data: { talentId: string; message: string }) => {
      return apiRequest(`/api/talent-pool/${data.talentId}/contact`, 'POST', {
        message: data.message
      });
    },
    onSuccess: () => {
      toast({
        title: "연락 메시지 발송",
        description: "인재에게 연락 메시지가 성공적으로 발송되었습니다."
      });
      setContactMessage("");
      setSelectedTalent(null);
      queryClient.invalidateQueries({ queryKey: ['/api/talent-pool'] });
    },
    onError: () => {
      toast({
        title: "발송 실패",
        description: "메시지 발송에 실패했습니다.",
        variant: "destructive"
      });
    }
  });

  const filteredTalents = talents.filter(talent => {
    const matchesSearch = talent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         talent.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         talent.major.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilters = 
      (filters.experience === "all" || talent.experience.includes(filters.experience)) &&
      (filters.location === "all" || talent.location === filters.location) &&
      (filters.status === "all" || talent.currentStatus === filters.status) &&
      (filters.graduationYear === "all" || talent.graduationYear.toString() === filters.graduationYear) &&
      (filters.major === "all" || talent.major === filters.major) &&
      (filters.skills.length === 0 || filters.skills.some(skill => talent.skills.includes(skill)));

    return matchesSearch && matchesFilters;
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      student: "outline",
      graduate: "secondary",
      employed: "default",
      seeking: "destructive"
    } as const;
    const labels = {
      student: "재학생",
      graduate: "졸업생",
      employed: "재직중",
      seeking: "구직중"
    };
    return <Badge variant={variants[status as keyof typeof variants]}>{labels[status as keyof typeof labels]}</Badge>;
  };

  const handleBookmark = (talentId: string) => {
    bookmarkTalentMutation.mutate(talentId);
  };

  const handleContact = () => {
    if (!selectedTalent || !contactMessage.trim()) return;
    
    contactTalentMutation.mutate({
      talentId: selectedTalent.id,
      message: contactMessage
    });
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
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">인재 풀</h1>
          <p className="text-gray-600 mt-2">전주공업고등학교 출신 우수 인재들을 찾아보세요</p>
        </div>

        <Tabs defaultValue="search" className="space-y-6">
          <TabsList>
            <TabsTrigger value="search">인재 검색</TabsTrigger>
            <TabsTrigger value="bookmarks">관심 인재</TabsTrigger>
            <TabsTrigger value="contacted">연락한 인재</TabsTrigger>
          </TabsList>

          <TabsContent value="search">
            {/* 검색 및 필터 */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div>
                    <Input
                      placeholder="이름, 기술, 전공으로 검색..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      data-testid="input-search-talents"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({...prev, status: value}))}>
                      <SelectTrigger>
                        <SelectValue placeholder="상태" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체 상태</SelectItem>
                        <SelectItem value="student">재학생</SelectItem>
                        <SelectItem value="graduate">졸업생</SelectItem>
                        <SelectItem value="seeking">구직중</SelectItem>
                        <SelectItem value="employed">재직중</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={filters.major} onValueChange={(value) => setFilters(prev => ({...prev, major: value}))}>
                      <SelectTrigger>
                        <SelectValue placeholder="전공" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체 전공</SelectItem>
                        <SelectItem value="전자과">전자과</SelectItem>
                        <SelectItem value="기계과">기계과</SelectItem>
                        <SelectItem value="건축과">건축과</SelectItem>
                        <SelectItem value="컴퓨터과">컴퓨터과</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={filters.experience} onValueChange={(value) => setFilters(prev => ({...prev, experience: value}))}>
                      <SelectTrigger>
                        <SelectValue placeholder="경력" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체 경력</SelectItem>
                        <SelectItem value="신입">신입</SelectItem>
                        <SelectItem value="1년">1년차</SelectItem>
                        <SelectItem value="2년">2년차</SelectItem>
                        <SelectItem value="3년">3년 이상</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={filters.location} onValueChange={(value) => setFilters(prev => ({...prev, location: value}))}>
                      <SelectTrigger>
                        <SelectValue placeholder="지역" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체 지역</SelectItem>
                        <SelectItem value="서울">서울</SelectItem>
                        <SelectItem value="경기">경기</SelectItem>
                        <SelectItem value="전주">전주</SelectItem>
                        <SelectItem value="부산">부산</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={filters.graduationYear} onValueChange={(value) => setFilters(prev => ({...prev, graduationYear: value}))}>
                      <SelectTrigger>
                        <SelectValue placeholder="졸업년도" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체 연도</SelectItem>
                        <SelectItem value="2024">2024년</SelectItem>
                        <SelectItem value="2023">2023년</SelectItem>
                        <SelectItem value="2022">2022년</SelectItem>
                        <SelectItem value="2021">2021년</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button 
                      variant="outline" 
                      onClick={() => setFilters({
                        skills: [],
                        experience: "all",
                        location: "all", 
                        status: "all",
                        graduationYear: "all",
                        major: "all"
                      })}
                      data-testid="button-reset-filters"
                    >
                      필터 초기화
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 인재 목록 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTalents.map((talent) => (
                <Card key={talent.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={talent.avatar} />
                          <AvatarFallback>{talent.name[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold">{talent.name}</h3>
                          <p className="text-sm text-gray-500">{talent.major} ({talent.graduationYear})</p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleBookmark(talent.id)}
                        data-testid={`button-bookmark-${talent.id}`}
                      >
                        {talent.isBookmarked ? "★" : "☆"}
                      </Button>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      {getStatusBadge(talent.currentStatus)}
                      <span className="text-sm text-gray-500">{talent.experience}</span>
                    </div>

                    <div>
                      <p className="text-sm font-medium mb-1">주요 기술:</p>
                      <div className="flex flex-wrap gap-1">
                        {talent.skills.slice(0, 3).map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs">{skill}</Badge>
                        ))}
                        {talent.skills.length > 3 && (
                          <Badge variant="outline" className="text-xs">+{talent.skills.length - 3}</Badge>
                        )}
                      </div>
                    </div>

                    <div className="text-sm text-gray-600">
                      <p>GPA: {talent.gpa}</p>
                      <p>희망급여: {talent.salaryExpectation}</p>
                      <p>근무가능: {talent.availableFrom}</p>
                    </div>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          className="w-full" 
                          onClick={() => setSelectedTalent(talent)}
                          data-testid={`button-contact-${talent.id}`}
                        >
                          연락하기
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>{talent.name}에게 연락하기</DialogTitle>
                        </DialogHeader>
                        
                        {selectedTalent && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded">
                              <div><strong>전공:</strong> {selectedTalent.major}</div>
                              <div><strong>졸업:</strong> {selectedTalent.graduationYear}년</div>
                              <div><strong>경력:</strong> {selectedTalent.experience}</div>
                              <div><strong>위치:</strong> {selectedTalent.location}</div>
                            </div>

                            <div>
                              <strong>보유 기술:</strong>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {selectedTalent.skills.map((skill, index) => (
                                  <Badge key={index} variant="outline">{skill}</Badge>
                                ))}
                              </div>
                            </div>

                            <div>
                              <strong>자격증:</strong>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {selectedTalent.certifications.map((cert, index) => (
                                  <Badge key={index} variant="secondary">{cert}</Badge>
                                ))}
                              </div>
                            </div>

                            <div>
                              <strong>연락 메시지:</strong>
                              <Textarea
                                value={contactMessage}
                                onChange={(e) => setContactMessage(e.target.value)}
                                placeholder="인재에게 보낼 메시지를 입력하세요..."
                                rows={4}
                                data-testid="textarea-contact-message"
                              />
                            </div>

                            <Button 
                              onClick={handleContact}
                              disabled={contactTalentMutation.isPending || !contactMessage.trim()}
                              className="w-full"
                              data-testid="button-send-contact"
                            >
                              {contactTalentMutation.isPending ? "발송 중..." : "메시지 발송"}
                            </Button>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredTalents.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">검색 조건에 맞는 인재가 없습니다.</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => {
                    setSearchTerm("");
                    setFilters({
                      skills: [],
                      experience: "all",
                      location: "all",
                      status: "all", 
                      graduationYear: "all",
                      major: "all"
                    });
                  }}
                >
                  검색 조건 초기화
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="bookmarks">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {talents.filter(t => t.isBookmarked).map((talent) => (
                <Card key={talent.id}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={talent.avatar} />
                        <AvatarFallback>{talent.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">{talent.name}</h3>
                        <p className="text-sm text-gray-500">{talent.major}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">연락 시도: {talent.contactAttempts}회</p>
                    {talent.notes && <p className="text-sm mt-2 p-2 bg-gray-50 rounded">{talent.notes}</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="contacted">
            <div className="space-y-4">
              {talents.filter(t => t.contactAttempts > 0).map((talent) => (
                <Card key={talent.id}>
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={talent.avatar} />
                          <AvatarFallback>{talent.name[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold">{talent.name}</h3>
                          <p className="text-sm text-gray-500">{talent.major} • {talent.experience}</p>
                          <p className="text-xs text-gray-400">마지막 연락: {talent.lastActive}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline">연락 {talent.contactAttempts}회</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}