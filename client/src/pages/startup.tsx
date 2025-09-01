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
  Rocket, 
  DollarSign,
  Users,
  Lightbulb,
  TrendingUp,
  Calendar,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  FileText,
  Award,
  Target,
  Book,
  Building2,
  Plus,
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertTriangle,
  Star
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface StartupProgram {
  id: string;
  title: string;
  type: 'funding' | 'incubator' | 'accelerator' | 'mentoring' | 'education' | 'competition';
  organizer: string;
  description: string;
  eligibility: string[];
  benefits: string[];
  funding: {
    min?: string;
    max?: string;
    type: string;
    equity?: string;
  };
  duration: string;
  applicationDeadline: string;
  programPeriod: string;
  location: string;
  requirements: string[];
  selectionProcess: string[];
  mentors: string[];
  successStories: {
    company: string;
    achievement: string;
    funding?: string;
  }[];
  contactInfo: {
    email: string;
    phone?: string;
    website?: string;
  };
  tags: string[];
  rating: number;
  reviews: number;
  isApplied?: boolean;
  isBookmarked?: boolean;
  image?: string;
}

interface StartupIdea {
  id: string;
  title: string;
  category: string;
  description: string;
  targetMarket: string;
  businessModel: string;
  competition: string;
  uniqueValue: string;
  stage: 'idea' | 'mvp' | 'prototype' | 'pilot' | 'launch';
  team: {
    role: string;
    name: string;
    skills: string[];
  }[];
  fundingNeeded: string;
  timeline: string;
  risks: string[];
  createdAt: string;
  updatedAt: string;
}

interface Mentor {
  id: string;
  name: string;
  title: string;
  company: string;
  expertise: string[];
  experience: string;
  achievements: string[];
  availableHours: string[];
  rating: number;
  totalSessions: number;
  bio: string;
  contactInfo: {
    email: string;
    linkedin?: string;
  };
  profileImage?: string;
  isAvailable: boolean;
}

