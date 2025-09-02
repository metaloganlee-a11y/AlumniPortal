import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Upload, Eye, Edit, Trash2, Plus, Clock, CheckCircle, User, Bot, TrendingUp, AlertCircle, Target, Star, Lightbulb, Download } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AIFeedbackVisualization } from "@/components/AIFeedbackVisualization";

// Form schemas
const resumeFormSchema = z.object({
  title: z.string().min(1, "제목을 입력해주세요"),
  description: z.string().optional(),
  fileUrl: z.string().min(1, "파일을 업로드해주세요"),
  userId: z.string().min(1, "사용자 ID가 필요합니다"),
});

const reviewRequestFormSchema = z.object({
  resumeId: z.string().min(1, "이력서를 선택해주세요"),
  studentId: z.string().min(1, "학생 ID가 필요합니다"),
  priority: z.enum(["low", "normal", "high"]).default("normal"),
});

const aiReviewFormSchema = z.object({
  resumeId: z.string().min(1, "이력서를 선택해주세요"),
  userId: z.string().min(1, "사용자 ID가 필요합니다"),
});

type ResumeFormData = z.infer<typeof resumeFormSchema>;
type ReviewRequestFormData = z.infer<typeof reviewRequestFormSchema>;
type AIReviewFormData = z.infer<typeof aiReviewFormSchema>;

