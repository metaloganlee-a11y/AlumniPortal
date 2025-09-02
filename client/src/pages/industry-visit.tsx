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
  Factory, 
  Calendar,
  Clock,
  Users,
  MapPin,
  Building2,
  Star,
  CheckCircle,
  AlertTriangle,
  Phone,
  Mail,
  Bus,
  DollarSign,
  Award,
  Target,
  Plus,
  Search,
  Filter,
  Eye,
  BookOpen,
  Lightbulb
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface IndustryVisit {
  id: string;
  title: string;
  company: string;
  industry: string;
  description: string;
  visitDate: string;
  duration: string;
  schedule: {
    time: string;
    activity: string;
    location?: string;
  }[];
  maxParticipants: number;
  currentParticipants: number;
  location: {
    address: string;
    city: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  transportation: {
    provided: boolean;
    meetingPoint?: string;
    departureTime?: string;
  };
  highlights: string[];
  requirements: string[];
  whatToExpect: string[];
  companyInfo: {
    founded: string;
    employees: string;
    revenue?: string;
    description: string;
    website?: string;
  };
  contactPerson: {
    name: string;
    title: string;
    email: string;
    phone?: string;
  };
  registrationDeadline: string;
  cost: string;
  benefits: string[];
  tags: string[];
  rating?: number;
  reviews?: number;
  isRegistered?: boolean;
  photos?: string[];
  difficulty: 'easy' | 'moderate' | 'advanced';
}

interface VisitRegistration {
  id: string;
  visitId: string;
  visitTitle: string;
  company: string;
  visitDate: string;
  status: 'registered' | 'confirmed' | 'completed' | 'cancelled';
  registrationDate: string;
  feedback?: {
    rating: number;
    comment: string;
    date: string;
  };
}

export default function IndustryVisitPage() {
  const { user } = useAuth();
  const [visits, setVisits] = useState<IndustryVisit[]>([]);
  const [registrations, setRegistrations] = useState<VisitRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    fetchIndustryVisits();
    fetchRegistrations();
  }, [searchQuery, selectedIndustry, selectedCity, selectedMonth, sortBy]);

  const fetchIndustryVisits = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        q: searchQuery,
        industry: selectedIndustry,
        city: selectedCity,
        month: selectedMonth,
        sort: sortBy,
        limit: '20'
      });

      const res = await apiRequest(`/api/industry-visits?${params}`, { method: 'GET' });
      const data = await res.json();
      setVisits(data.visits || getDemoVisits());
    } catch (error) {
      console.error('Failed to fetch industry visits:', error);
      setVisits(getDemoVisits());
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async () => {
    try {
      const res = await apiRequest('/api/visit-registrations', { method: 'GET' });
      const data = await res.json();
      setRegistrations(data.registrations || getDemoRegistrations());
    } catch (error) {
      console.error('Failed to fetch registrations:', error);
      setRegistrations(getDemoRegistrations());
    }
  };

  const registerForVisit = async (visitId: string) => {
    try {
      await apiRequest(`/api/industry-visits/${visitId}/register`, { method: 'POST' });
      setVisits(visits.map(visit => 
        visit.id === visitId 
          ? { ...visit, isRegistered: true, currentParticipants: visit.currentParticipants + 1 }
          : visit
      ));
      fetchRegistrations();
    } catch (error) {
      console.error('Failed to register for visit:', error);
    }
  };

  const getDemoVisits = (): IndustryVisit[] => {
    return [
      {
        id: '1',
        title: '현대자동차 전주공장 스마트팩토리 견학',
        company: '현대자동차',
        industry: '자동차',
        description: '현대자동차 전주공장에서 운영 중인 최첨단 스마트팩토리를 견학하고, 자동화 생산라인과 품질관리 시스템을 직접 체험할 수 있는 기회입니다. 자동차 제조업의 미래를 엿볼 수 있습니다.',
        visitDate: '2024-10-25',
        duration: '4시간 (09:00-13:00)',
        schedule: [
          { time: '09:00', activity: '공장 입구 집합 및 안전교육', location: '방문자센터' },
          { time: '09:30', activity: '회사 소개 및 공장 개요', location: '교육장' },
          { time: '10:00', activity: '차체 조립라인 견학', location: '1공장' },
          { time: '11:00', activity: '스마트 품질관리 시스템 체험', location: '품질센터' },
          { time: '12:00', activity: '임직원과의 Q&A 시간', location: '컨퍼런스룸' },
          { time: '12:30', activity: '기념품 증정 및 마무리', location: '방문자센터' }
        ],
        maxParticipants: 30,
        currentParticipants: 18,
        location: {
          address: '전북 전주시 완산구 산업단지길 123',
          city: '전주',
          coordinates: { lat: 35.8242, lng: 127.1480 }
        },
        transportation: {
          provided: true,
          meetingPoint: '전주공업고등학교 정문',
          departureTime: '08:30'
        },
        highlights: [
          '세계 최고 수준의 자동화 생산라인 체험',
          'AI 기반 품질관리 시스템 견학',
          '친환경 생산 공정 소개',
          '현직 엔지니어와의 멘토링 시간'
        ],
        requirements: [
          '안전화 착용 (대여 가능)',
          '신분증 지참',
          '사진 촬영 금지 구역 준수',
          '안전 수칙 준수 필수'
        ],
        whatToExpect: [
          '자동차 제조 전 과정 이해',
          '첨단 기술 적용 사례 학습',
          '제조업 진로 탐색 기회',
          '현직자 네트워킹'
        ],
        companyInfo: {
          founded: '1967년',
          employees: '75,000명',
          revenue: '105조원 (2023)',
          description: '세계적인 자동차 제조업체로 혁신적인 기술과 친환경 솔루션을 선도하고 있습니다.',
          website: 'https://www.hyundai.com'
        },
        contactPerson: {
          name: '김현대',
          title: '인재개발팀 과장',
          email: 'kim.hyundai@hyundai.com',
          phone: '063-123-4567'
        },
        registrationDeadline: '2024-10-20',
        cost: '무료 (교통비 지원)',
        benefits: [
          '현대자동차 기념품 증정',
          '견학 수료증 발급',
          '인턴십 지원 시 가산점',
          '진로 상담 기회 제공'
        ],
        tags: ['제조업', '스마트팩토리', '자동차', '전주', 'AI', '자동화'],
        rating: 4.8,
        reviews: 124,
        difficulty: 'moderate',
        photos: ['🏭', '🚗', '🤖']
      },
      {
        id: '2',
        title: 'LG전자 창원 R&D 센터 혁신기술 체험',
        company: 'LG전자',
        industry: '전자',
        description: 'LG전자의 최신 R&D 센터에서 진행되는 혁신적인 연구개발 과정을 체험하고, AI, IoT, 로봇 기술의 실제 적용 사례를 확인할 수 있는 특별한 기회입니다.',
        visitDate: '2024-11-08',
        duration: '5시간 (10:00-15:00)',
        schedule: [
          { time: '10:00', activity: 'R&D 센터 소개', location: 'Innovation Hall' },
          { time: '10:30', activity: 'AI 연구소 견학', location: 'AI Lab' },
          { time: '11:30', activity: 'IoT 제품 체험', location: 'IoT Center' },
          { time: '13:00', activity: '점심 (구내식당)', location: '구내식당' },
          { time: '14:00', activity: '로봇 기술 데모', location: 'Robot Lab' },
          { time: '14:30', activity: '연구원과의 대화', location: '세미나실' }
        ],
        maxParticipants: 25,
        currentParticipants: 12,
        location: {
          address: '경남 창원시 성산구 중앙대로 123',
          city: '창원',
          coordinates: { lat: 35.2281, lng: 128.6811 }
        },
        transportation: {
          provided: true,
          meetingPoint: '전주역 KTX 대합실',
          departureTime: '07:30'
        },
        highlights: [
          '최첨단 AI 연구 개발 현장',
          'IoT 가전제품 체험존',
          '차세대 로봇 기술 시연',
          '연구원 멘토링 프로그램'
        ],
        requirements: [
          '보안 서약서 작성',
          '신분증 지참',
          '개인 노트북 지참 권장',
          '사진 촬영 제한 구역 준수'
        ],
        whatToExpect: [
          '최신 기술 트렌드 파악',
          'R&D 직무 이해',
          '기술 혁신 과정 체험',
          '전자업계 진로 탐색'
        ],
        companyInfo: {
          founded: '1958년',
          employees: '74,000명',
          revenue: '63조원 (2023)',
          description: '글로벌 전자 및 가전 제품 선도 기업으로 혁신적인 기술로 더 나은 삶을 만들어갑니다.',
          website: 'https://www.lg.com'
        },
        contactPerson: {
          name: '박혁신',
          title: '기술인재개발팀 차장',
          email: 'park.innovation@lge.com',
          phone: '055-123-5678'
        },
        registrationDeadline: '2024-11-03',
        cost: '3만원 (교통비 및 식대 포함)',
        benefits: [
          'LG전자 굿즈 패키지',
          '기술 체험 수료증',
          'R&D 인턴십 정보 제공',
          '기술 멘토 연결'
        ],
        tags: ['전자', 'R&D', 'AI', 'IoT', '로봇', '혁신기술'],
        rating: 4.7,
        reviews: 89,
        difficulty: 'advanced'
      },
      {
        id: '3',
        title: '전북바이오융합산업진흥원 바이오 벤처 투어',
        company: '전북바이오융합산업진흥원',
        industry: '바이오',
        description: '전북의 바이오 산업 허브에서 다양한 바이오 벤처기업들을 둘러보고, 바이오 기술의 현재와 미래를 체험할 수 있는 프로그램입니다. 헬스케어, 의료기기, 바이오소재 분야의 혁신을 경험해보세요.',
        visitDate: '2024-11-15',
        duration: '6시간 (09:00-15:00)',
        schedule: [
          { time: '09:00', activity: '바이오진흥원 개요 소개', location: '컨퍼런스홀' },
          { time: '09:30', activity: '바이오 기업 A 견학', location: '인큐베이터 A동' },
          { time: '10:30', activity: '바이오 기업 B 견학', location: '인큐베이터 B동' },
          { time: '11:30', activity: '바이오랩 체험', location: '공용연구실' },
          { time: '12:30', activity: '점심 및 네트워킹', location: '카페테리아' },
          { time: '13:30', activity: '바이오 창업 특강', location: '세미나실' },
          { time: '14:30', activity: '진로 상담 및 마무리', location: '상담실' }
        ],
        maxParticipants: 20,
        currentParticipants: 8,
        location: {
          address: '전북 정읍시 첨단과학산업단지 바이오로 111',
          city: '정읍',
          coordinates: { lat: 35.5697, lng: 126.8660 }
        },
        transportation: {
          provided: true,
          meetingPoint: '전주시외버스터미널',
          departureTime: '08:00'
        },
        highlights: [
          '바이오 벤처 생태계 이해',
          '실제 바이오랩 실험 체험',
          '바이오 창업가 멘토링',
          '최신 의료기기 데모'
        ],
        requirements: [
          '실험복 착용 (제공)',
          '안전 교육 이수',
          '알레르기 등 건강 상태 신고',
          '실험 안전 수칙 준수'
        ],
        whatToExpect: [
          '바이오 산업 전반 이해',
          '바이오 기술 실습 경험',
          '창업 및 진로 정보',
          '바이오 네트워크 구축'
        ],
        companyInfo: {
          founded: '2010년',
          employees: '150명',
          description: '전북의 바이오 산업 발전을 선도하는 공공기관으로 바이오 기업 육성과 지원을 담당합니다.',
          website: 'https://www.jbbiovalley.org'
        },
        contactPerson: {
          name: '최바이오',
          title: '산학협력팀 팀장',
          email: 'choi.bio@jbbiovalley.org',
          phone: '063-570-5000'
        },
        registrationDeadline: '2024-11-10',
        cost: '2만원 (교통비 및 실험재료비)',
        benefits: [
          '바이오랩 체험 수료증',
          '바이오 기업 채용 정보',
          '인턴십 연계 프로그램',
          '바이오 산업 리포트 제공'
        ],
        tags: ['바이오', '벤처', '헬스케어', '의료기기', '창업', '정읍'],
        rating: 4.5,
        reviews: 34,
        difficulty: 'moderate'
      }
    ];
  };

  const getDemoRegistrations = (): VisitRegistration[] => {
    return [
      {
        id: '1',
        visitId: '1',
        visitTitle: '현대자동차 전주공장 스마트팩토리 견학',
        company: '현대자동차',
        visitDate: '2024-10-25',
        status: 'registered',
        registrationDate: '2024-09-20'
      }
    ];
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      registered: 'bg-blue-100 text-blue-800',
      confirmed: 'bg-green-100 text-green-800',
      completed: 'bg-purple-100 text-purple-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      registered: '신청완료',
      confirmed: '확정',
      completed: '참여완료',
      cancelled: '취소됨'
    };

    return (
      <Badge className={styles[status as keyof typeof styles]}>
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  const getDifficultyBadge = (difficulty: string) => {
    const styles = {
      easy: 'bg-green-100 text-green-800',
      moderate: 'bg-yellow-100 text-yellow-800',
      advanced: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      easy: '기초',
      moderate: '중급',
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
      <div className="bg-gray-50" data-testid="industry-visit-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">산업체 견학</h1>
              <p className="text-gray-600 mt-2">
                최첨단 기업을 직접 방문하여 실무를 체험하고 진로를 탐색하세요
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <Factory className="w-4 h-4 mr-1" />
                {visits.length}개 견학 프로그램
              </Badge>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="기업명, 산업분야로 검색"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-visit-search"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="산업분야" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 산업</SelectItem>
                  <SelectItem value="자동차">자동차</SelectItem>
                  <SelectItem value="전자">전자</SelectItem>
                  <SelectItem value="바이오">바이오</SelectItem>
                  <SelectItem value="IT">IT</SelectItem>
                  <SelectItem value="화학">화학</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="지역" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 지역</SelectItem>
                  <SelectItem value="전주">전주</SelectItem>
                  <SelectItem value="창원">창원</SelectItem>
                  <SelectItem value="정읍">정읍</SelectItem>
                  <SelectItem value="군산">군산</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="월" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="10">10월</SelectItem>
                  <SelectItem value="11">11월</SelectItem>
                  <SelectItem value="12">12월</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">날짜순</SelectItem>
                  <SelectItem value="deadline">마감순</SelectItem>
                  <SelectItem value="popularity">인기순</SelectItem>
                  <SelectItem value="distance">거리순</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upcoming">다가오는 견학</TabsTrigger>
            <TabsTrigger value="registered">신청한 견학</TabsTrigger>
            <TabsTrigger value="completed">참여완료</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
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
                {visits.map((visit) => (
                  <Card key={visit.id} className="hover:shadow-lg transition-shadow" data-testid={`visit-${visit.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <span className="text-3xl">🏭</span>
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary">{visit.industry}</Badge>
                              {getDifficultyBadge(visit.difficulty)}
                              <Badge variant="outline">
                                <Users className="w-3 h-3 mr-1" />
                                {visit.currentParticipants}/{visit.maxParticipants}
                              </Badge>
                            </div>
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-900 mb-2">
                            {visit.title}
                          </h3>
                          
                          <div className="flex items-center space-x-4 mb-2">
                            <span className="text-lg font-semibold text-blue-600">{visit.company}</span>
                            {visit.rating && (
                              <div className="flex items-center">
                                <div className="flex text-yellow-400">
                                  {'★'.repeat(Math.floor(visit.rating))}
                                </div>
                                <span className="text-sm text-gray-600 ml-1">
                                  {visit.rating} ({visit.reviews}개)
                                </span>
                              </div>
                            )}
                          </div>
                          
                          <p className="text-gray-600 mb-4 line-clamp-2">{visit.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              {visit.visitDate}
                            </div>
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {visit.duration}
                            </div>
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {visit.location.city}
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {visit.cost}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {visit.tags.slice(0, 6).map((tag, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <h4 className="font-semibold mb-2">주요 하이라이트</h4>
                              <ul className="space-y-1">
                                {visit.highlights.slice(0, 3).map((highlight, idx) => (
                                  <li key={idx} className="flex items-start text-gray-600">
                                    <Star className="w-3 h-3 mr-1 mt-0.5 text-yellow-500 flex-shrink-0" />
                                    {highlight}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">참가 혜택</h4>
                              <ul className="space-y-1">
                                {visit.benefits.slice(0, 3).map((benefit, idx) => (
                                  <li key={idx} className="flex items-start text-gray-600">
                                    <Award className="w-3 h-3 mr-1 mt-0.5 text-green-500 flex-shrink-0" />
                                    {benefit}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">준비사항</h4>
                              <ul className="space-y-1">
                                {visit.requirements.slice(0, 3).map((req, idx) => (
                                  <li key={idx} className="flex items-start text-gray-600">
                                    <CheckCircle className="w-3 h-3 mr-1 mt-0.5 text-blue-500 flex-shrink-0" />
                                    {req}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                            <h4 className="font-semibold mb-2 flex items-center">
                              <Bus className="w-4 h-4 mr-1" />
                              교통 안내
                            </h4>
                            <div className="text-sm text-gray-600">
                              {visit.transportation.provided ? (
                                <div>
                                  <p><strong>교통편 제공:</strong> 예</p>
                                  <p><strong>집합 장소:</strong> {visit.transportation.meetingPoint}</p>
                                  <p><strong>출발 시간:</strong> {visit.transportation.departureTime}</p>
                                </div>
                              ) : (
                                <p>개별적으로 현장 방문</p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-3 ml-6">
                          <div className="text-right">
                            <div className="text-sm text-gray-500">참가비</div>
                            <div className="text-lg font-bold text-blue-600">
                              {visit.cost}
                            </div>
                            <div className="text-xs text-gray-500">
                              마감: {visit.registrationDeadline}
                            </div>
                          </div>

                          <div className="text-right text-sm">
                            <div className="text-gray-500">신청 현황</div>
                            <div className="text-green-600 font-semibold">
                              {visit.currentParticipants}/{visit.maxParticipants}명
                            </div>
                            <div className="w-32 bg-gray-200 rounded-full h-2 mt-1">
                              <div 
                                className="bg-green-600 h-2 rounded-full"
                                style={{ width: `${(visit.currentParticipants / visit.maxParticipants) * 100}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="flex flex-col space-y-2">
                            <Button size="sm" variant="outline">
                              <Eye className="w-4 h-4 mr-1" />
                              상세보기
                            </Button>
                            
                            <Button 
                              size="sm"
                              onClick={() => registerForVisit(visit.id)}
                              disabled={visit.isRegistered || visit.currentParticipants >= visit.maxParticipants}
                              data-testid={`button-register-${visit.id}`}
                            >
                              {visit.isRegistered ? (
                                <>
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  신청완료
                                </>
                              ) : visit.currentParticipants >= visit.maxParticipants ? (
                                '마감'
                              ) : (
                                '신청하기'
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

          <TabsContent value="registered">
            <div className="space-y-4">
              {registrations.length > 0 ? (
                registrations.map((reg) => (
                  <Card key={reg.id} className="hover:shadow-md transition-shadow" data-testid={`registration-${reg.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold mb-2">{reg.visitTitle}</h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                            <span className="font-medium">{reg.company}</span>
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              {reg.visitDate}
                            </div>
                          </div>
                          <div className="text-sm text-gray-600">
                            신청일: {reg.registrationDate}
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 ml-6">
                          {getStatusBadge(reg.status)}
                          <Button size="sm" variant="outline">
                            상세보기
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12">
                  <Factory className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">신청한 견학이 없습니다</h3>
                  <p className="text-gray-600">관심있는 산업체 견학에 신청해보세요.</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="completed">
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">참여완료한 견학</h3>
              <p className="text-gray-600">참여를 완료한 견학 프로그램 기록이 표시됩니다.</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}