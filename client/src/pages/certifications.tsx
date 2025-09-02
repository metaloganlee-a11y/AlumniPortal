import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth.tsx';
import { apiRequest } from '@/lib/queryClient';
import { 
  Award, 
  Calendar,
  Clock,
  Book,
  DollarSign,
  TrendingUp,
  Star,
  ExternalLink,
  Filter,
  Search,
  Bell,
  Download,
  Upload,
  CheckCircle,
  AlertTriangle,
  Target,
  Bookmark,
  Plus,
  FileText
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface Certification {
  id: string;
  name: string;
  nameEn?: string;
  category: string;
  level: 'basic' | 'intermediate' | 'advanced' | 'expert';
  issuer: string;
  description: string;
  requirements: string[];
  subjects: string[];
  examDates: string[];
  applicationDeadlines: string[];
  examFee: string;
  passingScore: string;
  validityPeriod?: string;
  benefits: string[];
  relatedJobs: string[];
  difficulty: number; // 1-5 scale
  popularity: number;
  passRate: number;
  studyMaterials: {
    type: string;
    title: string;
    url?: string;
    price?: string;
  }[];
  examFormat: string;
  duration: string;
  location: string[];
  tags: string[];
  salaryImpact?: string;
  isBookmarked?: boolean;
  image?: string;
}

interface UserCertification {
  id: string;
  certificationId: string;
  certificationName: string;
  status: 'planning' | 'studying' | 'applied' | 'passed' | 'failed';
  issueDate?: string;
  expiryDate?: string;
  certificateNumber?: string;
  score?: string;
  studyStartDate?: string;
  targetExamDate?: string;
  studyProgress: number;
  studyPlan: {
    subject: string;
    targetDate: string;
    completed: boolean;
  }[];
  notes?: string;
}

export default function CertificationsPage() {
  const { user } = useAuth();
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [userCertifications, setUserCertifications] = useState<UserCertification[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedIssuer, setSelectedIssuer] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');

  useEffect(() => {
    fetchCertifications();
    fetchUserCertifications();
  }, [searchQuery, selectedCategory, selectedLevel, selectedIssuer, sortBy]);

  const fetchCertifications = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        q: searchQuery,
        category: selectedCategory,
        level: selectedLevel,
        issuer: selectedIssuer,
        sort: sortBy,
        limit: '20'
      });

      const res = await apiRequest(`/api/certifications?${params}`, { method: 'GET' });
      const data = await res.json();
      setCertifications(data.certifications || getDemoCertifications());
    } catch (error) {
      // API가 구현되지 않은 경우 데모 데이터 사용 (개발 환경에서는 정상적)
      setCertifications(getDemoCertifications());
    } finally {
      setLoading(false);
    }
  };

  const fetchUserCertifications = async () => {
    try {
      const res = await apiRequest('/api/user-certifications', { method: 'GET' });
      const data = await res.json();
      setUserCertifications(data.certifications || getDemoUserCertifications());
    } catch (error) {
      // API가 구현되지 않은 경우 데모 데이터 사용 (개발 환경에서는 정상적)
      setUserCertifications(getDemoUserCertifications());
    }
  };

  const addToStudyPlan = async (certificationId: string) => {
    try {
      // API가 구현되지 않은 경우 데모 데이터로 처리
      const newUserCert = {
        id: Date.now().toString(),
        certificationId,
        certificationName: certifications.find(c => c.id === certificationId)?.name || '',
        status: 'planning' as const,
        studyProgress: 0,
        studyPlan: []
      };
      
      setUserCertifications(prev => [...prev, newUserCert]);
      
      // 실제 API 호출 시도 (실패해도 데모 데이터는 추가됨)
      try {
        await apiRequest('/api/user-certifications', {
          method: 'POST',
          body: JSON.stringify({
            certificationId,
            status: 'planning'
          })
        });
      } catch (apiError) {
        // API 실패는 조용히 처리 (데모 환경에서는 정상적인 동작)
      }
    } catch (error) {
      console.error('Failed to add to study plan:', error);
    }
  };

  const bookmarkCertification = async (certificationId: string) => {
    try {
      // 먼저 UI 업데이트 (즉각적인 피드백)
      setCertifications(certifications.map(cert => 
        cert.id === certificationId 
          ? { ...cert, isBookmarked: !cert.isBookmarked }
          : cert
      ));
      
      // 백그라운드에서 API 호출 시도
      try {
        await apiRequest(`/api/certifications/${certificationId}/bookmark`, { method: 'POST' });
      } catch (apiError) {
        // API 실패 시 조용히 처리 (데모 환경에서는 정상적인 동작)
      }
    } catch (error) {
      console.error('Failed to bookmark certification:', error);
    }
  };

  const getDemoCertifications = (): Certification[] => {
    return [
      {
        id: '1',
        name: '정보처리기사',
        nameEn: 'Engineer Information Processing',
        category: 'IT',
        level: 'intermediate',
        issuer: '한국산업인력공단',
        description: '정보시스템의 생명주기 전반에 걸친 프로젝트 업무를 수행하는 전문가 자격증입니다. 소프트웨어 개발, 데이터베이스 구축, 시스템 분석 및 설계 능력을 검증합니다.',
        requirements: ['관련 학과 졸업', '관련 실무경력 4년 이상', '기사 수준의 기술자격 보유'],
        subjects: ['소프트웨어 설계', '소프트웨어 개발', '데이터베이스 구축', '프로그래밍 언어 활용', '정보시스템 구축관리'],
        examDates: ['2024-05-18', '2024-08-17', '2024-11-16'],
        applicationDeadlines: ['2024-04-15', '2024-07-15', '2024-10-15'],
        examFee: '19,400원',
        passingScore: '60점 이상 (과목당 40점 이상)',
        benefits: [
          '공공기관 가산점 (5점)',
          '대기업 우대',
          '연봉 상승 효과',
          '승진 가산점'
        ],
        relatedJobs: ['소프트웨어 개발자', '시스템 분석가', 'DB 관리자', '프로젝트 매니저'],
        difficulty: 3,
        popularity: 95,
        passRate: 45.2,
        studyMaterials: [
          {
            type: '교재',
            title: '2024 시나공 정보처리기사 실기',
            price: '31,500원'
          },
          {
            type: '인강',
            title: '정보처리기사 완전정복',
            price: '150,000원'
          },
          {
            type: '기출문제',
            title: '최근 5개년 기출문제집',
            price: '25,000원'
          }
        ],
        examFormat: '필기 + 실기',
        duration: '필기 2시간 30분, 실기 3시간',
        location: ['전국 시험장'],
        tags: ['프로그래밍', '데이터베이스', '시스템분석', '소프트웨어'],
        salaryImpact: '연봉 200-500만원 상승',
        image: '💻'
      },
      {
        id: '2',
        name: 'SQLD',
        nameEn: 'SQL Developer',
        category: 'IT',
        level: 'basic',
        issuer: '한국데이터진흥원',
        description: '데이터베이스와 관련된 지식을 검정하는 자격시험으로, SQL 활용 능력을 중점적으로 평가합니다.',
        requirements: ['제한 없음'],
        subjects: ['데이터 모델링의 이해', 'SQL 기본 및 활용'],
        examDates: ['2024-10-05', '2024-12-07'],
        applicationDeadlines: ['2024-09-20', '2024-11-22'],
        examFee: '50,000원',
        passingScore: '60점 이상',
        benefits: [
          'IT 업계 취업 우대',
          '데이터 분석가 필수 자격증',
          '개발자 기본 소양 증명'
        ],
        relatedJobs: ['데이터 분석가', '데이터베이스 관리자', '백엔드 개발자'],
        difficulty: 2,
        popularity: 88,
        passRate: 65.8,
        studyMaterials: [
          {
            type: '교재',
            title: 'SQL 자격검정 실전문제',
            price: '28,000원'
          },
          {
            type: '온라인 강의',
            title: 'SQLD 완성 강의',
            price: '99,000원'
          }
        ],
        examFormat: '객관식 50문항',
        duration: '90분',
        location: ['서울', '부산', '대구', '대전', '광주'],
        tags: ['SQL', '데이터베이스', '쿼리', '데이터분석'],
        salaryImpact: '연봉 100-300만원 상승',
        image: '🗃️'
      },
      {
        id: '3',
        name: '컴활 1급',
        nameEn: 'Computer Specialist Level 1',
        category: 'Office',
        level: 'intermediate',
        issuer: '대한상공회의소',
        description: '스프레드시트, 데이터베이스 프로그램을 이용하여 업무에 활용할 수 있는 능력을 검정하는 자격증입니다.',
        requirements: ['제한 없음'],
        subjects: ['컴퓨터 일반', '스프레드시트', '데이터베이스'],
        examDates: ['매월 2-3회'],
        applicationDeadlines: ['시험일 7일 전'],
        examFee: '22,500원',
        passingScore: '필기 60점 이상, 실기 70점 이상',
        benefits: [
          '사무직 취업 필수',
          '공무원 시험 가산점',
          '업무 효율성 향상'
        ],
        relatedJobs: ['사무직', '회계직', '관리직', '기획직'],
        difficulty: 2,
        popularity: 92,
        passRate: 58.3,
        studyMaterials: [
          {
            type: '교재',
            title: '컴활 1급 실기 완성',
            price: '18,000원'
          }
        ],
        examFormat: '필기 + 실기',
        duration: '필기 60분, 실기 90분',
        location: ['전국 시험장'],
        tags: ['엑셀', '액세스', '사무자동화'],
        salaryImpact: '연봉 50-150만원 상승',
        image: '📊'
      },
      {
        id: '4',
        name: 'TOEIC',
        nameEn: 'Test of English for International Communication',
        category: 'Language',
        level: 'basic',
        issuer: 'ETS',
        description: '국제적인 비즈니스 환경에서의 영어 의사소통 능력을 평가하는 시험입니다.',
        requirements: ['제한 없음'],
        subjects: ['Listening', 'Reading'],
        examDates: ['월 8-10회'],
        applicationDeadlines: ['시험일 5일 전'],
        examFee: '49,500원',
        passingScore: '990점 만점 (등급 없음)',
        benefits: [
          '취업 시 필수 조건',
          '해외 업무 기회 확대',
          '승진 요건'
        ],
        relatedJobs: ['전 직종', '해외영업', '통역사', '번역가'],
        difficulty: 3,
        popularity: 98,
        passRate: 100, // 등급제가 아니므로
        studyMaterials: [
          {
            type: '교재',
            title: 'ETS TOEIC 공식문제집',
            price: '32,000원'
          },
          {
            type: '앱',
            title: 'TOEIC 단어 마스터',
            price: '무료'
          }
        ],
        examFormat: '객관식 200문항',
        duration: '2시간',
        location: ['전국 시험장'],
        tags: ['영어', '토익', '비즈니스영어', '취업필수'],
        salaryImpact: '점수별 연봉 차이 100-500만원',
        image: '🇺🇸'
      },
      {
        id: '5',
        name: 'ADSP',
        nameEn: 'Advanced Data Analytics Semi-Professional',
        category: 'Data',
        level: 'intermediate',
        issuer: '한국데이터진흥원',
        description: '빅데이터 분석 준전문가 자격으로, 데이터 이해, 처리, 분석 및 시각화 능력을 검정합니다.',
        requirements: ['제한 없음'],
        subjects: ['데이터 이해', '데이터 처리 기술 이해', '데이터 분석 기획', '데이터 분석', '데이터 시각화'],
        examDates: ['2024-11-23'],
        applicationDeadlines: ['2024-11-01'],
        examFee: '80,000원',
        passingScore: '총점 75점 이상',
        benefits: [
          '데이터 분야 취업 우대',
          '빅데이터 전문가 과정 우선 선발',
          'AI/ML 분야 진출 발판'
        ],
        relatedJobs: ['데이터 분석가', '데이터 사이언티스트', 'AI 엔지니어'],
        difficulty: 4,
        popularity: 78,
        passRate: 35.6,
        studyMaterials: [
          {
            type: '교재',
            title: 'ADSP 데이터분석 준전문가',
            price: '45,000원'
          },
          {
            type: '온라인강의',
            title: 'ADSP 완전정복',
            price: '180,000원'
          }
        ],
        examFormat: '객관식 + 단답형',
        duration: '100분',
        location: ['서울', '부산', '대구', '광주', '대전'],
        tags: ['빅데이터', '데이터분석', 'AI', '머신러닝'],
        salaryImpact: '연봉 300-800만원 상승',
        image: '📈'
      }
    ];
  };

  const getDemoUserCertifications = (): UserCertification[] => {
    return [
      {
        id: '1',
        certificationId: '1',
        certificationName: '정보처리기사',
        status: 'studying',
        studyStartDate: '2024-08-01',
        targetExamDate: '2024-11-16',
        studyProgress: 65,
        studyPlan: [
          {
            subject: '소프트웨어 설계',
            targetDate: '2024-09-15',
            completed: true
          },
          {
            subject: '소프트웨어 개발',
            targetDate: '2024-10-01',
            completed: true
          },
          {
            subject: '데이터베이스 구축',
            targetDate: '2024-10-15',
            completed: false
          },
          {
            subject: '프로그래밍 언어 활용',
            targetDate: '2024-11-01',
            completed: false
          }
        ],
        notes: '실기 위주로 집중 학습 필요'
      },
      {
        id: '2',
        certificationId: '2',
        certificationName: 'SQLD',
        status: 'passed',
        issueDate: '2024-07-15',
        certificateNumber: 'SQLD-2024-123456',
        score: '85점',
        studyProgress: 100,
        studyPlan: []
      }
    ];
  };

  const getLevelBadge = (level: string) => {
    const styles = {
      basic: 'bg-green-100 text-green-800',
      intermediate: 'bg-yellow-100 text-yellow-800',
      advanced: 'bg-red-100 text-red-800',
      expert: 'bg-purple-100 text-purple-800'
    };
    
    const labels = {
      basic: '초급',
      intermediate: '중급',
      advanced: '고급',
      expert: '전문가'
    };

    return (
      <Badge className={styles[level as keyof typeof styles]}>
        {labels[level as keyof typeof labels]}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      planning: 'bg-gray-100 text-gray-800',
      studying: 'bg-blue-100 text-blue-800',
      applied: 'bg-orange-100 text-orange-800',
      passed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      planning: '계획중',
      studying: '학습중',
      applied: '응시완료',
      passed: '합격',
      failed: '불합격'
    };

    return (
      <Badge className={styles[status as keyof typeof styles]}>
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  const getDifficultyStars = (difficulty: number) => {
    return '★'.repeat(difficulty) + '☆'.repeat(5 - difficulty);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="certifications-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">기술 자격증</h1>
              <p className="text-gray-600 mt-2">
                IT 분야 필수 자격증 정보와 학습 관리를 한번에
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <Award className="w-4 h-4 mr-1" />
                {certifications.length}개 자격증
              </Badge>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="자격증명으로 검색"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-cert-search"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="분야" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 분야</SelectItem>
                  <SelectItem value="IT">IT</SelectItem>
                  <SelectItem value="Data">데이터</SelectItem>
                  <SelectItem value="Office">사무</SelectItem>
                  <SelectItem value="Language">어학</SelectItem>
                  <SelectItem value="Design">디자인</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="난이도" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="basic">초급</SelectItem>
                  <SelectItem value="intermediate">중급</SelectItem>
                  <SelectItem value="advanced">고급</SelectItem>
                  <SelectItem value="expert">전문가</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedIssuer} onValueChange={setSelectedIssuer}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="발급기관" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 기관</SelectItem>
                  <SelectItem value="한국산업인력공단">한국산업인력공단</SelectItem>
                  <SelectItem value="한국데이터진흥원">한국데이터진흥원</SelectItem>
                  <SelectItem value="대한상공회의소">대한상공회의소</SelectItem>
                  <SelectItem value="ETS">ETS</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity">인기순</SelectItem>
                  <SelectItem value="difficulty">난이도순</SelectItem>
                  <SelectItem value="passRate">합격률순</SelectItem>
                  <SelectItem value="examDate">시험일순</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="browse">자격증 찾아보기</TabsTrigger>
            <TabsTrigger value="my-certs">내 자격증</TabsTrigger>
            <TabsTrigger value="study-plan">학습 계획</TabsTrigger>
          </TabsList>

          <TabsContent value="browse">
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
                {certifications.map((cert) => (
                  <Card key={cert.id} className="hover:shadow-lg transition-shadow" data-testid={`cert-${cert.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <span className="text-3xl">{cert.image}</span>
                            <div className="flex items-center space-x-2">
                              {getLevelBadge(cert.level)}
                              <Badge variant="secondary">
                                {cert.category}
                              </Badge>
                              <Badge variant="outline">
                                <Star className="w-3 h-3 mr-1" />
                                {cert.popularity}%
                              </Badge>
                            </div>
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-900 mb-1">
                            {cert.name}
                          </h3>
                          {cert.nameEn && (
                            <p className="text-sm text-gray-500 mb-2">{cert.nameEn}</p>
                          )}
                          
                          <p className="text-gray-600 mb-2">{cert.issuer}</p>
                          
                          <p className="text-gray-600 mb-4 line-clamp-2">{cert.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              {cert.examDates[0] && `다음 시험: ${cert.examDates[0]}`}
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {cert.examFee}
                            </div>
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {cert.duration}
                            </div>
                            <div className="flex items-center">
                              <TrendingUp className="w-4 h-4 mr-1" />
                              합격률 {cert.passRate}%
                            </div>
                          </div>

                          <div className="flex items-center space-x-4 mb-4">
                            <div className="flex items-center text-sm text-gray-600">
                              <span className="mr-1">난이도:</span>
                              <span className="text-yellow-400">{getDifficultyStars(cert.difficulty)}</span>
                            </div>
                            {cert.salaryImpact && (
                              <div className="text-sm text-gray-600">
                                <TrendingUp className="w-4 h-4 inline mr-1" />
                                {cert.salaryImpact}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {cert.tags.slice(0, 6).map((tag, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <h4 className="font-semibold mb-2">주요 혜택</h4>
                              <ul className="space-y-1">
                                {cert.benefits.slice(0, 3).map((benefit, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                                    {benefit}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">관련 직무</h4>
                              <ul className="space-y-1">
                                {cert.relatedJobs.slice(0, 3).map((job, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <Target className="w-3 h-3 mr-1 text-blue-500" />
                                    {job}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">학습 자료</h4>
                              <ul className="space-y-1">
                                {cert.studyMaterials.slice(0, 3).map((material, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <Book className="w-3 h-3 mr-1 text-purple-500" />
                                    <span className="truncate">{material.title}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-3 ml-6">
                          <div className="text-right">
                            <div className="text-sm text-gray-500">시험 비용</div>
                            <div className="text-lg font-bold text-blue-600">
                              {cert.examFee}
                            </div>
                          </div>

                          <div className="flex flex-col space-y-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => bookmarkCertification(cert.id)}
                              data-testid={`button-bookmark-${cert.id}`}
                            >
                              <Bookmark className="w-4 h-4 mr-1" />
                              {cert.isBookmarked ? '저장됨' : '저장'}
                            </Button>
                            
                            <Button 
                              size="sm"
                              onClick={() => addToStudyPlan(cert.id)}
                              data-testid={`button-study-${cert.id}`}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              학습 계획 추가
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="my-certs">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">내 자격증</h2>
                <Button data-testid="button-add-cert">
                  <Plus className="w-4 h-4 mr-2" />
                  자격증 추가
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {userCertifications.filter(cert => cert.status === 'passed').map((cert) => (
                  <Card key={cert.id} className="hover:shadow-md transition-shadow" data-testid={`my-cert-${cert.id}`}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{cert.certificationName}</CardTitle>
                        {getStatusBadge(cert.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {cert.issueDate && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Calendar className="w-4 h-4 mr-2" />
                            취득일: {cert.issueDate}
                          </div>
                        )}
                        {cert.certificateNumber && (
                          <div className="flex items-center text-sm text-gray-600">
                            <FileText className="w-4 h-4 mr-2" />
                            증서번호: {cert.certificateNumber}
                          </div>
                        )}
                        {cert.score && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Star className="w-4 h-4 mr-2" />
                            점수: {cert.score}
                          </div>
                        )}
                        {cert.expiryDate && (
                          <div className="flex items-center text-sm text-gray-600">
                            <AlertTriangle className="w-4 h-4 mr-2" />
                            만료일: {cert.expiryDate}
                          </div>
                        )}
                        <div className="flex space-x-2 pt-3">
                          <Button size="sm" variant="outline" className="flex-1">
                            <Download className="w-4 h-4 mr-1" />
                            증서 다운로드
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="study-plan">
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">학습 중인 자격증</h2>

              <div className="space-y-6">
                {userCertifications.filter(cert => ['planning', 'studying'].includes(cert.status)).map((cert) => (
                  <Card key={cert.id} className="hover:shadow-md transition-shadow" data-testid={`study-cert-${cert.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-xl font-semibold">{cert.certificationName}</h3>
                            {getStatusBadge(cert.status)}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-sm text-gray-600">
                            {cert.studyStartDate && (
                              <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-1" />
                                시작일: {cert.studyStartDate}
                              </div>
                            )}
                            {cert.targetExamDate && (
                              <div className="flex items-center">
                                <Target className="w-4 h-4 mr-1" />
                                목표일: {cert.targetExamDate}
                              </div>
                            )}
                            <div className="flex items-center">
                              <TrendingUp className="w-4 h-4 mr-1" />
                              진행률: {cert.studyProgress}%
                            </div>
                          </div>

                          <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium">학습 진행률</span>
                              <span className="text-sm text-gray-600">{cert.studyProgress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${cert.studyProgress}%` }}
                              ></div>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-semibold mb-2">학습 계획</h4>
                            <div className="space-y-2">
                              {cert.studyPlan.map((plan) => (
                                <div 
                                  key={plan.subject}
                                  className={`flex items-center justify-between p-3 rounded ${
                                    plan.completed ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                                  }`}
                                >
                                  <div className="flex items-center space-x-3">
                                    {plan.completed ? (
                                      <CheckCircle className="w-5 h-5 text-green-500" />
                                    ) : (
                                      <Clock className="w-5 h-5 text-gray-400" />
                                    )}
                                    <div>
                                      <p className="font-medium">{plan.subject}</p>
                                      <p className="text-sm text-gray-600">목표: {plan.targetDate}</p>
                                    </div>
                                  </div>
                                  <Badge variant={plan.completed ? "default" : "secondary"}>
                                    {plan.completed ? "완료" : "진행중"}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </div>

                          {cert.notes && (
                            <div className="mt-4 p-3 bg-yellow-50 rounded">
                              <h4 className="font-semibold mb-1">학습 노트</h4>
                              <p className="text-sm text-gray-700">{cert.notes}</p>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col space-y-2 ml-6">
                          <Button size="sm" data-testid={`button-update-progress-${cert.id}`}>
                            <TrendingUp className="w-4 h-4 mr-1" />
                            진행률 업데이트
                          </Button>
                          <Button size="sm" variant="outline">
                            <Bell className="w-4 h-4 mr-1" />
                            알림 설정
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}