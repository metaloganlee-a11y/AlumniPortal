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
  BookOpen, 
  Clock,
  MapPin,
  DollarSign,
  Users,
  Star,
  Calendar,
  Award,
  GraduationCap,
  Building2,
  Laptop,
  FileText,
  TrendingUp,
  Filter,
  Search,
  ExternalLink
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface EducationProgram {
  id: string;
  title: string;
  provider: string;
  providerType: 'university' | 'government' | 'private' | 'online';
  category: string;
  description: string;
  duration: string;
  schedule: string;
  cost: string;
  location: string;
  capacity: number;
  enrolled: number;
  rating: number;
  reviews: number;
  requirements: string[];
  benefits: string[];
  curriculum: string[];
  instructors: string[];
  startDate: string;
  endDate: string;
  applicationDeadline: string;
  isOnline: boolean;
  certification?: string;
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  image?: string;
  url?: string;
}

export default function EducationPage() {
  const { user } = useAuth();
  const [programs, setPrograms] = useState<EducationProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProvider, setSelectedProvider] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');

  useEffect(() => {
    fetchEducationPrograms();
  }, [searchQuery, selectedCategory, selectedProvider, selectedDifficulty, sortBy]);

  const fetchEducationPrograms = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        q: searchQuery,
        category: selectedCategory,
        provider: selectedProvider,
        difficulty: selectedDifficulty,
        sort: sortBy,
        limit: '20'
      });

      const res = await apiRequest('GET', `/api/education?${params}`);
      const data = await res.json();
      setPrograms(data.programs || getDemoPrograms());
    } catch (error) {
      console.error('Failed to fetch education programs:', error);
      setPrograms(getDemoPrograms());
    } finally {
      setLoading(false);
    }
  };

  const applyToProgram = async (programId: string) => {
    try {
      await apiRequest('POST', `/api/education/${programId}/apply`);
      // 성공 메시지 표시 또는 상태 업데이트
    } catch (error) {
      console.error('Failed to apply to program:', error);
    }
  };

  const getDemoPrograms = (): EducationProgram[] => {
    return [
      {
        id: '1',
        title: '전북대학교 AI·빅데이터 전문 인력 양성 과정',
        provider: '전북대학교 평생 교육원',
        providerType: 'university',
        category: 'programming',
        description: 'AI와 빅데이터 분야의 전문 인력 양성을 위한 6개월 집중 교육 과정입니다. Python, 머신러닝, 딥러닝, 데이터 분석 등의 실무 기술을 습득할 수 있습니다.',
        duration: '6개월 (480시간)',
        schedule: '평일 오후 7-10시',
        cost: '무료 (전북도 지원)',
        location: '전북대학교 IT정보과학대학',
        capacity: 30,
        enrolled: 23,
        rating: 4.8,
        reviews: 67,
        requirements: ['고등학교 졸업 이상', '기초 컴퓨터 활용 능력', '전북도 거주자 우선'],
        benefits: ['수료증 발급', '취업 연계 지원', '프로젝트 포트폴리오 제작', '전문가 멘토링'],
        curriculum: ['Python 기초', '데이터 수집 및 전처리', '머신러닝 알고리즘', '딥러닝 실습', '빅데이터 분석', '프로젝트 수행'],
        instructors: ['김AI교수 (전북대)', '박데이터박사 (네이버)', '이머신러닝 (삼성전자)'],
        startDate: '2024-10-15',
        endDate: '2025-04-15',
        applicationDeadline: '2024-10-01',
        isOnline: false,
        certification: '전북대학교 AI·빅데이터 전문가 수료증',
        tags: ['AI', '빅데이터', 'Python', '머신러닝', '취업연계'],
        difficulty: 'intermediate',
        image: '🤖',
        url: 'https://jbnu.ac.kr/lifelong'
      },
      {
        id: '2',
        title: '전라북도 창업아카데미 스타트업 과정',
        provider: '전라북도 창업진흥원',
        providerType: 'government',
        category: 'business',
        description: '성공적인 창업을 위한 실전 노하우와 창업 생태계 이해를 돕는 3개월 과정입니다. 아이디어 발굴부터 사업계획 수립, 투자유치까지 전 과정을 다룹니다.',
        duration: '3개월 (120시간)',
        schedule: '토요일 오전 9시-오후 6시',
        cost: '50만원 (수료 시 30만원 환급)',
        location: '전북창업진흥원 (전주혁신도시)',
        capacity: 25,
        enrolled: 18,
        rating: 4.6,
        reviews: 43,
        requirements: ['만 18세 이상', '창업 의지가 있는 자', '전 과정 참여 가능자'],
        benefits: ['창업 멘토링', '투자자 네트워킹', '사업계획서 작성 지원', '창업자금 연계'],
        curriculum: ['창업 기초이론', '시장분석 및 아이디어 검증', '사업모델 설계', '마케팅 전략', '재무계획', '투자유치 전략'],
        instructors: ['성공창업대표', '벤처캐피털리스트', '마케팅전문가'],
        startDate: '2024-10-05',
        endDate: '2024-12-28',
        applicationDeadline: '2024-09-25',
        isOnline: false,
        certification: '전라북도 창업아카데미 수료증',
        tags: ['창업', '스타트업', '사업계획', '투자유치', '창업지원금'],
        difficulty: 'beginner',
        image: '🚀',
        url: 'https://jbtp.or.kr'
      },
      {
        id: '3',
        title: '웹 개발 풀스택 부트캠프',
        provider: '코드아카데미 전주',
        providerType: 'private',
        category: 'programming',
        description: '실무 중심의 웹 개발 교육으로 프론트엔드부터 백엔드까지 전 영역을 다루는 집중 과정입니다. 실제 프로젝트를 통해 포트폴리오를 완성합니다.',
        duration: '4개월 (640시간)',
        schedule: '평일 오전 9시-오후 6시',
        cost: '300만원 (분할납부 가능)',
        location: '전주시 완산구 교육센터',
        capacity: 20,
        enrolled: 15,
        rating: 4.9,
        reviews: 128,
        requirements: ['컴퓨터 기초 활용 가능', '프로그래밍 관심자', '취업 의지 강함'],
        benefits: ['100% 실무 프로젝트', '취업 지원', '포트폴리오 완성', '현직자 멘토링'],
        curriculum: ['HTML/CSS/JavaScript', 'React.js', 'Node.js', 'Database', 'Git/GitHub', '배포 및 운영'],
        instructors: ['현직 개발자 5명', '테크리드 2명'],
        startDate: '2024-09-30',
        endDate: '2025-01-30',
        applicationDeadline: '2024-09-25',
        isOnline: false,
        certification: '웹개발 풀스택 수료증',
        tags: ['웹개발', 'JavaScript', 'React', 'Node.js', '취업보장'],
        difficulty: 'beginner',
        image: '💻',
        url: 'https://codeacademy-jeonju.com'
      },
      {
        id: '4',
        title: '디지털 마케팅 전문가 과정',
        provider: '전북테크노파크 교육센터',
        providerType: 'government',
        category: 'marketing',
        description: 'SNS 마케팅, 검색엔진 최적화, 데이터 분석을 통한 디지털 마케팅 전문가 양성 과정입니다.',
        duration: '2개월 (160시간)',
        schedule: '평일 오후 7-10시',
        cost: '무료 (고용노동부 지원)',
        location: '전북테크노파크 (전주)',
        capacity: 30,
        enrolled: 26,
        rating: 4.4,
        reviews: 89,
        requirements: ['마케팅 분야 관심자', '기본적인 컴퓨터 활용'],
        benefits: ['Google Ads 자격증 지원', '실제 브랜드 프로젝트', '취업 연계'],
        curriculum: ['디지털마케팅 기초', 'Google Ads', 'Facebook 광고', 'SEO/SEM', '데이터분석', '캠페인 기획'],
        instructors: ['디지털마케팅 전문가', '현직 마케터'],
        startDate: '2024-10-07',
        endDate: '2024-12-06',
        applicationDeadline: '2024-09-30',
        isOnline: true,
        certification: 'Google Ads 자격증 + 수료증',
        tags: ['디지털마케팅', 'Google Ads', 'SNS마케팅', 'SEO', '무료교육'],
        difficulty: 'beginner',
        image: '📱',
        url: 'https://jbtp.or.kr/education'
      }
    ];
  };

  const getProviderBadge = (type: string) => {
    const styles = {
      university: 'bg-blue-100 text-blue-800',
      government: 'bg-green-100 text-green-800',
      private: 'bg-purple-100 text-purple-800',
      online: 'bg-orange-100 text-orange-800'
    };

    const labels = {
      university: '대학',
      government: '정부 지원',
      private: '사설기관',
      online: '온라인'
    };

    return (
      <Badge className={styles[type as keyof typeof styles]}>
        {labels[type as keyof typeof labels]}
      </Badge>
    );
  };

  const getDifficultyBadge = (difficulty: string) => {
    const styles = {
      beginner: 'bg-green-100 text-green-800',
      intermediate: 'bg-yellow-100 text-yellow-800',
      advanced: 'bg-red-100 text-red-800'
    };

    const labels = {
      beginner: '초급',
      intermediate: '중급',
      advanced: '고급'
    };

    return (
      <Badge className={styles[difficulty as keyof typeof styles]}>
        {labels[difficulty as keyof typeof labels]}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="education-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">평생 교육 프로그램</h1>
              <p className="text-gray-600 mt-2">
                전북지역 대학과 기관의 다양한 교육 프로그램을 찾아보세요
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <BookOpen className="w-4 h-4 mr-1" />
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
                  placeholder="교육 프로그램명, 기관명으로 검색"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-program-search"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="분야" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 분야</SelectItem>
                  <SelectItem value="programming">프로그래밍</SelectItem>
                  <SelectItem value="design">디자인</SelectItem>
                  <SelectItem value="business">창업/경영</SelectItem>
                  <SelectItem value="marketing">마케팅</SelectItem>
                  <SelectItem value="language">외국어</SelectItem>
                  <SelectItem value="certificate">자격증</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="기관" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="university">대학</SelectItem>
                  <SelectItem value="government">정부 지원</SelectItem>
                  <SelectItem value="private">사설기관</SelectItem>
                  <SelectItem value="online">온라인</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="난이도" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="beginner">초급</SelectItem>
                  <SelectItem value="intermediate">중급</SelectItem>
                  <SelectItem value="advanced">고급</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity">인기순</SelectItem>
                  <SelectItem value="rating">평점순</SelectItem>
                  <SelectItem value="startDate">시작일순</SelectItem>
                  <SelectItem value="deadline">마감일순</SelectItem>
                  <SelectItem value="cost">비용순</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="programs" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="programs">전체 프로그램</TabsTrigger>
            <TabsTrigger value="enrolled">신청한 프로그램</TabsTrigger>
            <TabsTrigger value="recommended">추천 프로그램</TabsTrigger>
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
                              {getProviderBadge(program.providerType)}
                              {getDifficultyBadge(program.difficulty)}
                              {program.isOnline && (
                                <Badge variant="outline">
                                  <Laptop className="w-3 h-3 mr-1" />
                                  온라인
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-900 mb-2">
                            {program.title}
                          </h3>
                          
                          <p className="text-gray-600 mb-2">{program.provider}</p>
                          
                          <p className="text-gray-600 mb-4 line-clamp-2">{program.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {program.duration}
                            </div>
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {program.location}
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {program.cost}
                            </div>
                            <div className="flex items-center">
                              <Users className="w-4 h-4 mr-1" />
                              {program.enrolled}/{program.capacity}명
                            </div>
                          </div>

                          <div className="flex items-center space-x-4 mb-4">
                            <div className="flex items-center">
                              <div className="flex text-yellow-400">
                                {'★'.repeat(Math.floor(program.rating))}
                              </div>
                              <span className="text-sm text-gray-600 ml-1">
                                {program.rating} ({program.reviews}개 리뷰)
                              </span>
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <Calendar className="w-4 h-4 mr-1" />
                              시작일: {program.startDate}
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <Calendar className="w-4 h-4 mr-1" />
                              마감: {program.applicationDeadline}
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
                                    <Award className="w-3 h-3 mr-1 text-green-500" />
                                    {benefit}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">수강 요건</h4>
                              <ul className="space-y-1">
                                {program.requirements.slice(0, 3).map((req, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <FileText className="w-3 h-3 mr-1 text-blue-500" />
                                    {req}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">주요 커리큘럼</h4>
                              <ul className="space-y-1">
                                {program.curriculum.slice(0, 3).map((item, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <BookOpen className="w-3 h-3 mr-1 text-purple-500" />
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-3 ml-6">
                          <div className="text-right">
                            <div className="text-sm text-gray-500">수강료</div>
                            <div className="text-lg font-bold text-blue-600">
                              {program.cost}
                            </div>
                          </div>

                          <div className="flex flex-col space-y-2">
                            {program.url && (
                              <Button size="sm" variant="outline" asChild>
                                <a href={program.url} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="w-4 h-4 mr-1" />
                                  상세보기
                                </a>
                              </Button>
                            )}
                            
                            <Button 
                              size="sm"
                              onClick={() => applyToProgram(program.id)}
                              disabled={program.enrolled >= program.capacity}
                              data-testid={`button-apply-${program.id}`}
                            >
                              {program.enrolled >= program.capacity ? '마감' : '신청하기'}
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

          <TabsContent value="enrolled">
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">신청한 프로그램</h3>
              <p className="text-gray-600">현재 신청한 교육 프로그램이 없습니다.</p>
            </div>
          </TabsContent>

          <TabsContent value="recommended">
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">추천 프로그램</h3>
              <p className="text-gray-600">프로필 정보를 바탕으로 맞춤 교육 프로그램을 추천해드립니다.</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}