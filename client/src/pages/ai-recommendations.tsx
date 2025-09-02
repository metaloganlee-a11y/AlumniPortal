import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth.tsx';
import { apiRequest } from '@/lib/queryClient';
import { 
  Brain, 
  Target,
  TrendingUp,
  Star,
  Briefcase,
  GraduationCap,
  Users,
  Award,
  Calendar,
  ExternalLink,
  RefreshCw,
  Settings,
  Lightbulb,
  Zap,
  CheckCircle,
  AlertTriangle,
  BookOpen,
  MapPin,
  Clock
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface AIRecommendation {
  id: string;
  type: 'job' | 'education' | 'skill' | 'certification' | 'networking' | 'career_path';
  title: string;
  description: string;
  reasoning: string;
  confidence: number;
  priority: 'high' | 'medium' | 'low';
  category: string;
  actionItems: string[];
  estimatedTimeToComplete?: string;
  potentialImpact: string;
  resources: {
    type: string;
    title: string;
    url?: string;
    description: string;
  }[];
  matchScore: number;
  tags: string[];
  deadline?: string;
  createdAt: string;
  isBookmarked?: boolean;
  status?: 'new' | 'in_progress' | 'completed' | 'dismissed';
}

interface UserProfile {
  skills: string[];
  interests: string[];
  experience: string[];
  goals: string[];
  currentRole?: string;
  educationLevel: string;
  preferredIndustries: string[];
  careerStage: 'student' | 'entry' | 'mid' | 'senior';
  availableTime: string;
  budget?: string;
}

interface AIInsight {
  type: 'skill_gap' | 'market_trend' | 'opportunity' | 'warning';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  actionable: boolean;
  relatedRecommendations: string[];
}

export default function AIRecommendationsPage() {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    fetchRecommendations();
    fetchUserProfile();
    fetchAIInsights();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/api/ai-recommendations', { method: 'GET' });
      const data = await res.json();
      setRecommendations(data.recommendations || getDemoRecommendations());
    } catch (error) {
      console.error('Failed to fetch AI recommendations:', error);
      setRecommendations(getDemoRecommendations());
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const res = await apiRequest('/api/user-profile', { method: 'GET' });
      const data = await res.json();
      setUserProfile(data.profile || getDemoUserProfile());
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      setUserProfile(getDemoUserProfile());
    }
  };

  const fetchAIInsights = async () => {
    try {
      const res = await apiRequest('/api/ai-insights', { method: 'GET' });
      const data = await res.json();
      setInsights(data.insights || getDemoInsights());
    } catch (error) {
      console.error('Failed to fetch AI insights:', error);
      setInsights(getDemoInsights());
    }
  };

  const refreshRecommendations = async () => {
    try {
      setRefreshing(true);
      await apiRequest('/api/ai-recommendations/refresh', { method: 'POST' });
      await fetchRecommendations();
    } catch (error) {
      console.error('Failed to refresh recommendations:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const updateRecommendationStatus = async (id: string, status: string) => {
    try {
      await apiRequest(`/api/ai-recommendations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setRecommendations(recommendations.map(rec => 
        rec.id === id ? { ...rec, status: status as any } : rec
      ));
    } catch (error) {
      console.error('Failed to update recommendation status:', error);
    }
  };

  const getDemoRecommendations = (): AIRecommendation[] => {
    return [
      {
        id: '1',
        type: 'job',
        title: '삼성전자 소프트웨어 개발 인턴십 지원 추천',
        description: '귀하의 프로그래밍 스킬과 전공 배경을 바탕으로 삼성전자의 소프트웨어 개발 인턴십이 매우 적합합니다.',
        reasoning: '전주공고 컴퓨터과 출신으로 JavaScript와 Python 경험이 풍부하며, 삼성전자에서 요구하는 기술 스택과 90% 일치합니다.',
        confidence: 92,
        priority: 'high',
        category: '인턴십',
        actionItems: [
          '포트폴리오에 React 프로젝트 2개 추가',
          '알고리즘 문제 50개 이상 해결',
          '삼성 SW 역량테스트 준비',
          '지원서 작성 및 제출'
        ],
        estimatedTimeToComplete: '2주',
        potentialImpact: '대기업 경험 + 연봉 30% 상승 가능',
        resources: [
          {
            type: '지원페이지',
            title: '삼성전자 채용 사이트',
            url: 'https://samsung.com/careers',
            description: '인턴십 지원 및 상세 정보'
          },
          {
            type: '학습자료',
            title: 'SW 역량테스트 준비',
            description: '삼성 코딩테스트 기출문제 모음'
          }
        ],
        matchScore: 92,
        tags: ['대기업', '인턴십', 'React', 'JavaScript', '삼성전자'],
        deadline: '2024-10-31',
        createdAt: '2024-09-20',
        status: 'new'
      },
      {
        id: '2',
        type: 'skill',
        title: 'Python 데이터 분석 스킬 향상 추천',
        description: '현재 시장에서 높은 수요를 보이는 데이터 분석 분야로의 확장을 추천합니다.',
        reasoning: '기존 Python 기초가 있고 논리적 사고력이 우수하여 데이터 분석 분야 적성이 높습니다. 해당 분야 평균 연봉이 20% 상승했습니다.',
        confidence: 85,
        priority: 'high',
        category: '기술 향상',
        actionItems: [
          'Pandas, NumPy 라이브러리 학습',
          '데이터 시각화 (Matplotlib, Seaborn)',
          '실제 데이터셋으로 프로젝트 진행',
          'Kaggle 경진대회 참여'
        ],
        estimatedTimeToComplete: '3개월',
        potentialImpact: '데이터 분야 취업 기회 + 연봉 20% 상승',
        resources: [
          {
            type: '온라인 강의',
            title: 'Python 데이터 분석 실무',
            description: '실무에 바로 적용 가능한 데이터 분석 강의'
          },
          {
            type: '실습 플랫폼',
            title: 'Kaggle Learn',
            url: 'https://kaggle.com/learn',
            description: '무료 데이터 사이언스 학습 과정'
          }
        ],
        matchScore: 85,
        tags: ['Python', '데이터분석', 'Pandas', '머신러닝', '시장수요'],
        createdAt: '2024-09-19',
        status: 'new'
      },
      {
        id: '3',
        type: 'certification',
        title: '정보처리기사 자격증 취득 추천',
        description: '공공기관 및 대기업 지원 시 우대받을 수 있는 필수 자격증입니다.',
        reasoning: '현재 보유 기술과 지식 수준으로 봤을 때 정보처리기사 합격 가능성이 높으며, 취업에 직접적인 도움이 됩니다.',
        confidence: 88,
        priority: 'medium',
        category: '자격증',
        actionItems: [
          '기출문제 500문제 이상 풀이',
          '실기 프로그래밍 언어 선택 (Java 추천)',
          '모의고사 5회 이상 응시',
          '시험 접수 (다음 회차: 2024년 11월)'
        ],
        estimatedTimeToComplete: '2개월',
        potentialImpact: '공공기관 5점 가산점 + 대기업 우대',
        resources: [
          {
            type: '교재',
            title: '시나공 정보처리기사',
            description: '정보처리기사 필기/실기 종합서'
          },
          {
            type: '온라인 강의',
            title: '정보처리기사 완전정복',
            description: '필기+실기 통합 강의'
          }
        ],
        matchScore: 88,
        tags: ['정보처리기사', '자격증', '공공기관', '대기업', '가산점'],
        deadline: '2024-10-15',
        createdAt: '2024-09-18',
        status: 'in_progress'
      },
      {
        id: '4',
        type: 'networking',
        title: '전주공고 IT 동문 네트워킹 참여 추천',
        description: 'IT 분야 선배들과의 네트워킹을 통해 실무 정보와 취업 기회를 얻을 수 있습니다.',
        reasoning: '동문 네트워크는 취업에서 매우 중요한 요소이며, 특히 IT 분야 선배들의 조언이 도움이 될 것입니다.',
        confidence: 75,
        priority: 'medium',
        category: '네트워킹',
        actionItems: [
          '동문 네트워킹 이벤트 참석',
          '개인 소개 자료 준비',
          'LinkedIn 프로필 업데이트',
          '선배들과 적극적인 소통'
        ],
        estimatedTimeToComplete: '1개월',
        potentialImpact: '히든잡 정보 + 멘토링 기회',
        resources: [
          {
            type: '이벤트',
            title: '전주공고 IT 동문 모임',
            description: '월 1회 정기 모임'
          }
        ],
        matchScore: 75,
        tags: ['네트워킹', '동문', 'IT', '멘토링', '취업정보'],
        createdAt: '2024-09-17',
        status: 'new'
      },
      {
        id: '5',
        type: 'education',
        title: '전북대 AI·빅데이터 교육 과정 수강 추천',
        description: '정부 지원으로 무료로 제공되는 고품질 AI 교육 과정으로 미래 기술 역량을 키울 수 있습니다.',
        reasoning: '현재 성장하는 AI 시장에서 경쟁력을 갖추기 위해 체계적인 교육이 필요하며, 무료로 제공되는 좋은 기회입니다.',
        confidence: 80,
        priority: 'high',
        category: '교육',
        actionItems: [
          '교육 과정 지원서 작성',
          'Python 기초 복습',
          '수학 기초 (통계, 선형대수) 학습',
          '교육 과정 참여'
        ],
        estimatedTimeToComplete: '6개월',
        potentialImpact: 'AI 분야 진출 + 연봉 40% 상승 가능',
        resources: [
          {
            type: '교육 과정',
            title: '전북대 AI·빅데이터 과정',
            url: 'https://jbnu.ac.kr/lifelong',
            description: '6개월 무료 AI 교육 과정'
          }
        ],
        matchScore: 80,
        tags: ['AI', '빅데이터', '무료 교육', '전북대', '정부 지원'],
        deadline: '2024-10-01',
        createdAt: '2024-09-16',
        status: 'new'
      },
      {
        id: '6',
        type: 'certification',
        title: '정보처리기사 자격증 취득 추천',
        description: '기술 기초가 탄탄하고 IT 분야 진출을 원하는 배경을 고려할 때 정보처리기사 자격증이 매우 적합합니다.',
        reasoning: '전주공고 출신으로 기술 기초가 탄탄하고, 정보처리기사 취득 시 IT 분야 취업률이 95%로 매우 높습니다.',
        confidence: 88,
        priority: 'high',
        category: '기술 자격증',
        actionItems: [
          '정보처리기사 필기 과목 학습',
          '실기 과목 프로그래밍 연습',
          '기출문제 3년치 풀이',
          '2024년 4회 시험 지원'
        ],
        estimatedTimeToComplete: '4개월',
        potentialImpact: 'IT 기업 취업 확률 40% 상승',
        resources: [
          {
            type: '학습 자료',
            title: '정보처리기사 수험서',
            description: '최신 기출문제와 예상문제 수록'
          },
          {
            type: '온라인 강의',
            title: '정보처리기사 종합반',
            url: 'https://ybmit.com',
            description: '전문 강사진의 체계적인 강의'
          }
        ],
        matchScore: 88,
        tags: ['정보처리기사', '기술자격증', 'IT취업', '프로그래밍', '고시전'],
        deadline: '2024-11-15',
        createdAt: '2024-09-18',
        status: 'new'
      },
      {
        id: '7',
        type: 'education',
        title: 'AWS 클라우드 과정 수강 추천',
        description: '클라우드 기술이 빠르게 성장하고 있으며, AWS 인증은 IT 분야에서 높이 평가받고 있습니다.',
        reasoning: '기존 개발 경험과 인프라에 대한 관심을 다뤘는데, 클라우드 디발옵스 분야는 연봉 상승률이 35%로 매우 높습니다.',
        confidence: 82,
        priority: 'medium',
        category: '기술 교육',
        actionItems: [
          'AWS Certified Solutions Architect 준비',
          'EC2, S3, RDS 실습',
          'Terraform 인프라 코드 학습',
          '클라우드 프로젝트 구축'
        ],
        estimatedTimeToComplete: '3개월',
        potentialImpact: 'DevOps 분야 진출 + 연봉 35% 상승',
        resources: [
          {
            type: '온라인 강의',
            title: 'AWS 공식 교육과정',
            url: 'https://aws.amazon.com/training',
            description: 'AWS에서 직접 제공하는 공식 교육'
          },
          {
            type: '실습 환경',
            title: 'AWS Free Tier',
            description: '무료로 AWS 서비스를 실습해볼 수 있는 환경'
          }
        ],
        matchScore: 82,
        tags: ['AWS', '클라우드', 'DevOps', '인프라', '인증'],
        createdAt: '2024-09-17',
        status: 'new'
      },
      {
        id: '8',
        type: 'networking',
        title: '전주 개발자 모임 참여 추천',
        description: '로컬 개발자 네트워크를 통해 취업 정보와 멘토링 기회를 얻을 수 있습니다.',
        reasoning: '전주 지역 개발자 커뮤니티는 매우 활발하며, 80%의 참여자가 네트워크를 통해 취업에 성공했습니다.',
        confidence: 75,
        priority: 'medium',
        category: '네트워크',
        actionItems: [
          '전주 개발자 모임 Slack 참여',
          '월례 오프라인 모임 참석',
          '기술 발표나 라이트닝 토크 준비',
          '멘토 찾기 위한 적극적 소통'
        ],
        estimatedTimeToComplete: '계속적',
        potentialImpact: '업계 인사이트 + 취업 정보 + 멘토링',
        resources: [
          {
            type: '커뮤니티',
            title: '전주 개발자 모임',
            description: '전주 지역 개발자들의 오프라인 모임'
          },
          {
            type: '온라인 커뮤니티',
            title: 'OKKY 또는 개발자 카카오톡',
            description: '온라인 개발자 소통 채널'
          }
        ],
        matchScore: 75,
        tags: ['네트워크', '전주개발자', '커뮤니티', '멘토링', '업계인사이트'],
        createdAt: '2024-09-16',
        status: 'new'
      },
      {
        id: '9',
        type: 'career_path',
        title: '풀스택 개발자 로드맵 제시',
        description: '프론트엔드와 백엔드 모두 다룰 수 있는 풀스택 개발자로 성장할 수 있는 체계적인 경로를 제시합니다.',
        reasoning: '기존에 JavaScript 기초가 있고 학습 의지가 강하므로, 풀스택 개발자로 성장하면 시장 가치가 연봉 기준 50% 상승합니다.',
        confidence: 90,
        priority: 'high',
        category: '진로 로드맵',
        actionItems: [
          'HTML/CSS 마스터 (2주)',
          'JavaScript ES6+ 심화 (4주)',
          'React.js 프로젝트 3개 (6주)',
          'Node.js + Express 백엔드 (4주)',
          '데이터베이스(MongoDB/PostgreSQL) (2주)',
          '풀스택 포트폴리오 완성 (2주)'
        ],
        estimatedTimeToComplete: '5개월',
        potentialImpact: '풀스택 개발자 취업 + 연봉 50% 상승',
        resources: [
          {
            type: '학습 로드맵',
            title: 'The Odin Project',
            url: 'https://theodinproject.com',
            description: '무료 풀스택 개발 학습 과정'
          },
          {
            type: '프로젝트 아이디어',
            title: 'GitHub Project Ideas',
            description: '수준별 프로젝트 아이디어 모음'
          }
        ],
        matchScore: 90,
        tags: ['풀스택', '로드맵', 'React', 'Node.js', '포트폴리오'],
        createdAt: '2024-09-15',
        status: 'in_progress'
      },
      {
        id: '10',
        type: 'job',
        title: '스타트업 인턴 기회 추천',
        description: '전주 지역 스타트업에서 인턴을 모집하고 있으며, 신입 개발자에게 매우 좋은 성장 기회를 제공합니다.',
        reasoning: '스타트업 환경에서는 다양한 기술을 빠르게 습득할 수 있고, 95%의 인턴이 정직원으로 전환되는 높은 성공률을 보입니다.',
        confidence: 78,
        priority: 'medium',
        category: '인턴십',
        actionItems: [
          '전주 스타트업 리스트 조사',
          '개인 프로젝트 기반 이력서 작성',
          '기술 스택과 개발 역량 어필',
          '직접 방문 또는 네트워크를 통한 지원'
        ],
        estimatedTimeToComplete: '1개월',
        potentialImpact: '스타트업 경험 + 다양한 기술 습득',
        resources: [
          {
            type: '정보 사이트',
            title: '전북창업진흥원',
            url: 'https://jbtp.or.kr',
            description: '전주 지역 스타트업 정보'
          },
          {
            type: '커뮤니티',
            title: '전주 스타트업 모임',
            description: '스타트업 창업자들과의 네트워크'
          }
        ],
        matchScore: 78,
        tags: ['스타트업', '인턴', '전주', '성장기회', '다양한경험'],
        deadline: '2024-10-15',
        createdAt: '2024-09-14',
        status: 'new'
      },
      {
        id: '11',
        type: 'skill',
        title: 'UI/UX 디자인 스킬 보완 추천',
        description: '기술적 배경에 디자인 스킬을 결합하면 시장 경쟁력이 크게 향상됩니다.',
        reasoning: '개발자와 디자이너 역할을 모두 담당할 수 있는 T자형 인재에 대한 수요가 30% 증가하고 있습니다.',
        confidence: 72,
        priority: 'low',
        category: '디자인 스킬',
        actionItems: [
          'Figma 또는 Sketch 도구 학습',
          'UI/UX 디자인 원칙 공부',
          '사용자 경험(UX) 설계 방법론 학습',
          '개인 프로젝트에 디자인 시스템 적용'
        ],
        estimatedTimeToComplete: '2개월',
        potentialImpact: 'T자형 인재로 성장 + 연봉 15% 상승',
        resources: [
          {
            type: '온라인 강의',
            title: 'Google UX Design Certificate',
            url: 'https://coursera.org/google-ux-design',
            description: '구글에서 제공하는 UX 디자인 인증과정'
          },
          {
            type: '도구',
            title: 'Figma Community',
            description: '무료 디자인 리소스와 템플릿'
          }
        ],
        matchScore: 72,
        tags: ['UI/UX', '디자인', 'Figma', 'T자형인재', '사용자경험'],
        createdAt: '2024-09-13',
        status: 'new'
      }
    ];
  };

  const getDemoUserProfile = (): UserProfile => {
    return {
      skills: ['JavaScript', 'Python', 'React', 'HTML/CSS', 'Git'],
      interests: ['웹개발', '모바일앱', '게임개발', 'AI'],
      experience: ['개인 프로젝트 3개', '팀 프로젝트 2개', '인턴 경험 없음'],
      goals: ['대기업 취업', '기술 전문성 향상', '연봉 3000만원 이상'],
      currentRole: '학생',
      educationLevel: '고등학교 졸업예정',
      preferredIndustries: ['IT', '게임', '핀테크'],
      careerStage: 'student',
      availableTime: '하루 3-4시간',
      budget: '월 10만원 이하'
    };
  };

  const getDemoInsights = (): AIInsight[] => {
    return [
      {
        type: 'market_trend',
        title: 'AI 개발자 수요 급증',
        description: '2024년 AI 관련 직무 채용이 전년 대비 150% 증가했습니다. 특히 Python과 머신러닝 경험이 있는 개발자에 대한 수요가 높습니다.',
        impact: 'high',
        actionable: true,
        relatedRecommendations: ['2', '5']
      },
      {
        type: 'skill_gap',
        title: '백엔드 개발 역량 부족',
        description: '현재 프론트엔드 위주의 기술 스택을 보유하고 있으나, 풀스택 개발자로 성장하기 위해 백엔드 기술이 필요합니다.',
        impact: 'medium',
        actionable: true,
        relatedRecommendations: ['1']
      },
      {
        type: 'opportunity',
        title: '정부 지원 교육 과정 기회',
        description: '현재 정부에서 청년 대상 IT 교육 지원을 확대하고 있어, 무료로 양질의 교육을 받을 수 있는 기회가 많습니다.',
        impact: 'high',
        actionable: true,
        relatedRecommendations: ['5']
      }
    ];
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

  const getTypeBadge = (type: string) => {
    const styles = {
      job: 'bg-blue-100 text-blue-800',
      education: 'bg-purple-100 text-purple-800',
      skill: 'bg-orange-100 text-orange-800',
      certification: 'bg-green-100 text-green-800',
      networking: 'bg-pink-100 text-pink-800',
      career_path: 'bg-gray-100 text-gray-800'
    };
    
    const labels = {
      job: '채용',
      education: '교육',
      skill: '기술',
      certification: '자격증',
      networking: '네트워킹',
      career_path: '커리어'
    };

    return (
      <Badge className={styles[type as keyof typeof styles]}>
        {labels[type as keyof typeof labels]}
      </Badge>
    );
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'market_trend': return <TrendingUp className="w-5 h-5 text-blue-500" />;
      case 'skill_gap': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'opportunity': return <Lightbulb className="w-5 h-5 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default: return <Brain className="w-5 h-5 text-gray-500" />;
    }
  };

  const filteredRecommendations = selectedCategory === 'all' 
    ? recommendations 
    : recommendations.filter(rec => rec.type === selectedCategory);

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="ai-recommendations-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Brain className="w-8 h-8 mr-3 text-blue-600" />
                AI 맞춤 추천
              </h1>
              <p className="text-gray-600 mt-2">
                인공지능이 분석한 맞춤형 진로 및 학습 추천사항
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <Zap className="w-4 h-4 mr-1" />
                {recommendations.length}개 추천
              </Badge>
              <Button 
                onClick={refreshRecommendations}
                disabled={refreshing}
                size="sm"
                data-testid="button-refresh-recommendations"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? '분석중...' : '새로고침'}
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          {userProfile && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-800">보유 스킬</h3>
                <p className="text-2xl font-bold text-blue-600">{userProfile.skills.length}</p>
                <p className="text-sm text-blue-600">개 기술</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-green-800">고우선순위</h3>
                <p className="text-2xl font-bold text-green-600">
                  {recommendations.filter(r => r.priority === 'high').length}
                </p>
                <p className="text-sm text-green-600">개 추천</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-800">평균 매칭률</h3>
                <p className="text-2xl font-bold text-purple-600">
                  {Math.round(recommendations.reduce((acc, rec) => acc + rec.matchScore, 0) / recommendations.length)}%
                </p>
                <p className="text-sm text-purple-600">적합도</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <h3 className="font-semibold text-orange-800">관심 분야</h3>
                <p className="text-2xl font-bold text-orange-600">{userProfile.interests.length}</p>
                <p className="text-sm text-orange-600">개 분야</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="recommendations" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="recommendations">맞춤 추천</TabsTrigger>
            <TabsTrigger value="insights">AI 인사이트</TabsTrigger>
            <TabsTrigger value="profile">프로필 관리</TabsTrigger>
          </TabsList>

          <TabsContent value="recommendations" className="space-y-6">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('all')}
              >
                전체
              </Button>
              <Button
                size="sm"
                variant={selectedCategory === 'job' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('job')}
              >
                채용정보
              </Button>
              <Button
                size="sm"
                variant={selectedCategory === 'skill' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('skill')}
              >
                기술 향상
              </Button>
              <Button
                size="sm"
                variant={selectedCategory === 'education' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('education')}
              >
                교육 과정
              </Button>
              <Button
                size="sm"
                variant={selectedCategory === 'certification' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('certification')}
              >
                자격증
              </Button>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="space-y-3">
                        <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        <div className="flex space-x-2">
                          <div className="h-6 bg-gray-200 rounded w-16"></div>
                          <div className="h-6 bg-gray-200 rounded w-20"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {filteredRecommendations.map((rec) => (
                  <Card key={rec.id} className="hover:shadow-lg transition-shadow" data-testid={`recommendation-${rec.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="flex items-center space-x-2">
                              {getTypeBadge(rec.type)}
                              {getPriorityBadge(rec.priority)}
                              <Badge variant="outline">
                                <Star className="w-3 h-3 mr-1" />
                                {rec.matchScore}% 매칭
                              </Badge>
                              {rec.deadline && (
                                <Badge variant="secondary">
                                  <Clock className="w-3 h-3 mr-1" />
                                  마감: {rec.deadline}
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-900 mb-2">
                            {rec.title}
                          </h3>
                          
                          <p className="text-gray-600 mb-3">{rec.description}</p>
                          
                          <div className="bg-blue-50 p-3 rounded-lg mb-4">
                            <h4 className="font-semibold text-blue-800 mb-1 flex items-center">
                              <Brain className="w-4 h-4 mr-1" />
                              AI 분석 결과
                            </h4>
                            <p className="text-sm text-blue-700">{rec.reasoning}</p>
                            <div className="mt-2">
                              <div className="flex items-center justify-between text-xs text-blue-600">
                                <span>신뢰도</span>
                                <span>{rec.confidence}%</span>
                              </div>
                              <div className="w-full bg-blue-200 rounded-full h-2 mt-1">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${rec.confidence}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                              <h4 className="font-semibold mb-2 flex items-center">
                                <CheckCircle className="w-4 h-4 mr-1 text-green-500" />
                                실행 계획
                              </h4>
                              <ul className="space-y-1 text-sm">
                                {rec.actionItems.slice(0, 3).map((item, idx) => (
                                  <li key={idx} className="flex items-start text-gray-600">
                                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-xs flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">
                                      {idx + 1}
                                    </span>
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2 flex items-center">
                                <TrendingUp className="w-4 h-4 mr-1 text-purple-500" />
                                기대 효과
                              </h4>
                              <p className="text-sm text-gray-600 mb-2">{rec.potentialImpact}</p>
                              {rec.estimatedTimeToComplete && (
                                <p className="text-xs text-gray-500">
                                  예상 소요시간: {rec.estimatedTimeToComplete}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="mb-4">
                            <h4 className="font-semibold mb-2 flex items-center">
                              <BookOpen className="w-4 h-4 mr-1 text-orange-500" />
                              추천 자료
                            </h4>
                            <div className="space-y-2">
                              {rec.resources.map((resource, idx) => (
                                <div key={idx} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                  <div>
                                    <p className="font-medium text-sm">{resource.title}</p>
                                    <p className="text-xs text-gray-600">{resource.description}</p>
                                  </div>
                                  {resource.url && (
                                    <Button size="sm" variant="outline" asChild>
                                      <a href={resource.url} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1 mb-4">
                            {rec.tags.slice(0, 6).map((tag, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col space-y-2 ml-6">
                          <Button 
                            size="sm"
                            onClick={() => updateRecommendationStatus(rec.id, 'in_progress')}
                            disabled={rec.status === 'in_progress' || rec.status === 'completed'}
                            data-testid={`button-start-${rec.id}`}
                          >
                            {rec.status === 'in_progress' ? '진행중' : rec.status === 'completed' ? '완료' : '시작하기'}
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateRecommendationStatus(rec.id, 'dismissed')}
                            data-testid={`button-dismiss-${rec.id}`}
                          >
                            관심없음
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="insights">
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {insights.map((insight, idx) => (
                  <Card key={idx} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <CardTitle className="flex items-center text-lg">
                        {getInsightIcon(insight.type)}
                        <span className="ml-2">{insight.title}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-3">{insight.description}</p>
                      <div className="flex items-center justify-between">
                        <Badge variant={
                          insight.impact === 'high' ? 'destructive' : 
                          insight.impact === 'medium' ? 'default' : 'secondary'
                        }>
                          {insight.impact === 'high' ? '높은 영향' : 
                           insight.impact === 'medium' ? '보통 영향' : '낮은 영향'}
                        </Badge>
                        {insight.actionable && (
                          <Badge variant="outline">실행가능</Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="profile">
            {userProfile && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Settings className="w-5 h-5 mr-2" />
                      프로필 정보
                    </CardTitle>
                    <CardDescription>
                      AI 추천의 정확도를 높이기 위해 프로필을 업데이트하세요
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="font-semibold mb-3">보유 기술</h3>
                        <div className="flex flex-wrap gap-2">
                          {userProfile.skills.map((skill, idx) => (
                            <Badge key={idx} variant="secondary">{skill}</Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="font-semibold mb-3">관심 분야</h3>
                        <div className="flex flex-wrap gap-2">
                          {userProfile.interests.map((interest, idx) => (
                            <Badge key={idx} variant="outline">{interest}</Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="font-semibold mb-3">진로 목표</h3>
                        <div className="space-y-1">
                          {userProfile.goals.map((goal, idx) => (
                            <p key={idx} className="text-sm text-gray-600 flex items-center">
                              <Target className="w-3 h-3 mr-1 text-blue-500" />
                              {goal}
                            </p>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="font-semibold mb-3">기본 정보</h3>
                        <div className="space-y-1 text-sm text-gray-600">
                          <p>현재 상태: {userProfile.currentRole}</p>
                          <p>학력: {userProfile.educationLevel}</p>
                          <p>학습 가능 시간: {userProfile.availableTime}</p>
                          <p>예산: {userProfile.budget}</p>
                        </div>
                      </div>
                    </div>
                    
                    <Button className="mt-6">
                      <Settings className="w-4 h-4 mr-2" />
                      프로필 수정
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}