export default function StartupPage() {
  const { user } = useAuth();
  const [programs, setPrograms] = useState<StartupProgram[]>([]);
  const [ideas, setIdeas] = useState<StartupIdea[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStage, setSelectedStage] = useState('all');
  const [sortBy, setSortBy] = useState('deadline');
  
  // New idea form
  const [newIdeaTitle, setNewIdeaTitle] = useState('');
  const [newIdeaDescription, setNewIdeaDescription] = useState('');
  const [newIdeaCategory, setNewIdeaCategory] = useState('');

  useEffect(() => {
    fetchStartupPrograms();
    fetchStartupIdeas();
    fetchMentors();
  }, [searchQuery, selectedType, selectedStage, sortBy]);

  const fetchStartupPrograms = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        q: searchQuery,
        type: selectedType,
        stage: selectedStage,
        sort: sortBy,
        limit: '20'
      });

      const res = await apiRequest('GET', `/api/startup-programs?${params}`);
      const data = await res.json();
      setPrograms(data.programs || getDemoPrograms());
    } catch (error) {
      console.error('Failed to fetch startup programs:', error);
      setPrograms(getDemoPrograms());
    } finally {
      setLoading(false);
    }
  };

  const fetchStartupIdeas = async () => {
    try {
      const res = await apiRequest('GET', '/api/startup-ideas');
      const data = await res.json();
      setIdeas(data.ideas || getDemoIdeas());
    } catch (error) {
      console.error('Failed to fetch startup ideas:', error);
      setIdeas(getDemoIdeas());
    }
  };

  const fetchMentors = async () => {
    try {
      const res = await apiRequest('GET', '/api/startup-mentors');
      const data = await res.json();
      setMentors(data.mentors || getDemoMentors());
    } catch (error) {
      console.error('Failed to fetch mentors:', error);
      setMentors(getDemoMentors());
    }
  };

  const applyToProgram = async (programId: string) => {
    try {
      await apiRequest('POST', `/api/startup-programs/${programId}/apply`);
      setPrograms(programs.map(program => 
        program.id === programId 
          ? { ...program, isApplied: true }
          : program
      ));
    } catch (error) {
      console.error('Failed to apply to program:', error);
    }
  };

  const createIdea = async () => {
    if (!newIdeaTitle.trim() || !newIdeaDescription.trim()) return;
    
    try {
      const res = await apiRequest('POST', '/api/startup-ideas', {
        title: newIdeaTitle,
        description: newIdeaDescription,
        category: newIdeaCategory || '기타',
        stage: 'idea'
      });
      
      setNewIdeaTitle('');
      setNewIdeaDescription('');
      setNewIdeaCategory('');
      fetchStartupIdeas();
    } catch (error) {
      console.error('Failed to create idea:', error);
    }
  };

  const getDemoPrograms = (): StartupProgram[] => {
    return [
      {
        id: '1',
        title: '전북 스타트업 육성 프로그램',
        type: 'incubator',
        organizer: '전북창업진흥원',
        description: '전북지역 기반의 예비창업자 및 초기 스타트업을 대상으로 하는 6개월 집중 육성 프로그램입니다. 사업화 자금 지원과 전문 멘토링을 통해 성공적인 창업을 돕습니다.',
        eligibility: [
          '만 39세 이하 예비창업자',
          '창업 3년 이내 기업',
          '전북 소재 또는 이전 계획 기업',
          '혁신적인 아이디어 보유'
        ],
        benefits: [
          '사업화 자금 최대 5,000만원',
          '사무공간 및 시설 제공',
          '전문 멘토 매칭',
          '네트워킹 및 데모데이',
          '후속투자 연계 지원'
        ],
        funding: {
          min: '2,000만원',
          max: '5,000만원',
          type: '무상지원',
          equity: '0%'
        },
        duration: '6개월',
        applicationDeadline: '2024-10-31',
        programPeriod: '2024-11-01 ~ 2025-04-30',
        location: '전북창업진흥원 (전주혁신도시)',
        requirements: [
          '사업계획서',
          '팀원 이력서',
          '시제품 또는 데모',
          '재무계획서'
        ],
        selectionProcess: [
          '서류심사',
          '발표심사',
          '면접심사',
          '최종 선정'
        ],
        mentors: ['김창업 (前 네이버)', '박투자 (스타트업 투자자)', '이성공 (창업 선배)'],
        successStories: [
          {
            company: '전북테크',
            achievement: 'Series A 투자유치 성공',
            funding: '20억원'
          },
          {
            company: '농업IoT솔루션',
            achievement: '정부과제 선정',
            funding: '5억원'
          }
        ],
        contactInfo: {
          email: 'startup@jbtp.or.kr',
          phone: '063-219-8500',
          website: 'https://jbtp.or.kr/startup'
        },
        tags: ['정부 지원', '사업화 자금', '멘토링', '전북 지역'],
        rating: 4.6,
        reviews: 89,
        image: '🚀'
      },
      {
        id: '2',
        title: 'K-Global 300 프로그램',
        type: 'accelerator',
        organizer: '중소벤처기업부',
        description: '글로벌 진출을 목표로 하는 국내 스타트업을 위한 대규모 정부 지원 프로그램입니다. 해외 진출 지원과 투자유치 기회를 제공합니다.',
        eligibility: [
          '설립 7년 이내 기술기업',
          '글로벌 진출 의지',
          '기술 혁신형 비즈니스 모델',
          '성장 잠재력 보유'
        ],
        benefits: [
          '최대 10억원 투자',
          '글로벌 진출 지원',
          '해외 네트워킹',
          'IR 피칭 기회',
          '전문 컨설팅'
        ],
        funding: {
          min: '3억원',
          max: '10억원',
          type: '투자',
          equity: '10-20%'
        },
        duration: '12개월',
        applicationDeadline: '2024-11-15',
        programPeriod: '2025-01-01 ~ 2025-12-31',
        location: '서울 강남구 (온라인 병행)',
        requirements: [
          '기업등록증',
          '사업계획서',
          '재무제표',
          '기술특허 증명서'
        ],
        selectionProcess: [
          '온라인 지원',
          '서류심사',
          'IR 피칭',
          'Due Diligence',
          '최종 선정'
        ],
        mentors: ['글로벌 투자자', '해외진출 전문가', '기업 임원진'],
        successStories: [
          {
            company: '핀테크코리아',
            achievement: '싱가포르 진출 성공',
            funding: '50억원'
          }
        ],
        contactInfo: {
          email: 'kglobal@mss.go.kr',
          website: 'https://k-global.go.kr'
        },
        tags: ['글로벌 진출', '대규모 투자', '정부 지원', '기술 혁신'],
        rating: 4.8,
        reviews: 156,
        image: '🌍'
      },
      {
        id: '3',
        title: '전주공고 동문 창업 지원 프로그램',
        type: 'mentoring',
        organizer: '전주공업고등학교 동문회',
        description: '전주공고 졸업생 및 재학생을 위한 특별 창업 멘토링 프로그램입니다. 성공한 동문 선배들의 1:1 멘토링을 받을 수 있습니다.',
        eligibility: [
          '전주공고 졸업생 및 재학생',
          '창업 아이디어 보유자',
          '기술창업 분야'
        ],
        benefits: [
          '동문 선배 1:1 멘토링',
          '창업 초기자금 지원',
          '동문 네트워크 활용',
          '선후배 협업 기회'
        ],
        funding: {
          min: '500만원',
          max: '2,000만원',
          type: '무상지원',
          equity: '0%'
        },
        duration: '3개월',
        applicationDeadline: '2024-10-25',
        programPeriod: '2024-11-01 ~ 2025-01-31',
        location: '전주공업고등학교',
        requirements: [
          '전주공고 재학 또는 졸업 증명',
          '창업 아이디어 제안서',
          '간단한 자기소개서'
        ],
        selectionProcess: [
          '서류심사',
          '동문 면접',
          '아이디어 발표'
        ],
        mentors: ['김동문 (테크회사 CEO)', '박선배 (벤처투자자)', '이성공 (제조업 사장)'],
        successStories: [
          {
            company: '동문테크',
            achievement: '동문 네트워크로 첫 고객 확보',
            funding: '1억원'
          }
        ],
        contactInfo: {
          email: 'startup@jeonjutech.hs.kr',
          phone: '063-123-4567'
        },
        tags: ['동문네트워크', '멘토링', '전주공고', '기술창업'],
        rating: 4.9,
        reviews: 34,
        image: '🎓'
      }
    ];
  };

  const getDemoIdeas = (): StartupIdea[] => {
    return [
      {
        id: '1',
        title: '농업 IoT 스마트팜 솔루션',
        category: '농업기술',
        description: '전북지역 농가를 위한 IoT 기반 스마트팜 관리 시스템입니다. 센서를 통해 토양, 습도, 온도를 실시간 모니터링하고 최적의 농작물 재배 환경을 제공합니다.',
        targetMarket: '전북지역 중소 농가',
        businessModel: 'SaaS 구독 모델',
        competition: '기존 대기업 솔루션은 고가',
        uniqueValue: '지역 맞춤형 + 저비용 솔루션',
        stage: 'mvp',
        team: [
          {
            role: 'CEO/개발자',
            name: user?.name || '김농업',
            skills: ['IoT', 'Python', '농업지식']
          }
        ],
        fundingNeeded: '2억원',
        timeline: '1년 내 상용화',
        risks: ['농가 IT 수용성', '계절성 비즈니스'],
        createdAt: '2024-09-01',
        updatedAt: '2024-09-15'
      }
    ];
  };

  const getDemoMentors = (): Mentor[] => {
    return [
      {
        id: '1',
        name: '김창업',
        title: 'CEO',
        company: '성공스타트업',
        expertise: ['기술창업', '팀빌딩', '투자유치', '사업전략'],
        experience: '15년차 연쇄창업가',
        achievements: [
          '3개 스타트업 성공 EXIT',
          '누적 투자유치 100억원',
          '창업멘토링 200건 이상'
        ],
        availableHours: ['14:00-16:00', '19:00-21:00'],
        rating: 4.9,
        totalSessions: 234,
        bio: '전주공고 92년 졸업생으로, IT 분야에서 3번의 성공적인 창업을 경험했습니다. 후배들의 창업을 적극적으로 지원하고 있습니다.',
        contactInfo: {
          email: 'kim.startup@example.com',
          linkedin: 'linkedin.com/in/kimstartup'
        },
        profileImage: '👨‍💼',
        isAvailable: true
      },
      {
        id: '2',
        name: '박투자',
        title: '투자심사역',
        company: '벤처캐피털',
        expertise: ['투자심사', '사업계획', '재무분석', 'IR피칭'],
        experience: '10년차 벤처투자 전문가',
        achievements: [
          '50개 스타트업 투자 심사',
          '평균 투자 성공률 70%',
          '업계 인정 투자 전문가'
        ],
        availableHours: ['10:00-12:00', '15:00-17:00'],
        rating: 4.7,
        totalSessions: 145,
        bio: '투자 관점에서 스타트업의 성장 가능성을 분석하고 조언을 제공합니다.',
        contactInfo: {
          email: 'park.invest@vc.com'
        },
        profileImage: '💰',
        isAvailable: true
      }
    ];
  };

  const getTypeBadge = (type: string) => {
    const styles = {
      funding: 'bg-green-100 text-green-800',
      incubator: 'bg-blue-100 text-blue-800',
      accelerator: 'bg-purple-100 text-purple-800',
      mentoring: 'bg-orange-100 text-orange-800',
      education: 'bg-yellow-100 text-yellow-800',
      competition: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      funding: '펀딩',
      incubator: '인큐베이터',
      accelerator: '액셀러레이터',
      mentoring: '멘토링',
      education: '교육',
      competition: '경진대회'
    };

    return (
      <Badge className={styles[type as keyof typeof styles]}>
        {labels[type as keyof typeof labels]}
      </Badge>
    );
  };

  const getStageBadge = (stage: string) => {
    const styles = {
      idea: 'bg-gray-100 text-gray-800',
      mvp: 'bg-blue-100 text-blue-800',
      prototype: 'bg-yellow-100 text-yellow-800',
      pilot: 'bg-orange-100 text-orange-800',
      launch: 'bg-green-100 text-green-800'
    };
    
    const labels = {
      idea: '아이디어',
      mvp: 'MVP',
      prototype: '프로토타입',
      pilot: '파일럿',
      launch: '런칭'
    };

    return (
      <Badge className={styles[stage as keyof typeof styles]}>
        {labels[stage as keyof typeof labels]}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="startup-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">창업 지원</h1>
              <p className="text-gray-600 mt-2">
                창업 아이디어부터 투자유치까지, 창업의 모든 단계를 지원합니다
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <Rocket className="w-4 h-4 mr-1" />
                {programs.length}개 프로그램
              </Badge>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="창업 프로그램, 기관명으로 검색"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-startup-search"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="프로그램 유형" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 유형</SelectItem>
                  <SelectItem value="funding">펀딩</SelectItem>
                  <SelectItem value="incubator">인큐베이터</SelectItem>
                  <SelectItem value="accelerator">액셀러레이터</SelectItem>
                  <SelectItem value="mentoring">멘토링</SelectItem>
                  <SelectItem value="education">교육</SelectItem>
                  <SelectItem value="competition">경진대회</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedStage} onValueChange={setSelectedStage}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="단계" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 단계</SelectItem>
                  <SelectItem value="idea">아이디어</SelectItem>
                  <SelectItem value="mvp">MVP</SelectItem>
                  <SelectItem value="prototype">프로토타입</SelectItem>
                  <SelectItem value="launch">런칭</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="deadline">마감일순</SelectItem>
                  <SelectItem value="funding">지원금순</SelectItem>
                  <SelectItem value="rating">평점순</SelectItem>
                  <SelectItem value="popularity">인기순</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="programs" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="programs">지원 프로그램</TabsTrigger>
            <TabsTrigger value="ideas">내 아이디어</TabsTrigger>
            <TabsTrigger value="mentors">멘토 찾기</TabsTrigger>
            <TabsTrigger value="resources">창업 자료</TabsTrigger>
          </TabsList>

          <TabsContent value="programs">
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
                {programs.map((program) => (
                  <Card key={program.id} className="hover:shadow-lg transition-shadow" data-testid={`program-${program.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <span className="text-3xl">{program.image}</span>
                            <div className="flex items-center space-x-2">
                              {getTypeBadge(program.type)}
                              <Badge variant="outline">
                                <Calendar className="w-3 h-3 mr-1" />
                                {program.duration}
                              </Badge>
                            </div>
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-900 mb-2">
                            {program.title}
                          </h3>
                          
                          <p className="text-gray-600 mb-2">{program.organizer}</p>
                          
                          <p className="text-gray-600 mb-4 line-clamp-2">{program.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {program.funding.min} - {program.funding.max}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              마감: {program.applicationDeadline}
                            </div>
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {program.location}
                            </div>
                            <div className="flex items-center">
                              <Star className="w-4 h-4 mr-1" />
                              {program.rating} ({program.reviews}개)
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {program.tags.slice(0, 6).map((tag, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <h4 className="font-semibold mb-2">주요 혜택</h4>
                              <ul className="space-y-1">
                                {program.benefits.slice(0, 3).map((benefit, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                                    {benefit}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">지원 자격</h4>
                              <ul className="space-y-1">
                                {program.eligibility.slice(0, 3).map((req, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <Target className="w-3 h-3 mr-1 text-blue-500" />
                                    {req}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">성공 사례</h4>
                              <ul className="space-y-1">
                                {program.successStories.slice(0, 2).map((story, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <Award className="w-3 h-3 mr-1 text-purple-500" />
                                    <span className="truncate">{story.company}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-3 ml-6">
                          <div className="text-right">
                            <div className="text-sm text-gray-500">지원 규모</div>
                            <div className="text-lg font-bold text-green-600">
                              {program.funding.max}
                            </div>
                            <div className="text-xs text-gray-500">
                              {program.funding.type}
                            </div>
                          </div>

                          <div className="flex flex-col space-y-2">
                            {program.contactInfo.website && (
                              <Button size="sm" variant="outline" asChild>
                                <a href={program.contactInfo.website} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="w-4 h-4 mr-1" />
                                  상세보기
                                </a>
                              </Button>
                            )}
                            
                            <Button 
                              size="sm"
                              onClick={() => applyToProgram(program.id)}
                              disabled={program.isApplied}
                              data-testid={`button-apply-${program.id}`}
                            >
                              {program.isApplied ? (
                                <>
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  신청완료
                                </>
                              ) : (
                                '지원하기'
                              )}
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

          <TabsContent value="ideas" className="space-y-6">
            <Card data-testid="create-idea-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Plus className="w-5 h-5 mr-2" />
                  새 창업 아이디어 등록
                </CardTitle>
                <CardDescription>
                  창업 아이디어를 체계적으로 정리하고 관리하세요
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="아이디어 제목"
                    value={newIdeaTitle}
                    onChange={(e) => setNewIdeaTitle(e.target.value)}
                    data-testid="input-idea-title"
                  />
                  <Select value={newIdeaCategory} onValueChange={setNewIdeaCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="카테고리 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tech">IT/기술</SelectItem>
                      <SelectItem value="agriculture">농업</SelectItem>
                      <SelectItem value="health">헬스케어</SelectItem>
                      <SelectItem value="education">교육</SelectItem>
                      <SelectItem value="service">서비스</SelectItem>
                      <SelectItem value="manufacturing">제조업</SelectItem>
                      <SelectItem value="other">기타</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Textarea
                  placeholder="아이디어에 대해 자세히 설명해주세요"
                  rows={4}
                  value={newIdeaDescription}
                  onChange={(e) => setNewIdeaDescription(e.target.value)}
                  data-testid="textarea-idea-description"
                />
                
                <Button 
                  onClick={createIdea} 
                  className="w-full"
                  data-testid="button-create-idea"
                >
                  아이디어 등록
                </Button>
              </CardContent>
            </Card>

            <div className="space-y-4">
              {ideas.map((idea) => (
                <Card key={idea.id} className="hover:shadow-md transition-shadow" data-testid={`idea-${idea.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold">{idea.title}</h3>
                          {getStageBadge(idea.stage)}
                          <Badge variant="outline">{idea.category}</Badge>
                        </div>
                        
                        <p className="text-gray-600 mb-4">{idea.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                          <div>
                            <span className="font-semibold">타겟 시장:</span>
                            <p>{idea.targetMarket}</p>
                          </div>
                          <div>
                            <span className="font-semibold">비즈니스 모델:</span>
                            <p>{idea.businessModel}</p>
                          </div>
                          <div>
                            <span className="font-semibold">필요 자금:</span>
                            <p>{idea.fundingNeeded}</p>
                          </div>
                        </div>

                        <div className="mt-4">
                          <span className="font-semibold text-sm">팀:</span>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {idea.team.map((member, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {member.role}: {member.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col space-y-2 ml-6">
                        <Button size="sm" data-testid={`button-edit-idea-${idea.id}`}>
                          편집
                        </Button>
                        <Button size="sm" variant="outline">
                          <FileText className="w-4 h-4 mr-1" />
                          사업계획서
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="mentors">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mentors.map((mentor) => (
                <Card key={mentor.id} className="hover:shadow-lg transition-shadow" data-testid={`mentor-${mentor.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl">
                        {mentor.profileImage || '👨‍💼'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{mentor.name}</h3>
                        <p className="text-sm text-gray-600">{mentor.title}</p>
                        <p className="text-sm text-gray-600">{mentor.company}</p>
                        <div className="flex items-center space-x-1 mt-1">
                          <div className="flex text-yellow-400">
                            {'★'.repeat(Math.floor(mentor.rating))}
                          </div>
                          <span className="text-sm text-gray-600">
                            {mentor.rating} ({mentor.totalSessions}회)
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mb-4 line-clamp-3">{mentor.bio}</p>

                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium mb-2">전문 분야</p>
                        <div className="flex flex-wrap gap-1">
                          {mentor.expertise.slice(0, 4).map((skill, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium mb-2">주요 성과</p>
                        <ul className="space-y-1">
                          {mentor.achievements.slice(0, 2).map((achievement, idx) => (
                            <li key={idx} className="flex items-center text-xs text-gray-600">
                              <Award className="w-3 h-3 mr-1 text-yellow-500" />
                              {achievement}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className={`text-xs ${mentor.isAvailable ? 'text-green-600' : 'text-red-600'}`}>
                          {mentor.isAvailable ? '상담 가능' : '상담 불가'}
                        </span>
                        <Button 
                          size="sm"
                          disabled={!mentor.isAvailable}
                          data-testid={`button-mentor-${mentor.id}`}
                        >
                          멘토링 신청
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="resources">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Book className="w-5 h-5 mr-2" />
                    창업 가이드북
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    창업 준비부터 사업 운영까지의 단계별 가이드
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    다운로드
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    사업계획서 템플릿
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    투자유치를 위한 전문적인 사업계획서 템플릿
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    다운로드
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    시장 분석 도구
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    시장 규모 및 경쟁 분석을 위한 도구와 자료
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    바로가기
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}