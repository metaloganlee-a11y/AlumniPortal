import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { FileText, MessageSquare, Eye, Send, Clock, CheckCircle, AlertTriangle, User } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

// Form schemas
const commentFormSchema = z.object({
  content: z.string().min(1, "피드백 내용을 입력해주세요"),
  commentType: z.enum(["general", "improvement", "positive", "critical"]).default("general"),
  authorId: z.string().min(1, "작성자 ID가 필요합니다"),
});

type CommentFormData = z.infer<typeof commentFormSchema>;

export default function TeacherResumeReview() {
  const [selectedTab, setSelectedTab] = useState("pending");
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [isCommentDialogOpen, setIsCommentDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock teacher ID - in real app, this would come from auth context
  const currentTeacherId = "current-teacher-id";

  // Fetch review requests based on tab
  const { data: pendingRequests = [], isLoading: pendingLoading } = useQuery({
    queryKey: ['/api/resume-reviews', { status: 'pending' }],
    enabled: selectedTab === 'pending',
  });

  const { data: assignedRequests = [], isLoading: assignedLoading } = useQuery({
    queryKey: ['/api/resume-reviews', { teacherId: currentTeacherId }],
    enabled: selectedTab === 'assigned',
  });

  const { data: completedRequests = [], isLoading: completedLoading } = useQuery({
    queryKey: ['/api/resume-reviews', { teacherId: currentTeacherId, status: 'completed' }],
    enabled: selectedTab === 'completed',
  });

  // Fetch comments for selected request
  const { data: comments = [], isLoading: commentsLoading } = useQuery({
    queryKey: ['/api/resume-reviews', selectedRequest?.id, 'comments'],
    enabled: !!selectedRequest,
  });

  // Comment form
  const commentForm = useForm<CommentFormData>({
    resolver: zodResolver(commentFormSchema),
    defaultValues: {
      content: "",
      commentType: "general",
      authorId: currentTeacherId,
    },
  });

  // Mutations
  const assignRequestMutation = useMutation({
    mutationFn: (requestId: string) => apiRequest(`/api/resume-reviews/${requestId}/assign`, {
      method: 'POST',
      body: JSON.stringify({ teacherId: currentTeacherId }),
    }),
    onSuccess: () => {
      toast({ title: "성공", description: "첨삭 요청을 배정받았습니다." });
      queryClient.invalidateQueries({ queryKey: ['/api/resume-reviews'] });
    },
    onError: () => {
      toast({ title: "오류", description: "배정에 실패했습니다.", variant: "destructive" });
    },
  });

  const updateRequestMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      apiRequest(`/api/resume-reviews/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      toast({ title: "성공", description: "상태가 업데이트되었습니다." });
      queryClient.invalidateQueries({ queryKey: ['/api/resume-reviews'] });
    },
    onError: () => {
      toast({ title: "오류", description: "상태 업데이트에 실패했습니다.", variant: "destructive" });
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: ({ requestId, data }: { requestId: string; data: CommentFormData }) => 
      apiRequest(`/api/resume-reviews/${requestId}/comments`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      toast({ title: "성공", description: "피드백이 추가되었습니다." });
      setIsCommentDialogOpen(false);
      commentForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/resume-reviews', selectedRequest?.id, 'comments'] });
    },
    onError: () => {
      toast({ title: "오류", description: "피드백 추가에 실패했습니다.", variant: "destructive" });
    },
  });

  const handleAssignRequest = (requestId: string) => {
    assignRequestMutation.mutate(requestId);
  };

  const handleStartReview = (requestId: string) => {
    updateRequestMutation.mutate({
      id: requestId,
      data: { status: 'in_progress' }
    });
  };

  const handleCompleteReview = (requestId: string) => {
    updateRequestMutation.mutate({
      id: requestId,
      data: { status: 'completed', completedDate: new Date() }
    });
  };

  const handleAddComment = (data: CommentFormData) => {
    if (selectedRequest) {
      createCommentMutation.mutate({
        requestId: selectedRequest.id,
        data
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: "대기중", variant: "secondary" as const, icon: Clock },
      assigned: { label: "배정됨", variant: "default" as const, icon: User },
      in_progress: { label: "진행중", variant: "default" as const, icon: AlertTriangle },
      completed: { label: "완료", variant: "default" as const, icon: CheckCircle },
      cancelled: { label: "취소됨", variant: "destructive" as const, icon: AlertTriangle },
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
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

  const getCommentTypeIcon = (type: string) => {
    const typeConfig = {
      general: { icon: MessageSquare, color: "text-blue-600" },
      improvement: { icon: AlertTriangle, color: "text-orange-600" },
      positive: { icon: CheckCircle, color: "text-green-600" },
      critical: { icon: AlertTriangle, color: "text-red-600" },
    };
    const config = typeConfig[type as keyof typeof typeConfig] || typeConfig.general;
    const Icon = config.icon;
    return <Icon className={`h-4 w-4 ${config.color}`} />;
  };

  const getCurrentData = () => {
    switch (selectedTab) {
      case 'pending':
        return { data: pendingRequests, loading: pendingLoading };
      case 'assigned':
        return { data: assignedRequests.filter((r: any) => r.status !== 'completed'), loading: assignedLoading };
      case 'completed':
        return { data: completedRequests, loading: completedLoading };
      default:
        return { data: [], loading: false };
    }
  };

  const { data: currentRequests, loading: currentLoading } = getCurrentData();

  return (
    <div className="container mx-auto py-6 space-y-6" data-testid="teacher-resume-review-page">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">이력서 첨삭 관리</h1>
          <p className="text-muted-foreground">학생들의 이력서 첨삭 요청을 관리하고 피드백을 제공하세요</p>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending" data-testid="tab-pending">
            대기중 요청 ({pendingRequests.length})
          </TabsTrigger>
          <TabsTrigger value="assigned" data-testid="tab-assigned">
            내 담당 ({assignedRequests.filter((r: any) => r.status !== 'completed').length})
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">
            완료된 첨삭 ({completedRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedTab} className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Panel - Request List */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">
                {selectedTab === 'pending' && '대기중인 요청'}
                {selectedTab === 'assigned' && '내가 담당하는 요청'}
                {selectedTab === 'completed' && '완료된 요청'}
              </h2>

              {currentLoading ? (
                <div className="flex justify-center py-8">
                  <div className="text-muted-foreground">로딩 중...</div>
                </div>
              ) : currentRequests.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      {selectedTab === 'pending' && '대기중인 요청이 없습니다.'}
                      {selectedTab === 'assigned' && '담당하고 있는 요청이 없습니다.'}
                      {selectedTab === 'completed' && '완료된 요청이 없습니다.'}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {currentRequests.map((request: any) => (
                    <Card 
                      key={request.id} 
                      className={`cursor-pointer transition-colors ${selectedRequest?.id === request.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
                      onClick={() => setSelectedRequest(request)}
                      data-testid={`card-request-${request.id}`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">요청 #{request.id.slice(-8)}</CardTitle>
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
                      <CardContent className="pt-0">
                        <div className="flex justify-between items-center">
                          <div className="text-sm text-muted-foreground">
                            학생 ID: {request.studentId}
                          </div>
                          {selectedTab === 'pending' && (
                            <Button 
                              size="sm" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAssignRequest(request.id);
                              }}
                              disabled={assignRequestMutation.isPending}
                              data-testid={`button-assign-${request.id}`}
                            >
                              배정받기
                            </Button>
                          )}
                          {selectedTab === 'assigned' && request.status === 'assigned' && (
                            <Button 
                              size="sm" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStartReview(request.id);
                              }}
                              disabled={updateRequestMutation.isPending}
                              data-testid={`button-start-review-${request.id}`}
                            >
                              첨삭 시작
                            </Button>
                          )}
                          {selectedTab === 'assigned' && request.status === 'in_progress' && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button 
                                  size="sm" 
                                  variant="default"
                                  onClick={(e) => e.stopPropagation()}
                                  data-testid={`button-complete-review-${request.id}`}
                                >
                                  첨삭 완료
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>첨삭 완료</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    정말로 이 이력서 첨삭을 완료하시겠습니까? 완료 후에는 상태를 변경할 수 없습니다.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>취소</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleCompleteReview(request.id)}>
                                    완료
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Right Panel - Request Details */}
            <div className="space-y-4">
              {selectedRequest ? (
                <>
                  <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold">요청 상세 정보</h2>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" data-testid="button-view-resume">
                        <Eye className="h-4 w-4 mr-2" />
                        이력서 보기
                      </Button>
                      {(selectedRequest.status === 'assigned' || selectedRequest.status === 'in_progress') && (
                        <Dialog open={isCommentDialogOpen} onOpenChange={setIsCommentDialogOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm" data-testid="button-add-feedback">
                              <MessageSquare className="h-4 w-4 mr-2" />
                              피드백 추가
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>피드백 추가</DialogTitle>
                              <DialogDescription>
                                이력서에 대한 피드백을 작성해주세요.
                              </DialogDescription>
                            </DialogHeader>
                            <Form {...commentForm}>
                              <form onSubmit={commentForm.handleSubmit(handleAddComment)} className="space-y-4">
                                <FormField
                                  control={commentForm.control}
                                  name="commentType"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>피드백 유형</FormLabel>
                                      <FormControl>
                                        <select {...field} className="w-full p-2 border rounded" data-testid="select-comment-type">
                                          <option value="general">일반</option>
                                          <option value="improvement">개선사항</option>
                                          <option value="positive">긍정적</option>
                                          <option value="critical">중요</option>
                                        </select>
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={commentForm.control}
                                  name="content"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>피드백 내용</FormLabel>
                                      <FormControl>
                                        <Textarea 
                                          placeholder="구체적이고 건설적인 피드백을 작성해주세요..." 
                                          className="min-h-[120px]" 
                                          {...field} 
                                          data-testid="textarea-feedback-content"
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <DialogFooter>
                                  <Button type="submit" disabled={createCommentMutation.isPending} data-testid="button-submit-feedback">
                                    <Send className="h-4 w-4 mr-2" />
                                    {createCommentMutation.isPending ? "추가중..." : "피드백 추가"}
                                  </Button>
                                </DialogFooter>
                              </form>
                            </Form>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>요청 정보</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm font-medium text-muted-foreground">상태</div>
                          <div className="mt-1">{getStatusBadge(selectedRequest.status)}</div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-muted-foreground">우선순위</div>
                          <div className="mt-1">{getPriorityBadge(selectedRequest.priority)}</div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-muted-foreground">신청일</div>
                          <div className="mt-1">{new Date(selectedRequest.createdAt).toLocaleDateString()}</div>
                        </div>
                        {selectedRequest.completedDate && (
                          <div>
                            <div className="text-sm font-medium text-muted-foreground">완료일</div>
                            <div className="mt-1">{new Date(selectedRequest.completedDate).toLocaleDateString()}</div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>피드백 내역</CardTitle>
                      <CardDescription>
                        이 요청에 대한 모든 피드백을 확인할 수 있습니다.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {commentsLoading ? (
                        <div className="flex justify-center py-4">
                          <div className="text-muted-foreground">로딩 중...</div>
                        </div>
                      ) : comments.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>아직 피드백이 없습니다.</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {comments.map((comment: any) => (
                            <div key={comment.id} className="border rounded-lg p-4 space-y-2" data-testid={`comment-${comment.id}`}>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  {getCommentTypeIcon(comment.commentType)}
                                  <span className="text-sm font-medium">
                                    {comment.commentType === 'general' && '일반'}
                                    {comment.commentType === 'improvement' && '개선사항'}
                                    {comment.commentType === 'positive' && '긍정적'}
                                    {comment.commentType === 'critical' && '중요'}
                                  </span>
                                </div>
                                <span className="text-sm text-muted-foreground">
                                  {new Date(comment.createdAt).toLocaleString()}
                                </span>
                              </div>
                              <p className="text-sm">{comment.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card className="h-full flex items-center justify-center">
                  <CardContent className="py-8 text-center">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">요청을 선택하면 상세 정보가 표시됩니다.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}