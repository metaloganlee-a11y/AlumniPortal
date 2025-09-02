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
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  applicantName: string;
  applicantEmail: string;
  appliedDate: string;
  status: 'pending' | 'reviewing' | 'interviewed' | 'accepted' | 'rejected';
  resume: string;
  coverLetter: string;
  phone: string;
  experience: string;
  skills: string[];
  rating: number;
  notes: string;
}

interface JobPosition {
  id: string;
  title: string;
  department: string;
  applications: number;
  status: 'active' | 'closed' | 'draft';
  deadline: string;
}

export default function ApplicationsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedJob, setSelectedJob] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");

  // Mock data - 실제로는 API에서 가져와야 함
  const mockApplications: Application[] = [
    {
      id: "1",
      jobId: "job1",
      jobTitle: "전자회로 설계 엔지니어",
      applicantName: "김지원",
      applicantEmail: "kim.jiwon@email.com",
      appliedDate: "2024-01-15",
      status: "pending",
      resume: "5년 경력의 전자회로 설계 전문가...",
      coverLetter: "귀사의 전자회로 설계 포지션에 지원합니다...",
      phone: "010-1234-5678",
      experience: "5년",
      skills: ["Altium Designer", "PCB 설계", "아날로그 회로"],
      rating: 0,
      notes: ""
    },
    {
      id: "2",
      jobId: "job1", 
      jobTitle: "전자회로 설계 엔지니어",
      applicantName: "이기술",
      applicantEmail: "lee.tech@email.com",
      appliedDate: "2024-01-14",
      status: "reviewing",
      resume: "전주공고 전자과 졸업, 3년 경력...",
      coverLetter: "전주공고 출신으로서 후배들을 위해...",
      phone: "010-2345-6789",
      experience: "3년",
      skills: ["Eagle", "FPGA", "임베디드"],
      rating: 4,
      notes: "기술 면접 준비 중"
    },
    {
      id: "3",
      jobId: "job2",
      jobTitle: "기계설계 엔지니어",
      applicantName: "박설계",
      applicantEmail: "park.design@email.com",
      appliedDate: "2024-01-13",
      status: "interviewed",
      resume: "CAD 전문가, 자동차 부품 설계 경력...",
      coverLetter: "기계설계 분야에서의 경험을 바탕으로...",
      phone: "010-3456-7890",
      experience: "4년",
      skills: ["SolidWorks", "AutoCAD", "3D 모델링"],
      rating: 5,
      notes: "최종 면접 완료, 긍정적 반응"
    }
  ];

  const mockJobs: JobPosition[] = [
    {
      id: "job1",
      title: "전자회로 설계 엔지니어",
      department: "연구개발부",
      applications: 15,
      status: "active",
      deadline: "2024-02-15"
    },
    {
      id: "job2", 
      title: "기계설계 엔지니어",
      department: "설계팀",
      applications: 8,
      status: "active", 
      deadline: "2024-02-20"
    },
    {
      id: "job3",
      title: "품질관리 담당자",
      department: "품질보증부",
      applications: 12,
      status: "closed",
      deadline: "2024-01-31"
    }
  ];

  const { data: applications = mockApplications } = useQuery<Application[]>({
    queryKey: ['/api/applications'],
    enabled: !!user && user.userType === 'company'
  });

  const { data: jobs = mockJobs } = useQuery<JobPosition[]>({
    queryKey: ['/api/jobs/company'],
    enabled: !!user && user.userType === 'company'
  });

  const updateApplicationMutation = useMutation({
    mutationFn: async (data: { applicationId: string; status: string; notes: string; rating?: number }) => {
      return apiRequest(`/api/applications/${data.applicationId}`, 'PUT', {
        status: data.status,
        notes: data.notes,
        rating: data.rating
      });
    },
    onSuccess: () => {
      toast({
        title: "지원서 업데이트 완료",
        description: "지원서 상태가 성공적으로 업데이트되었습니다."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/applications'] });
      setSelectedApplication(null);
      setReviewNotes("");
    },
    onError: () => {
      toast({
        title: "업데이트 실패",
        description: "지원서 업데이트에 실패했습니다.",
        variant: "destructive"
      });
    }
  });

  const filteredApplications = applications.filter(app => {
    const matchesStatus = selectedStatus === "all" || app.status === selectedStatus;
    const matchesJob = selectedJob === "all" || app.jobId === selectedJob;
    const matchesSearch = app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.applicantEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesJob && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "outline",
      reviewing: "secondary",
      interviewed: "default",
      accepted: "default",
      rejected: "destructive"
    } as const;
    const labels = {
      pending: "검토 대기",
      reviewing: "검토 중",
      interviewed: "면접 완료",
      accepted: "합격",
      rejected: "불합격"
    };
    return <Badge variant={variants[status as keyof typeof variants]}>{labels[status as keyof typeof labels]}</Badge>;
  };

  const getJobStatusBadge = (status: string) => {
    const variants = {
      active: "default",
      closed: "secondary",
      draft: "outline"
    } as const;
    const labels = {
      active: "채용 중",
      closed: "마감",
      draft: "임시저장"
    };
    return <Badge variant={variants[status as keyof typeof variants]}>{labels[status as keyof typeof labels]}</Badge>;
  };

  const handleStatusUpdate = (newStatus: string, rating?: number) => {
    if (!selectedApplication) return;
    
    updateApplicationMutation.mutate({
      applicationId: selectedApplication.id,
      status: newStatus,
      notes: reviewNotes,
      rating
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
          <h1 className="text-3xl font-bold text-gray-900">지원서 관리</h1>
          <p className="text-gray-600 mt-2">채용 공고별 지원서를 검토하고 관리하세요</p>
        </div>

        <Tabs defaultValue="applications" className="space-y-6">
          <TabsList>
            <TabsTrigger value="applications">지원서 목록</TabsTrigger>
            <TabsTrigger value="jobs">채용 공고 현황</TabsTrigger>
            <TabsTrigger value="analytics">채용 분석</TabsTrigger>
          </TabsList>

          <TabsContent value="applications">
            {/* 필터 및 검색 */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="지원자명, 이메일, 직무명으로 검색..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      data-testid="input-search-applications"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="상태 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체 상태</SelectItem>
                        <SelectItem value="pending">검토 대기</SelectItem>
                        <SelectItem value="reviewing">검토 중</SelectItem>
                        <SelectItem value="interviewed">면접 완료</SelectItem>
                        <SelectItem value="accepted">합격</SelectItem>
                        <SelectItem value="rejected">불합격</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={selectedJob} onValueChange={setSelectedJob}>
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="채용 공고 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체 공고</SelectItem>
                        {jobs.map((job) => (
                          <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 지원서 테이블 */}
            <Card>
              <CardHeader>
                <CardTitle>지원서 목록 ({filteredApplications.length}건)</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>지원자</TableHead>
                      <TableHead>직무</TableHead>
                      <TableHead>지원일</TableHead>
                      <TableHead>경력</TableHead>
                      <TableHead>상태</TableHead>
                      <TableHead>평가</TableHead>
                      <TableHead>관리</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredApplications.map((application) => (
                      <TableRow key={application.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{application.applicantName}</div>
                            <div className="text-sm text-gray-500">{application.applicantEmail}</div>
                          </div>
                        </TableCell>
                        <TableCell>{application.jobTitle}</TableCell>
                        <TableCell>{application.appliedDate}</TableCell>
                        <TableCell>{application.experience}</TableCell>
                        <TableCell>{getStatusBadge(application.status)}</TableCell>
                        <TableCell>
                          {application.rating > 0 && (
                            <div className="flex items-center">
                              {"★".repeat(application.rating)}{"☆".repeat(5-application.rating)}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setSelectedApplication(application)}
                                data-testid={`button-review-${application.id}`}
                              >
                                검토
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>{application.applicantName} - {application.jobTitle}</DialogTitle>
                              </DialogHeader>
                              
                              {selectedApplication && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div><strong>이메일:</strong> {selectedApplication.applicantEmail}</div>
                                    <div><strong>전화:</strong> {selectedApplication.phone}</div>
                                    <div><strong>경력:</strong> {selectedApplication.experience}</div>
                                    <div><strong>지원일:</strong> {selectedApplication.appliedDate}</div>
                                  </div>

                                  <div>
                                    <strong>보유 기술:</strong>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {selectedApplication.skills.map((skill, index) => (
                                        <Badge key={index} variant="outline">{skill}</Badge>
                                      ))}
                                    </div>
                                  </div>

                                  <div>
                                    <strong>자기소개서:</strong>
                                    <p className="mt-1 p-2 bg-gray-50 rounded text-sm">{selectedApplication.coverLetter}</p>
                                  </div>

                                  <div>
                                    <strong>이력서:</strong>
                                    <p className="mt-1 p-2 bg-gray-50 rounded text-sm">{selectedApplication.resume}</p>
                                  </div>

                                  <div>
                                    <strong>검토 메모:</strong>
                                    <Textarea
                                      value={reviewNotes}
                                      onChange={(e) => setReviewNotes(e.target.value)}
                                      placeholder="검토 내용을 입력하세요..."
                                      data-testid="textarea-review-notes"
                                    />
                                  </div>

                                  <div className="flex gap-2 flex-wrap">
                                    <Button 
                                      variant="outline" 
                                      onClick={() => handleStatusUpdate('reviewing')}
                                      disabled={updateApplicationMutation.isPending}
                                      data-testid="button-status-reviewing"
                                    >
                                      검토 중으로 변경
                                    </Button>
                                    <Button 
                                      variant="outline" 
                                      onClick={() => handleStatusUpdate('interviewed', 4)}
                                      disabled={updateApplicationMutation.isPending}
                                      data-testid="button-status-interviewed"
                                    >
                                      면접 완료
                                    </Button>
                                    <Button 
                                      variant="default" 
                                      onClick={() => handleStatusUpdate('accepted', 5)}
                                      disabled={updateApplicationMutation.isPending}
                                      data-testid="button-status-accepted"
                                    >
                                      합격
                                    </Button>
                                    <Button 
                                      variant="destructive" 
                                      onClick={() => handleStatusUpdate('rejected', 2)}
                                      disabled={updateApplicationMutation.isPending}
                                      data-testid="button-status-rejected"
                                    >
                                      불합격
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {filteredApplications.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    검색 조건에 맞는 지원서가 없습니다.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="jobs">
            <Card>
              <CardHeader>
                <CardTitle>채용 공고 현황</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>직무명</TableHead>
                      <TableHead>부서</TableHead>
                      <TableHead>지원자 수</TableHead>
                      <TableHead>상태</TableHead>
                      <TableHead>마감일</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {jobs.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell className="font-medium">{job.title}</TableCell>
                        <TableCell>{job.department}</TableCell>
                        <TableCell>{job.applications}명</TableCell>
                        <TableCell>{getJobStatusBadge(job.status)}</TableCell>
                        <TableCell>{job.deadline}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">총 지원자</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{applications.length}명</div>
                  <p className="text-xs text-gray-500 mt-1">이번 달 +12%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">면접 진행률</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {Math.round((applications.filter(a => a.status === 'interviewed' || a.status === 'accepted').length / applications.length) * 100) || 0}%
                  </div>
                  <p className="text-xs text-gray-500 mt-1">전월 대비 +5%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">합격률</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {Math.round((applications.filter(a => a.status === 'accepted').length / applications.length) * 100) || 0}%
                  </div>
                  <p className="text-xs text-gray-500 mt-1">목표 대비 양호</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}