import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Brain, Briefcase, GraduationCap, Target, TrendingUp, Star, ThumbsUp, ThumbsDown, RefreshCw, ChevronRight, MapPin, Clock, Building } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Form schema
const recommendationRequestSchema = z.object({
  type: z.enum(["job", "education", "career_path"]),
  resumeId: z.string().optional(),
});

type RecommendationRequestData = z.infer<typeof recommendationRequestSchema>;

// Recommendation interfaces
interface JobRecommendation {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  experience: string;
  skills: string[];
  matchScore: number;
  description: string;
  applicationDeadline?: string;
}

interface EducationRecommendation {
  id: string;
  title: string;
  institution: string;
  duration: string;
  level: string;
  skills: string[];
  matchScore: number;
  description: string;
  cost?: string;
}

interface CareerPathRecommendation {
  id: string;
  title: string;
  field: string;
  growthPotential: number;
  averageSalary: string;
  requiredSkills: string[];
  timeline: string;
  matchScore: number;
  description: string;
}

interface AIRecommendationResult {
  id: string;
  type: "job" | "education" | "career_path";
  recommendations: JobRecommendation[] | EducationRecommendation[] | CareerPathRecommendation[];
  reasoning: string;
  confidence: number;
  createdAt: string;
  userFeedback?: "helpful" | "not_helpful" | "irrelevant";
}

