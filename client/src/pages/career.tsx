import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth.tsx';
import { apiRequest } from '@/lib/queryClient';
import { 
  User, 
  Briefcase,
  Award,
  FileText,
  Download,
  Upload,
  Eye,
  Edit,
  Trash,
  Star,
  TrendingUp,
  Brain,
  Target,
  CheckCircle,
  AlertTriangle,
  Plus,
  Calendar,
  MapPin,
  GraduationCap
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface Resume {
  id: string;
  title: string;
  template: string;
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    address: string;
    profileImage?: string;
    summary: string;
  };
  education: {
    school: string;
    degree: string;
    major: string;
    graduationYear: string;
    gpa?: string;
  }[];
  experience: {
    company: string;
    position: string;
    startDate: string;
    endDate: string;
    description: string;
    achievements: string[];
  }[];
  skills: {
    category: string;
    items: string[];
    level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  }[];
  projects: {
    title: string;
    description: string;
    technologies: string[];
    url?: string;
    duration: string;
  }[];
  certifications: {
    name: string;
    issuer: string;
    issueDate: string;
    expiryDate?: string;
  }[];
  createdAt: string;
  updatedAt: string;
  aiScore: number;
  recommendations: string[];
}

interface CareerGoal {
  id: string;
  title: string;
  description: string;
  targetPosition: string;
  targetCompany?: string;
  deadline: string;
  priority: 'high' | 'medium' | 'low';
  status: 'not_started' | 'in_progress' | 'completed';
  milestones: {
    id: string;
    title: string;
    description: string;
    deadline: string;
    completed: boolean;
  }[];
  requiredSkills: string[];
  currentProgress: number;
}

