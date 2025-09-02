import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Bot, FileText, Upload, Download, Star, TrendingUp, AlertCircle, CheckCircle, Lightbulb, Target } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Form schema
const aiReviewFormSchema = z.object({
  resumeId: z.string().min(1, "이력서를 선택해주세요"),
  userId: z.string().min(1, "사용자 ID가 필요합니다"),
});

type AIReviewFormData = z.infer<typeof aiReviewFormSchema>;

// Mock AI analysis result structure
interface AIAnalysisResult {
  overallScore: number;
  sections: {
    [key: string]: {
      score: number;
      feedback: string;
      suggestions: string[];
    };
  };
  strengths: string[];
  improvements: string[];
  keywords: {
    missing: string[];
    present: string[];
  };
  industryMatch: {
    score: number;
    targetIndustry: string;
    recommendations: string[];
  };
}

export default function AIResumeReview() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [isNewReviewDialogOpen, setIsNewReviewDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock user ID - in real app, this would come from auth context
  const currentUserId = "current-user-id";

  // Fetch user's resumes for selection
  const { data: resumes = [], isLoading: resumesLoading } = useQuery({
    queryKey: ['/api/resumes', { userId: currentUserId }],
  });

  // Fetch user's AI reviews
  const { data: aiReviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ['/api/resume-ai-reviews', { userId: currentUserId }],
  });

  // Form for new AI review
  const reviewForm = useForm<AIReviewFormData>({
    resolver: zodResolver(aiReviewFormSchema),
    defaultValues: {
      resumeId: "",
      userId: currentUserId,
    },
  });

  // Mock AI analysis function
  const generateMockAnalysis = (resumeId: string): AIAnalysisResult => {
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
      // Mock AI analysis process
      setIsAnalyzing(true);
      
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const analysisResult = generateMockAnalysis(data.resumeId);
      
      const reviewData = {
        resumeId: data.resumeId,
        userId: data.userId,
        analysisResult,
        score: analysisResult.overallScore,
        recommendations: analysisResult.improvements.join('; ')
      };

      return apiRequest('/api/resume-ai-reviews', {
        method: 'POST',
        body: JSON.stringify(reviewData),
      });
    },
    onSuccess: (result) => {
      setIsAnalyzing(false);
      toast({ title: "성공", description: "AI 분석이 완료되었습니다." });
      setIsNewReviewDialogOpen(false);
      reviewForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/resume-ai-reviews'] });
      setSelectedReview(result);
    },
    onError: () => {
      setIsAnalyzing(false);
      toast({ title: "오류", description: "AI 분석에 실패했습니다.", variant: "destructive" });
    },
  });

  const handleStartAnalysis = (data: AIReviewFormData) => {
    createAIReviewMutation.mutate(data);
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

  return (
    <div className="container mx-auto py-6 space-y-6" data-testid="ai-resume-review-page">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Bot className="h-8 w-8 text-blue-600" />
            AI 이력서 분석
          </h1>
          <p className="text-muted-foreground">
            인공지능을 활용한 스마트 이력서 분석 및 개선 서비스
          </p>
        </div>
        <Dialog open={isNewReviewDialogOpen} onOpenChange={setIsNewReviewDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-analysis">
              <Bot className="h-4 w-4 mr-2" />
              새 분석 시작
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>AI 이력서 분석</DialogTitle>
              <DialogDescription>
                분석할 이력서를 선택해주세요. AI가 종합적인 피드백을 제공합니다.
              </DialogDescription>
            </DialogHeader>
            <Form {...reviewForm}>
              <form onSubmit={reviewForm.handleSubmit(handleStartAnalysis)} className="space-y-4">
                <FormField
                  control={reviewForm.control}
                  name="resumeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>이력서 선택</FormLabel>
                      <FormControl>
                        <select {...field} className="w-full p-2 border rounded" data-testid="select-resume">
                          <option value="">이력서를 선택해주세요</option>
                          {resumes.map((resume: any) => (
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
                    data-testid="button-start-analysis"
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
          <h2 className="text-xl font-semibold">분석 이력</h2>
          
          {reviewsLoading ? (
            <div className="flex justify-center py-8">
              <div className="text-muted-foreground">로딩 중...</div>
            </div>
          ) : aiReviews.length === 0 ? (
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
              {aiReviews.map((review: any) => {
                const scoreBadge = getScoreBadge(review.score || 0);
                return (
                  <Card 
                    key={review.id}
                    className={`cursor-pointer transition-colors ${selectedReview?.id === review.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
                    onClick={() => setSelectedReview(review)}
                    data-testid={`card-review-${review.id}`}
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
          {selectedReview ? (
            <>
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
                      <div className={`text-4xl font-bold ${getScoreColor(selectedReview.score || 0)}`}>
                        {selectedReview.score || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">100점 만점</div>
                    </div>
                    <div className="text-right">
                      <Badge variant={getScoreBadge(selectedReview.score || 0).variant} className="text-lg px-3 py-1">
                        {getScoreBadge(selectedReview.score || 0).label}
                      </Badge>
                    </div>
                  </div>
                  <Progress value={selectedReview.score || 0} className="w-full" />
                </CardContent>
              </Card>

              {/* Section Scores */}
              {selectedReview.analysisResult?.sections && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      섹션별 점수
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(selectedReview.analysisResult.sections).map(([section, data]: [string, any]) => (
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
                {selectedReview.analysisResult?.strengths && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-green-700">
                        <CheckCircle className="h-5 w-5" />
                        강점
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {selectedReview.analysisResult.strengths.map((strength: string, index: number) => (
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
                {selectedReview.analysisResult?.improvements && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-orange-700">
                        <AlertCircle className="h-5 w-5" />
                        개선사항
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {selectedReview.analysisResult.improvements.map((improvement: string, index: number) => (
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
              {selectedReview.analysisResult?.keywords && (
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
                        {selectedReview.analysisResult.keywords.present.map((keyword: string, index: number) => (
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
                        {selectedReview.analysisResult.keywords.missing.map((keyword: string, index: number) => (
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
              {selectedReview.analysisResult?.industryMatch && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      업계 적합도
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>대상 업계: <strong>{selectedReview.analysisResult.industryMatch.targetIndustry}</strong></span>
                      <span className={`font-bold ${getScoreColor(selectedReview.analysisResult.industryMatch.score)}`}>
                        {selectedReview.analysisResult.industryMatch.score}점
                      </span>
                    </div>
                    <Progress value={selectedReview.analysisResult.industryMatch.score} className="w-full" />
                    <div>
                      <h4 className="font-medium mb-2">업계 맞춤 추천사항</h4>
                      <ul className="space-y-1">
                        {selectedReview.analysisResult.industryMatch.recommendations.map((rec: string, index: number) => (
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
                <Button variant="outline" data-testid="button-download-report">
                  <Download className="h-4 w-4 mr-2" />
                  분석 보고서 다운로드
                </Button>
                <Button data-testid="button-new-analysis-bottom">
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
                <Button onClick={() => setIsNewReviewDialogOpen(true)} data-testid="button-start-first-analysis">
                  <Bot className="h-4 w-4 mr-2" />
                  첫 번째 분석 시작
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}