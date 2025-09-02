import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Upload, Eye, Edit, Trash2, Plus, Clock, CheckCircle, User } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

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

type ResumeFormData = z.infer<typeof resumeFormSchema>;
type ReviewRequestFormData = z.infer<typeof reviewRequestFormSchema>;

export default function ResumeManagement() {
  const [selectedTab, setSelectedTab] = useState("my-resumes");
  const [isResumeDialogOpen, setIsResumeDialogOpen] = useState(false);
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [editingResume, setEditingResume] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock user ID - in real app, this would come from auth context
  const currentUserId = "current-user-id";

  // Fetch user's resumes
  const { data: resumes = [], isLoading: resumesLoading } = useQuery({
    queryKey: ['/api/resumes', { userId: currentUserId }],
  });

  // Fetch user's review requests
  const { data: reviewRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ['/api/resume-reviews', { studentId: currentUserId }],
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

  return (
    <div className="container mx-auto py-6 space-y-6" data-testid="resume-management-page">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">이력서 관리</h1>
          <p className="text-muted-foreground">이력서를 등록하고 첨삭 서비스를 신청하세요</p>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="my-resumes" data-testid="tab-my-resumes">내 이력서</TabsTrigger>
          <TabsTrigger value="review-requests" data-testid="tab-review-requests">첨삭 신청 현황</TabsTrigger>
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
                          <FormLabel>파일 URL</FormLabel>
                          <FormControl>
                            <Input placeholder="이력서 파일 URL을 입력해주세요" {...field} data-testid="input-resume-file-url" />
                          </FormControl>
                          <FormMessage />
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
          ) : resumes.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">등록된 이력서가 없습니다.</p>
                <p className="text-sm text-muted-foreground mt-2">첫 번째 이력서를 등록해보세요.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {resumes.map((resume: any) => (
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
          ) : reviewRequests.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">첨삭 신청 내역이 없습니다.</p>
                <p className="text-sm text-muted-foreground mt-2">이력서를 등록한 후 첨삭을 신청해보세요.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {reviewRequests.map((request: any) => (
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