export default function ResumeManagement() {
  const [selectedTab, setSelectedTab] = useState("my-resumes");
  const [isResumeDialogOpen, setIsResumeDialogOpen] = useState(false);
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [isAIReviewDialogOpen, setIsAIReviewDialogOpen] = useState(false);
  const [editingResume, setEditingResume] = useState<any>(null);
  const [selectedAIReview, setSelectedAIReview] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock user ID - using existing user from database
  const currentUserId = "ecf32be3-9ab2-4920-80f0-7926a8d7a3ba";

  // Fetch user's resumes
  const { data: resumes = [], isLoading: resumesLoading } = useQuery({
    queryKey: ['/api/resumes', { userId: currentUserId }],
  });

  // Fetch user's review requests
  const { data: reviewRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ['/api/resume-reviews', { studentId: currentUserId }],
  });

  // Fetch user's AI reviews
  const { data: aiReviews = [], isLoading: aiReviewsLoading } = useQuery({
    queryKey: ['/api/resume-ai-reviews', { userId: currentUserId }],
  });

  // Resume form
  const resumeForm = useForm<ResumeFormData>({
    resolver: zodResolver(resumeFormSchema),
    defaultValues: {
      title: "",
      description: "",
      fileUrl: "",
      userId: currentUserId,
    },
  });

  // Review request form
  const requestForm = useForm<ReviewRequestFormData>({
    resolver: zodResolver(reviewRequestFormSchema),
    defaultValues: {
      resumeId: "",
      studentId: currentUserId,
      priority: "normal",
    },
  });

  // AI review form
  const aiReviewForm = useForm<AIReviewFormData>({
    resolver: zodResolver(aiReviewFormSchema),
    defaultValues: {
      resumeId: "",
      userId: currentUserId,
    },
  });

  // Mutations
  const createResumeMutation = useMutation({
    mutationFn: (data: ResumeFormData) => apiRequest('/api/resumes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      toast({ title: "성공", description: "이력서가 등록되었습니다." });
      setIsResumeDialogOpen(false);
      resumeForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/resumes'] });
    },
    onError: () => {
      toast({ title: "오류", description: "이력서 등록에 실패했습니다.", variant: "destructive" });
    },
  });

  const updateResumeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ResumeFormData> }) => 
      apiRequest(`/api/resumes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      toast({ title: "성공", description: "이력서가 수정되었습니다." });
      setIsResumeDialogOpen(false);
      setEditingResume(null);
      resumeForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/resumes'] });
    },
    onError: () => {
      toast({ title: "오류", description: "이력서 수정에 실패했습니다.", variant: "destructive" });
    },
  });

  const deleteResumeMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/resumes/${id}`, {
      method: 'DELETE',
    }),
    onSuccess: () => {
      toast({ title: "성공", description: "이력서가 삭제되었습니다." });
      queryClient.invalidateQueries({ queryKey: ['/api/resumes'] });
    },
    onError: () => {
      toast({ title: "오류", description: "이력서 삭제에 실패했습니다.", variant: "destructive" });
    },
  });

  const createReviewRequestMutation = useMutation({
    mutationFn: (data: ReviewRequestFormData) => apiRequest('/api/resume-reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      toast({ title: "성공", description: "첨삭 신청이 완료되었습니다." });
      setIsRequestDialogOpen(false);
      requestForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/resume-reviews'] });
    },
    onError: () => {
      toast({ title: "오류", description: "첨삭 신청에 실패했습니다.", variant: "destructive" });
    },
  });

  // Mock AI analysis function
  const generateMockAnalysis = (resumeId: string) => {
    return {
      overallScore: Math.floor(Math.random() * 30) + 70, // 70-99
      sections: {
        contact: {
          score: Math.floor(Math.random() * 20) + 80,
          feedback: "연락처 정보가 명확하고 완전합니다.",
          suggestions: ["이메일 주소 전문성 향상", "LinkedIn 프로필 링크 추가"]
        },
        summary: {
          score: Math.floor(Math.random() * 25) + 70,
          feedback: "자기소개가 구체적이지만 더 임팩트있게 작성할 수 있습니다.",
          suggestions: ["핵심 성과 수치화", "직무와 연관된 키워드 강화"]
        },
        experience: {
          score: Math.floor(Math.random() * 30) + 65,
          feedback: "경력 사항이 잘 정리되어 있으나 성과 중심으로 보완이 필요합니다.",
          suggestions: ["STAR 기법 활용", "정량적 성과 지표 추가", "직무 관련성 강화"]
        },
        education: {
          score: Math.floor(Math.random() * 15) + 85,
          feedback: "학력 정보가 적절하게 기재되어 있습니다.",
          suggestions: ["관련 과목 및 프로젝트 추가"]
        },
        skills: {
          score: Math.floor(Math.random() * 25) + 70,
          feedback: "기술 스택이 명시되어 있으나 숙련도 표시가 필요합니다.",
          suggestions: ["기술 숙련도 레벨 표시", "최신 기술 트렌드 반영"]
        }
      },
      strengths: [
        "명확한 경력 진행 과정",
        "관련 기술 스택 보유",
        "교육 배경과 직무의 연관성",
        "체계적인 문서 구성"
      ],
      improvements: [
        "성과 지표의 구체화",
        "직무 관련 키워드 보강",
        "개인 브랜딩 강화",
        "프로젝트 경험 상세화"
      ],
      keywords: {
        missing: ["데이터 분석", "팀 리더십", "프로젝트 관리", "고객 응대"],
        present: ["Java", "Spring", "데이터베이스", "웹 개발", "협업"]
      },
      industryMatch: {
        score: Math.floor(Math.random() * 20) + 75,
        targetIndustry: "IT/소프트웨어",
        recommendations: [
          "클라우드 기술 경험 추가",
          "애자일 방법론 경험 강조",
          "최신 프레임워크 학습 이력 보완"
        ]
      }
    };
  };

  // Create AI review mutation
  const createAIReviewMutation = useMutation({
    mutationFn: async (data: AIReviewFormData) => {
      setIsAnalyzing(true);
      
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const analysisResult = generateMockAnalysis(data.resumeId);
      
      const reviewData = {
        resumeId: data.resumeId,
        userId: data.userId,
        overallScore: analysisResult.overallScore,
        analysis: analysisResult,
        suggestions: analysisResult.improvements,
        strengths: analysisResult.strengths,
        weaknesses: analysisResult.improvements,
        industryMatch: analysisResult.industryMatch
      };

      return apiRequest('/api/resume-ai-reviews', {
        method: 'POST',
        body: JSON.stringify(reviewData),
      });
    },
    onSuccess: (result) => {
      setIsAnalyzing(false);
      toast({ title: "성공", description: "AI 분석이 완료되었습니다." });
      setIsAIReviewDialogOpen(false);
      aiReviewForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/resume-ai-reviews'] });
      setSelectedAIReview(result);
    },
    onError: () => {
      setIsAnalyzing(false);
      toast({ title: "오류", description: "AI 분석에 실패했습니다.", variant: "destructive" });
    },
  });

  const handleResumeSubmit = (data: ResumeFormData) => {
    if (editingResume) {
      updateResumeMutation.mutate({ id: editingResume.id, data });
    } else {
      createResumeMutation.mutate(data);
    }
  };

  const handleEdit = (resume: any) => {
    setEditingResume(resume);
    resumeForm.reset({
      title: resume.title,
      description: resume.description || "",
      fileUrl: resume.fileUrl,
      userId: resume.userId,
    });
    setIsResumeDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteResumeMutation.mutate(id);
  };

  const handleRequestReview = (resumeId: string) => {
    requestForm.setValue("resumeId", resumeId);
    setIsRequestDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: "대기중", variant: "secondary" as const },
      assigned: { label: "배정됨", variant: "default" as const },
      in_progress: { label: "진행중", variant: "default" as const },
      completed: { label: "완료", variant: "default" as const },
      cancelled: { label: "취소됨", variant: "destructive" as const },
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { label: "낮음", variant: "secondary" as const },
      normal: { label: "보통", variant: "default" as const },
      high: { label: "높음", variant: "destructive" as const },
    };
    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.normal;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 80) return "text-blue-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 90) return { label: "우수", variant: "default" as const };
    if (score >= 80) return { label: "좋음", variant: "secondary" as const };
    if (score >= 70) return { label: "보통", variant: "secondary" as const };
    return { label: "개선필요", variant: "destructive" as const };
  };

  const handleStartAIAnalysis = (data: AIReviewFormData) => {
    createAIReviewMutation.mutate(data);
  };

  return (
    <div className="container mx-auto py-6 space-y-6" data-testid="resume-management-page">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">이력서 관리</h1>
          <p className="text-muted-foreground">이력서를 등록하고 첨삭 서비스를 신청하세요</p>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="my-resumes" data-testid="tab-my-resumes">내 이력서</TabsTrigger>
          <TabsTrigger value="review-requests" data-testid="tab-review-requests">첨삭 신청 현황</TabsTrigger>
          <TabsTrigger value="ai-analysis" data-testid="tab-ai-analysis">AI 분석</TabsTrigger>
        </TabsList>

        <TabsContent value="my-resumes" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">등록된 이력서</h2>
            <Dialog open={isResumeDialogOpen} onOpenChange={setIsResumeDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-resume">
                  <Plus className="h-4 w-4 mr-2" />
                  이력서 등록
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingResume ? "이력서 수정" : "새 이력서 등록"}</DialogTitle>
                  <DialogDescription>
                    이력서 파일을 업로드하고 기본 정보를 입력해주세요.
                  </DialogDescription>
                </DialogHeader>
                <Form {...resumeForm}>
                  <form onSubmit={resumeForm.handleSubmit(handleResumeSubmit)} className="space-y-4">
                    <FormField
                      control={resumeForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>이력서 제목</FormLabel>
                          <FormControl>
                            <Input placeholder="예: 2024년 신입 개발자 이력서" {...field} data-testid="input-resume-title" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={resumeForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>설명 (선택사항)</FormLabel>
                          <FormControl>
                            <Textarea placeholder="이력서에 대한 간단한 설명을 입력해주세요" {...field} data-testid="textarea-resume-description" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={resumeForm.control}
                      name="fileUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>이력서 파일 업로드</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              <input
                                type="file"
                                accept=".pdf,.doc,.docx,.hwp"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    // TODO: Implement file upload to server/cloud storage
                                    // For now, we'll use a placeholder URL
                                    const fileUrl = URL.createObjectURL(file);
                                    field.onChange(fileUrl);
                                    toast({
                                      title: "파일 선택됨",
                                      description: `${file.name} 파일이 선택되었습니다.`
                                    });
                                  }
                                }}
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                data-testid="input-resume-file"
                              />
                              {field.value && (
                                <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
                                  <FileText className="h-4 w-4 text-green-600" />
                                  <span className="text-sm text-green-700">파일이 선택되었습니다</span>
                                </div>
                              )}
                              <Input 
                                placeholder="또는 파일 URL을 직접 입력" 
                                {...field} 
                                data-testid="input-resume-file-url" 
                                className="mt-2"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                          <p className="text-xs text-muted-foreground mt-1">
                            지원 형식: PDF, DOC, DOCX, HWP (최대 10MB)
                          </p>
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="submit" disabled={createResumeMutation.isPending || updateResumeMutation.isPending} data-testid="button-submit-resume">
                        {createResumeMutation.isPending || updateResumeMutation.isPending ? "처리중..." : (editingResume ? "수정" : "등록")}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {resumesLoading ? (
            <div className="flex justify-center py-8">
              <div className="text-muted-foreground">로딩 중...</div>
            </div>
          ) : (resumes as any[]).length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">등록된 이력서가 없습니다.</p>
                <p className="text-sm text-muted-foreground mt-2">첫 번째 이력서를 등록해보세요.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(resumes as any[]).map((resume: any) => (
                <Card key={resume.id} data-testid={`card-resume-${resume.id}`}>
                  <CardHeader>
                    <CardTitle className="text-lg">{resume.title}</CardTitle>
                    <CardDescription>
                      {resume.description || "설명 없음"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-sm text-muted-foreground">
                      등록일: {new Date(resume.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={() => window.open(resume.fileUrl, '_blank')} data-testid={`button-view-resume-${resume.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          보기
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleEdit(resume)} data-testid={`button-edit-resume-${resume.id}`}>
                          <Edit className="h-4 w-4 mr-1" />
                          수정
                        </Button>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="default" size="sm" onClick={() => handleRequestReview(resume.id)} data-testid={`button-request-review-${resume.id}`}>
                          첨삭 신청
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" data-testid={`button-delete-resume-${resume.id}`}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>이력서 삭제</AlertDialogTitle>
                              <AlertDialogDescription>
                                정말로 이 이력서를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>취소</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(resume.id)}>삭제</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="review-requests" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">첨삭 신청 현황</h2>
          </div>

          {requestsLoading ? (
            <div className="flex justify-center py-8">
              <div className="text-muted-foreground">로딩 중...</div>
            </div>
          ) : (reviewRequests as any[]).length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">첨삭 신청 내역이 없습니다.</p>
                <p className="text-sm text-muted-foreground mt-2">이력서를 등록한 후 첨삭을 신청해보세요.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {(reviewRequests as any[]).map((request: any) => (
                <Card key={request.id} data-testid={`card-review-request-${request.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">첨삭 신청 #{request.id.slice(-8)}</CardTitle>
                        <CardDescription>
                          신청일: {new Date(request.createdAt).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <div className="flex space-x-2">
                        {getStatusBadge(request.status)}
                        {getPriorityBadge(request.priority)}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {request.teacherId && (
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">담당 교사: {request.teacherId}</span>
                      </div>
                    )}
                    {request.completedDate && (
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="text-sm">완료일: {new Date(request.completedDate).toLocaleDateString()}</span>
                      </div>
                    )}
                    <div className="flex justify-end">
                      <Button variant="outline" size="sm" data-testid={`button-view-request-${request.id}`}>
                        상세 보기
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="ai-analysis" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Bot className="h-6 w-6 text-blue-600" />
                AI 이력서 분석
              </h2>
              <p className="text-muted-foreground">인공지능을 활용한 스마트 이력서 분석 및 개선 피드백</p>
            </div>
            <Dialog open={isAIReviewDialogOpen} onOpenChange={setIsAIReviewDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-new-ai-analysis">
                  <Bot className="h-4 w-4 mr-2" />
                  새 AI 분석 시작
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>AI 이력서 분석</DialogTitle>
                  <DialogDescription>
                    분석할 이력서를 선택해주세요. AI가 종합적인 피드백을 제공합니다.
                  </DialogDescription>
                </DialogHeader>
                <Form {...aiReviewForm}>
                  <form onSubmit={aiReviewForm.handleSubmit(handleStartAIAnalysis)} className="space-y-4">
                    <FormField
                      control={aiReviewForm.control}
                      name="resumeId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>이력서 선택</FormLabel>
                          <FormControl>
                            <select {...field} className="w-full p-2 border rounded" data-testid="select-resume-ai">
                              <option value="">이력서를 선택해주세요</option>
                              {(resumes as any[]).map((resume: any) => (
                                <option key={resume.id} value={resume.id}>
                                  {resume.title}
                                </option>
                              ))}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Alert>
                      <Lightbulb className="h-4 w-4" />
                      <AlertDescription>
                        AI 분석은 약 2-3분 소요되며, 이력서의 전반적인 품질과 개선사항을 제공합니다.
                      </AlertDescription>
                    </Alert>
                    <DialogFooter>
                      <Button 
                        type="submit" 
                        disabled={createAIReviewMutation.isPending || isAnalyzing} 
                        data-testid="button-start-ai-analysis"
                      >
                        {isAnalyzing ? "분석 중..." : "분석 시작"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Analysis in Progress */}
          {isAnalyzing && (
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-800">
                  <Bot className="h-5 w-5 animate-pulse" />
                  AI 분석 진행 중
                </CardTitle>
                <CardDescription className="text-blue-700">
                  이력서를 분석하고 있습니다. 잠시만 기다려주세요...
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Progress value={66} className="w-full" />
                <p className="text-sm text-blue-600 mt-2">평균 2-3분 소요됩니다</p>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - Analysis History */}
            <div className="lg:col-span-1 space-y-4">
              <h3 className="text-lg font-semibold">분석 이력</h3>
              
              {aiReviewsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="text-muted-foreground">로딩 중...</div>
                </div>
              ) : (aiReviews as any[]).length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center">
                    <Bot className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">분석 이력이 없습니다.</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      첫 번째 AI 분석을 시작해보세요.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {(aiReviews as any[]).map((review: any) => {
                    const scoreBadge = getScoreBadge(review.score || 0);
                    return (
                      <Card 
                        key={review.id}
                        className={`cursor-pointer transition-colors ${selectedAIReview?.id === review.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
                        onClick={() => setSelectedAIReview(review)}
                        data-testid={`card-ai-review-${review.id}`}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-sm">
                                분석 #{review.id.slice(-8)}
                              </CardTitle>
                              <CardDescription className="text-xs">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </CardDescription>
                            </div>
                            <Badge variant={scoreBadge.variant}>
                              {review.score || 0}점
                            </Badge>
                          </div>
                        </CardHeader>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Panel - Analysis Results */}
            <div className="lg:col-span-2 space-y-6">
              {selectedAIReview ? (
                <>
                  {/* Dynamic AI Feedback Visualization */}
                  <AIFeedbackVisualization 
                    analysisData={{
                      score: selectedAIReview.score || 0,
                      analysisResult: selectedAIReview.analysisResult,
                      createdAt: selectedAIReview.createdAt
                    }}
                    compareData={(aiReviews as any[]).slice(0, -1)} // Compare with previous reviews
                    showAnimations={true}
                  />

                  {/* Overall Score */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5" />
                        종합 점수
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <div className={`text-4xl font-bold ${getScoreColor(selectedAIReview.score || 0)}`}>
                            {selectedAIReview.score || 0}
                          </div>
                          <div className="text-sm text-muted-foreground">100점 만점</div>
                        </div>
                        <div className="text-right">
                          <Badge variant={getScoreBadge(selectedAIReview.score || 0).variant} className="text-lg px-3 py-1">
                            {getScoreBadge(selectedAIReview.score || 0).label}
                          </Badge>
                        </div>
                      </div>
                      <Progress value={selectedAIReview.score || 0} className="w-full" />
                    </CardContent>
                  </Card>

                  {/* Section Scores */}
                  {selectedAIReview.analysisResult?.sections && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <TrendingUp className="h-5 w-5" />
                          섹션별 점수
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {Object.entries(selectedAIReview.analysisResult.sections).map(([section, data]: [string, any]) => (
                          <div key={section} className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="font-medium capitalize">
                                {section === 'contact' && '연락처'}
                                {section === 'summary' && '자기소개'}
                                {section === 'experience' && '경력사항'}
                                {section === 'education' && '학력'}
                                {section === 'skills' && '기술/스킬'}
                              </span>
                              <span className={`font-bold ${getScoreColor(data.score)}`}>
                                {data.score}점
                              </span>
                            </div>
                            <Progress value={data.score} className="w-full h-2" />
                            <p className="text-sm text-muted-foreground">{data.feedback}</p>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}

                  {/* Strengths & Improvements */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Strengths */}
                    {selectedAIReview.analysisResult?.strengths && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-green-700">
                            <CheckCircle className="h-5 w-5" />
                            강점
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {selectedAIReview.analysisResult.strengths.map((strength: string, index: number) => (
                              <li key={index} className="flex items-start gap-2">
                                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <span className="text-sm">{strength}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}

                    {/* Improvements */}
                    {selectedAIReview.analysisResult?.improvements && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-orange-700">
                            <AlertCircle className="h-5 w-5" />
                            개선사항
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {selectedAIReview.analysisResult.improvements.map((improvement: string, index: number) => (
                              <li key={index} className="flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                                <span className="text-sm">{improvement}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Keywords Analysis */}
                  {selectedAIReview.analysisResult?.keywords && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Star className="h-5 w-5" />
                          키워드 분석
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="font-medium text-green-700 mb-2">포함된 키워드</h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedAIReview.analysisResult.keywords.present.map((keyword: string, index: number) => (
                              <Badge key={index} variant="secondary" className="text-green-700 bg-green-100">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Separator />
                        <div>
                          <h4 className="font-medium text-red-700 mb-2">누락된 키워드</h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedAIReview.analysisResult.keywords.missing.map((keyword: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-red-700 border-red-300">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Industry Match */}
                  {selectedAIReview.analysisResult?.industryMatch && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Target className="h-5 w-5" />
                          업계 적합도
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>대상 업계: <strong>{selectedAIReview.analysisResult.industryMatch.targetIndustry}</strong></span>
                          <span className={`font-bold ${getScoreColor(selectedAIReview.analysisResult.industryMatch.score)}`}>
                            {selectedAIReview.analysisResult.industryMatch.score}점
                          </span>
                        </div>
                        <Progress value={selectedAIReview.analysisResult.industryMatch.score} className="w-full" />
                        <div>
                          <h4 className="font-medium mb-2">업계 맞춤 추천사항</h4>
                          <ul className="space-y-1">
                            {selectedAIReview.analysisResult.industryMatch.recommendations.map((rec: string, index: number) => (
                              <li key={index} className="flex items-start gap-2">
                                <Lightbulb className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                <span className="text-sm">{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" data-testid="button-download-ai-report">
                      <Download className="h-4 w-4 mr-2" />
                      분석 보고서 다운로드
                    </Button>
                    <Button onClick={() => setIsAIReviewDialogOpen(true)} data-testid="button-new-ai-analysis-bottom">
                      <Bot className="h-4 w-4 mr-2" />
                      새 분석 시작
                    </Button>
                  </div>
                </>
              ) : (
                <Card className="h-full flex items-center justify-center">
                  <CardContent className="py-16 text-center">
                    <Bot className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">AI 이력서 분석</h3>
                    <p className="text-muted-foreground mb-4">
                      왼쪽에서 분석 결과를 선택하거나 새로운 분석을 시작하세요.
                    </p>
                    <Button onClick={() => setIsAIReviewDialogOpen(true)} data-testid="button-start-first-ai-analysis">
                      <Bot className="h-4 w-4 mr-2" />
                      첫 번째 분석 시작
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Review Request Dialog */}
      <Dialog open={isRequestDialogOpen} onOpenChange={setIsRequestDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>이력서 첨삭 신청</DialogTitle>
            <DialogDescription>
              이력서 첨삭을 신청합니다. 우선순위를 선택해주세요.
            </DialogDescription>
          </DialogHeader>
          <Form {...requestForm}>
            <form onSubmit={requestForm.handleSubmit((data) => createReviewRequestMutation.mutate(data))} className="space-y-4">
              <FormField
                control={requestForm.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>우선순위</FormLabel>
                    <FormControl>
                      <select {...field} className="w-full p-2 border rounded" data-testid="select-priority">
                        <option value="low">낮음</option>
                        <option value="normal">보통</option>
                        <option value="high">높음</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" disabled={createReviewRequestMutation.isPending} data-testid="button-submit-review-request">
                  {createReviewRequestMutation.isPending ? "신청중..." : "첨삭 신청"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}