export default function CareerPage() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [goals, setGoals] = useState<CareerGoal[]>([]);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);

  useEffect(() => {
    fetchResumes();
    fetchCareerGoals();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await apiRequest('/api/resumes', { method: 'GET' });
      const data = await res.json();
      setResumes(data.resumes || getDemoResumes());
    } catch (error) {
      console.error('Failed to fetch resumes:', error);
      setResumes(getDemoResumes());
    }
  };

  const fetchCareerGoals = async () => {
    try {
      const res = await apiRequest('/api/career-goals', { method: 'GET' });
      const data = await res.json();
      setGoals(data.goals || getDemoGoals());
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch career goals:', error);
      setGoals(getDemoGoals());
      setLoading(false);
    }
  };

  const runAIAnalysis = async (resumeId: string) => {
    try {
      setAiAnalyzing(true);
      const res = await apiRequest(`/api/resumes/${resumeId}/ai-analysis`, { method: 'POST' });
      const data = await res.json();
      
      // 분석 결과를 바탕으로 이력서 업데이트
      setResumes(resumes.map(resume => 
        resume.id === resumeId 
          ? { ...resume, aiScore: data.score, recommendations: data.recommendations }
          : resume
      ));
    } catch (error) {
      console.error('Failed to run AI analysis:', error);
    } finally {
      setAiAnalyzing(false);
    }
  };

  const getDemoResumes = (): Resume[] => {
    return [
      {
        id: '1',
        title: '소프트웨어 개발자용 이력서',
        template: 'modern',
        personalInfo: {
          name: user?.name || '김개발',
          email: 'kim.dev@example.com',
          phone: '010-1234-5678',
          address: '전주시 완산구',
          summary: '3년차 풀스택 개발자로 React, Node.js, Python을 활용한 웹 애플리케이션 개발 경험이 있습니다.'
        },
        education: [
          {
            school: '전주공업고등학교',
            degree: '고등학교 졸업',
            major: '컴퓨터과',
            graduationYear: '2021',
            gpa: '3.8'
          }
        ],
        experience: [
          {
            company: '테크스타트업',
            position: '주니어 개발자',
            startDate: '2021-03',
            endDate: '2024-08',
            description: '웹 애플리케이션 개발 및 유지보수 담당',
            achievements: [
              '사용자 증가율 30% 향상에 기여',
              '페이지 로딩 속도 50% 개선',
              '새로운 기능 10개 이상 개발'
            ]
          }
        ],
        skills: [
          {
            category: '프로그래밍 언어',
            items: ['JavaScript', 'Python', 'TypeScript'],
            level: 'intermediate'
          },
          {
            category: '프레임워크',
            items: ['React', 'Node.js', 'Express'],
            level: 'intermediate'
          }
        ],
        projects: [
          {
            title: '전주공고 동문 네트워크 플랫폼',
            description: '동문들을 위한 소셜 네트워킹 플랫폼 개발',
            technologies: ['React', 'Node.js', 'PostgreSQL'],
            duration: '3개월',
            url: 'https://github.com/kimdev/jeonju-network'
          }
        ],
        certifications: [
          {
            name: '정보처리기사',
            issuer: '한국산업인력공단',
            issueDate: '2022-08-19'
          }
        ],
        createdAt: '2024-09-01',
        updatedAt: '2024-09-15',
        aiScore: 85,
        recommendations: [
          '프로젝트 성과를 구체적인 수치로 표현하세요',
          '최신 기술 스택 경험을 추가하세요',
          '리더십 경험을 강조하세요'
        ]
      }
    ];
  };

  const getDemoGoals = (): CareerGoal[] => {
    return [
      {
        id: '1',
        title: '대기업 SW개발팀 입사',
        description: '삼성전자, LG전자 등 대기업의 소프트웨어 개발팀에 시니어 개발자로 입사하기',
        targetPosition: 'Senior Software Engineer',
        targetCompany: '삼성전자',
        deadline: '2025-06-30',
        priority: 'high',
        status: 'in_progress',
        currentProgress: 65,
        milestones: [
          {
            id: '1-1',
            title: '알고리즘 코딩테스트 준비',
            description: '백준, 프로그래머스 문제 200개 이상 해결',
            deadline: '2024-12-31',
            completed: false
          },
          {
            id: '1-2',
            title: '포트폴리오 프로젝트 완성',
            description: '대규모 웹 애플리케이션 개발 프로젝트 완성',
            deadline: '2025-03-31',
            completed: false
          }
        ],
        requiredSkills: ['Java', 'Spring Boot', '대용량 데이터 처리', '시스템 설계']
      },
      {
        id: '2',
        title: 'AI/ML 분야 전문성 확보',
        description: '인공지능 및 머신러닝 분야의 전문 지식과 실무 경험 쌓기',
        targetPosition: 'AI Engineer',
        deadline: '2025-12-31',
        priority: 'medium',
        status: 'not_started',
        currentProgress: 20,
        milestones: [
          {
            id: '2-1',
            title: 'Python 머신러닝 과정 수료',
            description: '전북대학교 AI 전문가 과정 수료',
            deadline: '2025-04-30',
            completed: false
          }
        ],
        requiredSkills: ['Python', 'TensorFlow', 'PyTorch', '통계학', '데이터 분석']
      }
    ];
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      not_started: 'bg-gray-100 text-gray-800',
      in_progress: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800'
    };
    
    const labels = {
      not_started: '시작 전',
      in_progress: '진행중',
      completed: '완료'
    };

    return (
      <Badge className={styles[status as keyof typeof styles]}>
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const styles = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800'
    };
    
    const labels = {
      high: '높음',
      medium: '보통',
      low: '낮음'
    };

    return (
      <Badge className={styles[priority as keyof typeof styles]}>
        {labels[priority as keyof typeof labels]}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="career-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">경력 관리</h1>
              <p className="text-gray-600 mt-2">
                이력서를 체계적으로 관리하고 AI 추천을 받아보세요
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <FileText className="w-4 h-4 mr-1" />
                {resumes.length}개 이력서
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="resumes" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="resumes">이력서 관리</TabsTrigger>
            <TabsTrigger value="goals">진로 목표</TabsTrigger>
            <TabsTrigger value="analysis">AI 분석</TabsTrigger>
          </TabsList>

          {/* 이력서 관리 탭 */}
          <TabsContent value="resumes" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">내 이력서</h2>
              <Button data-testid="button-create-resume">
                <Plus className="w-4 h-4 mr-2" />
                새 이력서 만들기
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resumes.map((resume) => (
                <Card key={resume.id} className="hover:shadow-lg transition-shadow cursor-pointer" data-testid={`resume-${resume.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{resume.title}</CardTitle>
                        <CardDescription>
                          업데이트: {new Date(resume.updatedAt).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium">{resume.aiScore}/100</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">주요 정보</h4>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex items-center">
                            <User className="w-4 h-4 mr-2" />
                            {resume.personalInfo.name}
                          </div>
                          <div className="flex items-center">
                            <Briefcase className="w-4 h-4 mr-2" />
                            경력 {resume.experience.length}개
                          </div>
                          <div className="flex items-center">
                            <Award className="w-4 h-4 mr-2" />
                            자격증 {resume.certifications.length}개
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">주요 스킬</h4>
                        <div className="flex flex-wrap gap-1">
                          {resume.skills.flatMap(s => s.items).slice(0, 4).map((skill, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-between space-x-2 pt-4">
                        <Button size="sm" variant="outline" className="flex-1">
                          <Eye className="w-4 h-4 mr-1" />
                          보기
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1">
                          <Edit className="w-4 h-4 mr-1" />
                          편집
                        </Button>
                        <Button 
                          size="sm" 
                          onClick={() => runAIAnalysis(resume.id)}
                          disabled={aiAnalyzing}
                          data-testid={`button-ai-analysis-${resume.id}`}
                        >
                          <Brain className="w-4 h-4 mr-1" />
                          AI 분석
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* 진로 목표 탭 */}
          <TabsContent value="goals" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">진로 목표</h2>
              <Button data-testid="button-create-goal">
                <Plus className="w-4 h-4 mr-2" />
                새 목표 설정
              </Button>
            </div>

            <div className="space-y-6">
              {goals.map((goal) => (
                <Card key={goal.id} className="hover:shadow-md transition-shadow" data-testid={`goal-${goal.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-xl font-semibold">{goal.title}</h3>
                          {getStatusBadge(goal.status)}
                          {getPriorityBadge(goal.priority)}
                        </div>
                        
                        <p className="text-gray-600 mb-4">{goal.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div className="flex items-center space-x-2">
                            <Target className="w-4 h-4 text-blue-500" />
                            <span className="text-sm">{goal.targetPosition}</span>
                          </div>
                          {goal.targetCompany && (
                            <div className="flex items-center space-x-2">
                              <Briefcase className="w-4 h-4 text-purple-500" />
                              <span className="text-sm">{goal.targetCompany}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-green-500" />
                            <span className="text-sm">{goal.deadline}</span>
                          </div>
                        </div>

                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">진행률</span>
                            <span className="text-sm text-gray-600">{goal.currentProgress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${goal.currentProgress}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="mb-4">
                          <h4 className="font-semibold mb-2">필요 기술</h4>
                          <div className="flex flex-wrap gap-2">
                            {goal.requiredSkills.map((skill, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-2">마일스톤</h4>
                          <div className="space-y-2">
                            {goal.milestones.map((milestone) => (
                              <div 
                                key={milestone.id}
                                className={`flex items-center space-x-3 p-2 rounded ${
                                  milestone.completed ? 'bg-green-50' : 'bg-gray-50'
                                }`}
                              >
                                {milestone.completed ? (
                                  <CheckCircle className="w-4 h-4 text-green-500" />
                                ) : (
                                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                                )}
                                <div className="flex-1">
                                  <p className="font-medium text-sm">{milestone.title}</p>
                                  <p className="text-xs text-gray-600">{milestone.description}</p>
                                  <p className="text-xs text-gray-500">마감: {milestone.deadline}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col space-y-2 ml-6">
                        <Button size="sm" data-testid={`button-edit-goal-${goal.id}`}>
                          <Edit className="w-4 h-4 mr-1" />
                          수정
                        </Button>
                        <Button size="sm" variant="outline">
                          <TrendingUp className="w-4 h-4 mr-1" />
                          진행상황
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* AI 분석 탭 */}
          <TabsContent value="analysis" className="space-y-6">
            <Card data-testid="ai-analysis-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="w-5 h-5 mr-2" />
                  AI 이력서 분석
                </CardTitle>
                <CardDescription>
                  인공지능이 분석한 이력서 개선 사항과 추천사항을 확인하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                {resumes.length > 0 ? (
                  <div className="space-y-6">
                    {resumes.map((resume) => (
                      <div key={resume.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold">{resume.title}</h3>
                          <div className="flex items-center space-x-2">
                            <Star className="w-5 h-5 text-yellow-400 fill-current" />
                            <span className="text-lg font-bold">{resume.aiScore}/100</span>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <h4 className="font-semibold mb-2">AI 추천사항</h4>
                            <ul className="space-y-2">
                              {resume.recommendations.map((rec, idx) => (
                                <li key={idx} className="flex items-start space-x-2">
                                  <TrendingUp className="w-4 h-4 text-blue-500 mt-0.5" />
                                  <span className="text-sm text-gray-700">{rec}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-blue-50 p-3 rounded">
                              <h5 className="font-semibold text-blue-800">강점</h5>
                              <p className="text-sm text-blue-700">다양한 프로젝트 경험</p>
                            </div>
                            <div className="bg-yellow-50 p-3 rounded">
                              <h5 className="font-semibold text-yellow-800">개선점</h5>
                              <p className="text-sm text-yellow-700">성과 수치화 부족</p>
                            </div>
                            <div className="bg-green-50 p-3 rounded">
                              <h5 className="font-semibold text-green-800">추천 직무</h5>
                              <p className="text-sm text-green-700">풀스택 개발자</p>
                            </div>
                          </div>

                          <Button 
                            onClick={() => runAIAnalysis(resume.id)}
                            disabled={aiAnalyzing}
                            data-testid={`button-reanalyze-${resume.id}`}
                          >
                            <Brain className="w-4 h-4 mr-2" />
                            {aiAnalyzing ? '분석 중...' : '다시 분석하기'}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">AI 분석을 위해 이력서를 작성하세요</h3>
                    <p className="text-gray-600">이력서를 작성하면 AI가 상세한 분석과 개선사항을 제공합니다.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}