export default function AIRecommendations() {
  const [selectedType, setSelectedType] = useState<"job" | "education" | "career_path">("job");
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedRecommendation, setSelectedRecommendation] = useState<AIRecommendationResult | null>(null);
  const [isNewRequestDialogOpen, setIsNewRequestDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const form = useForm<RecommendationRequestData>({
    resolver: zodResolver(recommendationRequestSchema),
    defaultValues: {
      type: "job",
    },
  });

  // Fetch user's resumes for context
  const { data: resumes = [], isLoading: resumesLoading } = useQuery({
    queryKey: ['/api/resumes', { userId: user?.id }],
    enabled: !!user?.id,
  });

  // Fetch user's AI recommendations
  const { data: recommendations = [], isLoading: recommendationsLoading } = useQuery({
    queryKey: ['/api/ai-recommendations', { userId: user?.id }],
    enabled: !!user?.id,
  });

  // Generate new recommendations
  const generateRecommendations = useMutation({
    mutationFn: async (data: RecommendationRequestData) => {
      return await apiRequest('/api/ai-recommendations', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          userId: user?.id,
        }),
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai-recommendations'] });
      setSelectedRecommendation(data);
      setIsNewRequestDialogOpen(false);
      toast({
        title: "AI 추천 완료",
        description: "새로운 맞춤형 추천을 생성했습니다.",
      });
    },
    onError: (error) => {
      toast({
        title: "추천 생성 실패",
        description: "AI 추천을 생성하는 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  // Provide feedback on recommendation
  const provideFeedback = useMutation({
    mutationFn: async ({ recommendationId, feedback }: { recommendationId: string; feedback: string }) => {
      return await apiRequest(`/api/ai-recommendations/${recommendationId}/feedback`, {
        method: 'POST',
        body: JSON.stringify({ feedback }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai-recommendations'] });
      toast({
        title: "피드백 전송 완료",
        description: "AI 추천 시스템 개선에 도움이 됩니다.",
      });
    },
  });

  const handleGenerateRecommendations = async (data: RecommendationRequestData) => {
    setIsGenerating(true);
    try {
      await generateRecommendations.mutateAsync(data);
    } finally {
      setIsGenerating(false);
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'job': return '채용 정보';
      case 'education': return '교육 과정';
      case 'career_path': return '진로 경로';
      default: return type;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'job': return <Briefcase className="w-5 h-5" />;
      case 'education': return <GraduationCap className="w-5 h-5" />;
      case 'career_path': return <Target className="w-5 h-5" />;
      default: return <Brain className="w-5 h-5" />;
    }
  };

  const renderJobRecommendations = (jobs: JobRecommendation[]) => (
    <div className="space-y-4">
      {jobs.map((job) => (
        <Card key={job.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{job.title}</h3>
                <p className="text-blue-600 font-medium flex items-center">
                  <Building className="w-4 h-4 mr-1" />
                  {job.company}
                </p>
              </div>
              <div className="text-right">
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  매칭도 {job.matchScore}%
                </Badge>
                {job.salary && (
                  <p className="text-sm text-gray-600 mt-1">{job.salary}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center text-sm text-gray-600 mb-3 space-x-4">
              <span className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {job.location}
              </span>
              <span>{job.experience}</span>
              {job.applicationDeadline && (
                <span className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {new Date(job.applicationDeadline).toLocaleDateString('ko-KR')}
                </span>
              )}
            </div>

            <p className="text-gray-700 mb-4">{job.description}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {job.skills.map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>

            <div className="flex justify-between items-center">
              <Progress value={job.matchScore} className="w-32 h-2" />
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                지원하기 <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderEducationRecommendations = (courses: EducationRecommendation[]) => (
    <div className="space-y-4">
      {courses.map((course) => (
        <Card key={course.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{course.title}</h3>
                <p className="text-purple-600 font-medium">{course.institution}</p>
              </div>
              <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                매칭도 {course.matchScore}%
              </Badge>
            </div>

            <div className="flex items-center text-sm text-gray-600 mb-3 space-x-4">
              <span>{course.duration}</span>
              <span>{course.level}</span>
              {course.cost && <span>{course.cost}</span>}
            </div>

            <p className="text-gray-700 mb-4">{course.description}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {course.skills.map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>

            <div className="flex justify-between items-center">
              <Progress value={course.matchScore} className="w-32 h-2" />
              <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                자세히 보기 <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderCareerPathRecommendations = (paths: CareerPathRecommendation[]) => (
    <div className="space-y-4">
      {paths.map((path) => (
        <Card key={path.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{path.title}</h3>
                <p className="text-orange-600 font-medium">{path.field}</p>
              </div>
              <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                매칭도 {path.matchScore}%
              </Badge>
            </div>

            <div className="flex items-center text-sm text-gray-600 mb-3 space-x-4">
              <span>성장 가능성: {path.growthPotential}%</span>
              <span>평균 연봉: {path.averageSalary}</span>
              <span>소요 기간: {path.timeline}</span>
            </div>

            <p className="text-gray-700 mb-4">{path.description}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {path.requiredSkills.map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>

            <div className="flex justify-between items-center">
              <Progress value={path.matchScore} className="w-32 h-2" />
              <Button size="sm" className="bg-orange-600 hover:bg-orange-700">
                로드맵 보기 <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="max-w-7xl mx-auto py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Brain className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4" data-testid="text-title">
            맞춤형 채용 AI 추천
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto" data-testid="text-description">
            AI가 분석한 당신의 프로필을 바탕으로 최적의 채용 정보, 교육 과정, 진로 경로를 추천해드립니다.
          </p>
        </div>

        {/* Action Bar */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <Select value={selectedType} onValueChange={(value: any) => setSelectedType(value)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="job">채용 정보</SelectItem>
                <SelectItem value="education">교육 과정</SelectItem>
                <SelectItem value="career_path">진로 경로</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Dialog open={isNewRequestDialogOpen} onOpenChange={setIsNewRequestDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700" data-testid="button-new-recommendation">
                <RefreshCw className="w-4 h-4 mr-2" />
                새 추천 받기
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>새로운 AI 추천 요청</DialogTitle>
                <DialogDescription>
                  어떤 유형의 추천을 받고 싶으신가요?
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleGenerateRecommendations)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>추천 유형</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="추천 유형을 선택하세요" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="job">채용 정보</SelectItem>
                            <SelectItem value="education">교육 과정</SelectItem>
                            <SelectItem value="career_path">진로 경로</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="resumeId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>기준 이력서 (선택사항)</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="이력서를 선택하세요" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {resumes.map((resume: any) => (
                              <SelectItem key={resume.id} value={resume.id}>
                                {resume.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="submit" disabled={isGenerating}>
                      {isGenerating ? '분석 중...' : 'AI 추천 받기'}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Current Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recommendations List */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                {getTypeIcon(selectedType)}
                <span className="ml-2">{getTypeLabel(selectedType)} 추천</span>
              </h2>
            </div>

            {recommendationsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : recommendations.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    아직 AI 추천이 없습니다
                  </h3>
                  <p className="text-gray-600 mb-4">
                    프로필 기반 맞춤형 추천을 받아보세요.
                  </p>
                  <Button onClick={() => setIsNewRequestDialogOpen(true)}>
                    첫 번째 추천 받기
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                {recommendations
                  .filter((rec: AIRecommendationResult) => rec.type === selectedType)
                  .map((recommendation: AIRecommendationResult) => (
                    <div key={recommendation.id} className="mb-8">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">
                            신뢰도 {Math.round(recommendation.confidence * 100)}%
                          </Badge>
                          <span className="text-sm text-gray-500">
                            {new Date(recommendation.createdAt).toLocaleDateString('ko-KR')}
                          </span>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => provideFeedback.mutate({ 
                              recommendationId: recommendation.id, 
                              feedback: 'helpful' 
                            })}
                            disabled={recommendation.userFeedback === 'helpful'}
                          >
                            <ThumbsUp className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => provideFeedback.mutate({ 
                              recommendationId: recommendation.id, 
                              feedback: 'not_helpful' 
                            })}
                            disabled={recommendation.userFeedback === 'not_helpful'}
                          >
                            <ThumbsDown className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      {selectedType === 'job' && renderJobRecommendations(recommendation.recommendations as JobRecommendation[])}
                      {selectedType === 'education' && renderEducationRecommendations(recommendation.recommendations as EducationRecommendation[])}
                      {selectedType === 'career_path' && renderCareerPathRecommendations(recommendation.recommendations as CareerPathRecommendation[])}
                    </div>
                  ))}
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  AI 분석 요약
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-gray-600">프로필 완성도</span>
                      <span className="text-sm font-medium">85%</span>
                    </div>
                    <Progress value={85} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-gray-600">추천 정확도</span>
                      <span className="text-sm font-medium">92%</span>
                    </div>
                    <Progress value={92} className="h-2" />
                  </div>
                  <Separator />
                  <div className="text-sm">
                    <p className="font-medium text-gray-900 mb-2">핵심 강점</p>
                    <ul className="space-y-1 text-gray-600">
                      <li>• 기술 전문성</li>
                      <li>• 커뮤니케이션 능력</li>
                      <li>• 학습 의지</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>추천 통계</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">총 추천 수</span>
                    <span className="font-medium">{recommendations.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">유용한 추천</span>
                    <span className="font-medium">
                      {recommendations.filter((r: any) => r.userFeedback === 'helpful').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">평균 매칭도</span>
                    <span className="font-medium">87%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}