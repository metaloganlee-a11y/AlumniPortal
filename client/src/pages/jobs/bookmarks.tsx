import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface BookmarkedJob {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship';
  experience: 'entry' | 'junior' | 'mid' | 'senior';
  salary: string;
  deadline: string;
  skills: string[];
  description: string;
  bookmarkedAt: string;
  isUrgent: boolean;
  applicationStatus?: 'not_applied' | 'applied' | 'interviewed' | 'rejected' | 'accepted';
  matchScore: number;
  notes: string;
}

interface JobAlert {
  id: string;
  name: string;
  keywords: string[];
  location: string;
  type: string;
  salary: string;
  enabled: boolean;
  createdAt: string;
  lastMatched: string;
  matchCount: number;
}

export default function JobBookmarksPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("bookmarked_at");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  // Mock data - 실제로는 API에서 가져와야 함
  const mockBookmarkedJobs: BookmarkedJob[] = [
    {
      id: "1",
      title: "전자회로 설계 엔지니어",
      company: "테크이노베이션",
      location: "서울 강남구",
      type: "full-time",
      experience: "entry",
      salary: "3000-3500만원",
      deadline: "2024-02-15",
      skills: ["PCB 설계", "Altium Designer", "회로 해석"],
      description: "전자회로 설계 및 PCB 레이아웃 설계 업무",
      bookmarkedAt: "2024-01-10",
      isUrgent: false,
      applicationStatus: "not_applied",
      matchScore: 95,
      notes: "전주공고 출신 우대, 신입 환영"
    },
    {
      id: "2",
      title: "기계설계 엔지니어",
      company: "스마트팩토리",
      location: "경기 안산시",
      type: "full-time",
      experience: "junior",
      salary: "3500-4000만원",
      deadline: "2024-02-20",
      skills: ["SolidWorks", "AutoCAD", "3D 모델링"],
      description: "자동화 설비 기계설계 및 개발",
      bookmarkedAt: "2024-01-12",
      isUrgent: true,
      applicationStatus: "applied",
      matchScore: 88,
      notes: "1차 서류합격"
    },
    {
      id: "3",
      title: "웹 개발자",
      company: "디지털솔루션",
      location: "서울 마포구",
      type: "full-time",
      experience: "entry",
      salary: "2800-3200만원",
      deadline: "2024-02-25",
      skills: ["React", "Node.js", "JavaScript"],
      description: "웹 애플리케이션 개발 및 유지보수",
      bookmarkedAt: "2024-01-14",
      isUrgent: false,
      applicationStatus: "interviewed",
      matchScore: 82,
      notes: "기술면접 완료, 최종면접 대기"
    }
  ];

  const mockJobAlerts: JobAlert[] = [
    {
      id: "1",
      name: "전자회로 신입 채용",
      keywords: ["전자회로", "PCB", "신입"],
      location: "서울",
      type: "full-time",
      salary: "3000만원 이상",
      enabled: true,
      createdAt: "2024-01-05",
      lastMatched: "2024-01-15",
      matchCount: 5
    },
    {
      id: "2",
      name: "기계설계 경력직",
      keywords: ["기계설계", "SolidWorks", "경력"],
      location: "경기",
      type: "full-time", 
      salary: "3500만원 이상",
      enabled: true,
      createdAt: "2024-01-08",
      lastMatched: "2024-01-12",
      matchCount: 3
    }
  ];

  const { data: bookmarkedJobs = mockBookmarkedJobs } = useQuery<BookmarkedJob[]>({
    queryKey: ['/api/jobs/bookmarks'],
    enabled: !!user
  });

  const { data: jobAlerts = mockJobAlerts } = useQuery<JobAlert[]>({
    queryKey: ['/api/jobs/alerts'],
    enabled: !!user
  });

  const removeBookmarkMutation = useMutation({
    mutationFn: async (jobId: string) => {
      return apiRequest(`/api/jobs/${jobId}/bookmark`, 'DELETE', {});
    },
    onSuccess: () => {
      toast({
        title: "북마크 제거됨",
        description: "채용공고가 북마크에서 제거되었습니다."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/bookmarks'] });
    }
  });

  const updateJobNotesMutation = useMutation({
    mutationFn: async (data: { jobId: string; notes: string }) => {
      return apiRequest(`/api/jobs/${data.jobId}/notes`, 'PUT', { notes: data.notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/bookmarks'] });
    }
  });

  const toggleAlertMutation = useMutation({
    mutationFn: async (data: { alertId: string; enabled: boolean }) => {
      return apiRequest(`/api/jobs/alerts/${data.alertId}`, 'PUT', { enabled: data.enabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/alerts'] });
    }
  });

  const filteredAndSortedJobs = bookmarkedJobs
    .filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           job.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesType = filterType === "all" || job.type === filterType;
      const matchesStatus = filterStatus === "all" || job.applicationStatus === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "deadline":
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        case "match_score":
          return b.matchScore - a.matchScore;
        case "salary":
          return a.salary.localeCompare(b.salary);
        default:
          return new Date(b.bookmarkedAt).getTime() - new Date(a.bookmarkedAt).getTime();
      }
    });

  const getStatusBadge = (status?: string) => {
    if (!status) return null;
    const variants = {
      not_applied: "outline",
      applied: "secondary",
      interviewed: "default",
      rejected: "destructive",
      accepted: "default"
    } as const;
    const labels = {
      not_applied: "미지원",
      applied: "지원완료",
      interviewed: "면접진행",
      rejected: "불합격",
      accepted: "합격"
    };
    return <Badge variant={variants[status as keyof typeof variants]}>{labels[status as keyof typeof labels]}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    const labels = {
      'full-time': '정규직',
      'part-time': '계약직',
      'contract': '파견직',
      'internship': '인턴십'
    };
    return <Badge variant="outline">{labels[type as keyof typeof labels]}</Badge>;
  };

  const handleRemoveBookmark = (jobId: string) => {
    removeBookmarkMutation.mutate(jobId);
  };

  const handleToggleAlert = (alertId: string, enabled: boolean) => {
    toggleAlertMutation.mutate({ alertId, enabled });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">로그인이 필요합니다</h1>
            <p className="text-gray-600 mt-2">북마크 기능을 사용하려면 로그인해주세요.</p>
            <Button asChild className="mt-4">
              <Link href="/login">로그인하기</Link>
            </Button>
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
          <h1 className="text-3xl font-bold text-gray-900">관심 채용공고</h1>
          <p className="text-gray-600 mt-2">북마크한 채용공고를 관리하고 지원 현황을 확인하세요</p>
        </div>

        <Tabs defaultValue="bookmarks" className="space-y-6">
          <TabsList>
            <TabsTrigger value="bookmarks">북마크 ({bookmarkedJobs.length})</TabsTrigger>
            <TabsTrigger value="alerts">채용 알림 ({jobAlerts.length})</TabsTrigger>
            <TabsTrigger value="analytics">지원 분석</TabsTrigger>
          </TabsList>

          <TabsContent value="bookmarks">
            {/* 필터 및 정렬 */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="제목, 회사명, 기술로 검색..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      data-testid="input-search-bookmarks"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="정렬" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bookmarked_at">북마크 최신순</SelectItem>
                        <SelectItem value="deadline">마감일순</SelectItem>
                        <SelectItem value="match_score">매칭점수순</SelectItem>
                        <SelectItem value="salary">급여순</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={filterType} onValueChange={setFilterType}>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="타입" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체 타입</SelectItem>
                        <SelectItem value="full-time">정규직</SelectItem>
                        <SelectItem value="part-time">계약직</SelectItem>
                        <SelectItem value="internship">인턴십</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="지원상태" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체 상태</SelectItem>
                        <SelectItem value="not_applied">미지원</SelectItem>
                        <SelectItem value="applied">지원완료</SelectItem>
                        <SelectItem value="interviewed">면접진행</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 북마크된 채용공고 목록 */}
            <div className="space-y-4">
              {filteredAndSortedJobs.map((job) => (
                <Card key={job.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{job.title}</h3>
                          {job.isUrgent && <Badge variant="destructive">긴급</Badge>}
                          <div className="text-sm text-gray-500">매칭도: {job.matchScore}%</div>
                        </div>
                        <p className="text-gray-600 mb-2">{job.company} • {job.location}</p>
                        <div className="flex items-center gap-2 mb-3">
                          {getTypeBadge(job.type)}
                          {getStatusBadge(job.applicationStatus)}
                          <span className="text-sm text-gray-500">급여: {job.salary}</span>
                          <span className="text-sm text-gray-500">마감: {job.deadline}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {job.skills.map((skill, index) => (
                            <Badge key={index} variant="outline" className="text-xs">{skill}</Badge>
                          ))}
                        </div>
                        {job.notes && (
                          <div className="p-2 bg-yellow-50 rounded text-sm text-gray-700 mb-3">
                            📝 {job.notes}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleRemoveBookmark(job.id)}
                          data-testid={`button-remove-bookmark-${job.id}`}
                        >
                          북마크 해제
                        </Button>
                        <Button asChild size="sm">
                          <Link href={`/jobs/${job.id}`}>상세보기</Link>
                        </Button>
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-500">
                      북마크 추가: {job.bookmarkedAt}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {filteredAndSortedJobs.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">
                    {searchTerm || filterType !== "all" || filterStatus !== "all" 
                      ? "검색 조건에 맞는 북마크가 없습니다." 
                      : "아직 북마크한 채용공고가 없습니다."}
                  </p>
                  <Button asChild>
                    <Link href="/jobs">채용공고 둘러보기</Link>
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="alerts">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>채용 알림 설정</CardTitle>
                  <Button size="sm" data-testid="button-add-alert">새 알림 추가</Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {jobAlerts.map((alert) => (
                    <div key={alert.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium">{alert.name}</h4>
                        <div className="text-sm text-gray-600 mt-1">
                          <span>키워드: {alert.keywords.join(", ")}</span> • 
                          <span> 지역: {alert.location}</span> • 
                          <span> 급여: {alert.salary}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          마지막 매칭: {alert.lastMatched} • 매칭 수: {alert.matchCount}건
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={alert.enabled ? "default" : "secondary"}>
                          {alert.enabled ? "활성" : "비활성"}
                        </Badge>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleToggleAlert(alert.id, !alert.enabled)}
                          data-testid={`button-toggle-alert-${alert.id}`}
                        >
                          {alert.enabled ? "비활성화" : "활성화"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">총 북마크</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{bookmarkedJobs.length}개</div>
                  <p className="text-xs text-gray-500 mt-1">이번 달 +{Math.floor(bookmarkedJobs.length * 0.3)}개</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">지원 완료</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {bookmarkedJobs.filter(j => j.applicationStatus !== 'not_applied').length}개
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    지원률: {Math.round((bookmarkedJobs.filter(j => j.applicationStatus !== 'not_applied').length / bookmarkedJobs.length) * 100) || 0}%
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">평균 매칭도</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {Math.round(bookmarkedJobs.reduce((sum, job) => sum + job.matchScore, 0) / bookmarkedJobs.length) || 0}%
                  </div>
                  <p className="text-xs text-gray-500 mt-1">높은 매칭도 유지 중</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}