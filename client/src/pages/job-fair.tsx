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
  Calendar, 
  MapPin,
  Clock,
  Users,
  Building2,
  Briefcase,
  Star,
  ExternalLink,
  Filter,
  Search,
  BookmarkPlus,
  Bell,
  TrendingUp,
  Award,
  Target,
  Globe,
  Phone,
  Mail,
  CheckCircle
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface JobFair {
  id: string;
  title: string;
  organizer: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  venue: string;
  address: string;
  isOnline: boolean;
  onlineUrl?: string;
  registrationDeadline: string;
  participatingCompanies: Company[];
  targetJobSeekers: string[];
  industries: string[];
  expectedAttendees: number;
  registeredAttendees: number;
  entryFee: string;
  benefits: string[];
  schedule: {
    time: string;
    activity: string;
    location?: string;
  }[];
  requirements: string[];
  contactInfo: {
    email: string;
    phone: string;
    website?: string;
  };
  tags: string[];
  rating: number;
  reviews: number;
  isRegistered?: boolean;
  isBookmarked?: boolean;
  poster?: string;
}

interface Company {
  id: string;
  name: string;
  industry: string;
  description: string;
  recruitingPositions: string[];
  expectedHires: number;
  benefits: string[];
  logo?: string;
  website?: string;
  booth?: string;
}

interface Registration {
  id: string;
  fairId: string;
  fairTitle: string;
  fairDate: string;
  status: 'registered' | 'attended' | 'missed';
  registrationDate: string;
  qrCode?: string;
}

export default function JobFairPage() {
  const { user } = useAuth();
  const [fairs, setFairs] = useState<JobFair[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    fetchJobFairs();
    fetchRegistrations();
  }, [searchQuery, selectedLocation, selectedIndustry, selectedType, sortBy]);

  const fetchJobFairs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        q: searchQuery,
        location: selectedLocation,
        industry: selectedIndustry,
        type: selectedType,
        sort: sortBy,
        limit: '20'
      });

      const res = await apiRequest(`/api/job-fairs?${params}`, 'GET');
      const data = await res.json();
      setFairs(data.fairs || getDemoJobFairs());
    } catch (error) {
      console.error('Failed to fetch job fairs:', error);
      setFairs(getDemoJobFairs());
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async () => {
    try {
      const res = await apiRequest('/api/job-fair-registrations', 'GET');
      const data = await res.json();
      setRegistrations(data.registrations || getDemoRegistrations());
    } catch (error) {
      console.error('Failed to fetch registrations:', error);
      setRegistrations(getDemoRegistrations());
    }
  };

  const registerForFair = async (fairId: string) => {
    try {
      await apiRequest(`/api/job-fairs/${fairId}/register`, 'POST');
      setFairs(fairs.map(fair => 
        fair.id === fairId 
          ? { ...fair, isRegistered: true, registeredAttendees: fair.registeredAttendees + 1 }
          : fair
      ));
      fetchRegistrations();
    } catch (error) {
      console.error('Failed to register for job fair:', error);
    }
  };

  const bookmarkFair = async (fairId: string) => {
    try {
      await apiRequest(`/api/job-fairs/${fairId}/bookmark`, 'POST');
      setFairs(fairs.map(fair => 
        fair.id === fairId 
          ? { ...fair, isBookmarked: !fair.isBookmarked }
          : fair
      ));
    } catch (error) {
      console.error('Failed to bookmark job fair:', error);
    }
  };

  const getDemoJobFairs = (): JobFair[] => {
    return [
      {
        id: '1',
        title: '2024 전북 청년 일자리 박람회',
        organizer: '전라북도 일자리 진흥원',
        description: '전북지역 우수 기업과 청년 구직자를 연결하는 대규모 채용박람회입니다. 다양한 분야의 일자리 정보와 현장 면접 기회를 제공합니다.',
        date: '2024-10-15',
        startTime: '10:00',
        endTime: '17:00',
        location: '전주',
        venue: '전주월드컵경기장 보조경기장',
        address: '전주시 덕진구 기린대로 1055',
        isOnline: false,
        registrationDeadline: '2024-10-10',
        participatingCompanies: [
          {
            id: '1',
            name: '전북테크놀로지',
            industry: 'IT',
            description: 'AI 및 빅데이터 솔루션 개발 기업',
            recruitingPositions: ['백엔드 개발자', '프론트엔드 개발자', '데이터 분석가'],
            expectedHires: 15,
            benefits: ['4대보험', '연봉협상제', '유연근무제', '교육지원'],
            booth: 'A-12'
          },
          {
            id: '2',
            name: '전주바이오텍',
            industry: '바이오',
            description: '바이오 헬스케어 전문 기업',
            recruitingPositions: ['연구원', '품질관리', '영업관리'],
            expectedHires: 8,
            benefits: ['연구개발비 지원', '성과급', '건강검진'],
            booth: 'B-5'
          }
        ],
        targetJobSeekers: ['대학 졸업예정자', '취업준비생', '경력직', '전직희망자'],
        industries: ['IT', '제조업', '서비스업', '바이오', '전자'],
        expectedAttendees: 2000,
        registeredAttendees: 1456,
        entryFee: '무료',
        benefits: [
          '현장 면접 및 즉석 채용',
          '이력서 첨삭 서비스',
          '진로상담 부스 운영',
          '기업 설명회 참여',
          '네트워킹 기회 제공'
        ],
        schedule: [
          { time: '10:00-10:30', activity: '개막식 및 환영사', location: '메인홀' },
          { time: '10:30-12:00', activity: '기업 부스 탐방 및 상담', location: '전시장' },
          { time: '12:00-13:00', activity: '점심시간' },
          { time: '13:00-15:00', activity: '현장 면접 및 채용', location: '면접실' },
          { time: '15:00-16:00', activity: '채용 세미나', location: '세미나실' },
          { time: '16:00-17:00', activity: '네트워킹 세션', location: '라운지' }
        ],
        requirements: ['신분증 지참', '이력서 5부 이상 준비', '사전 등록 완료'],
        contactInfo: {
          email: 'jobfair@jbwork.go.kr',
          phone: '063-280-1234',
          website: 'https://jbwork.go.kr'
        },
        tags: ['대규모', '현장채용', '전북지역', '청년일자리'],
        rating: 4.7,
        reviews: 234,
        poster: '🏢'
      },
      {
        id: '2',
        title: 'K-스타트업 글로벌 채용박람회',
        organizer: '중소벤처기업부',
        description: '혁신적인 스타트업과 글로벌 기업들이 참여하는 온라인 채용박람회입니다.',
        date: '2024-10-20',
        startTime: '14:00',
        endTime: '18:00',
        location: '온라인',
        venue: '가상 전시장',
        address: '온라인 플랫폼',
        isOnline: true,
        onlineUrl: 'https://k-startup-fair.com',
        registrationDeadline: '2024-10-18',
        participatingCompanies: [
          {
            id: '3',
            name: '테크이노베이션',
            industry: 'IT',
            description: '핀테크 솔루션 스타트업',
            recruitingPositions: ['풀스택 개발자', '프로덕트 매니저', 'UX 디자이너'],
            expectedHires: 6,
            benefits: ['스톡옵션', '자유로운 업무환경', '해외연수 기회'],
            booth: 'Virtual Room A'
          }
        ],
        targetJobSeekers: ['개발자', '디자이너', '마케터', '해외취업 희망자'],
        industries: ['IT', '핀테크', '이커머스', 'AI', '게임'],
        expectedAttendees: 5000,
        registeredAttendees: 3278,
        entryFee: '무료',
        benefits: [
          '글로벌 기업 면접 기회',
          '영어 면접 지원',
          '해외 취업 정보 제공',
          '온라인 네트워킹'
        ],
        schedule: [
          { time: '14:00-14:30', activity: '온라인 체크인 및 가이드' },
          { time: '14:30-16:00', activity: '가상 부스 탐방' },
          { time: '16:00-17:00', activity: '온라인 면접' },
          { time: '17:00-18:00', activity: '채용 설명회' }
        ],
        requirements: ['온라인 등록', '영문 이력서 준비', '웹캠 및 마이크 준비'],
        contactInfo: {
          email: 'global@k-startup.kr',
          phone: '02-6000-5678'
        },
        tags: ['온라인', '글로벌', '스타트업', '해외취업'],
        rating: 4.5,
        reviews: 89,
        poster: '🌐'
      },
      {
        id: '3',
        title: '전주공고 동문 기업 채용설명회',
        organizer: '전주공업고등학교 동문회',
        description: '전주공고 동문이 운영하는 기업들의 특별 채용설명회입니다.',
        date: '2024-11-02',
        startTime: '13:00',
        endTime: '17:00',
        location: '전주',
        venue: '전주공업고등학교 체육관',
        address: '전주시 완산구 동고산성길 123',
        isOnline: false,
        registrationDeadline: '2024-10-30',
        participatingCompanies: [
          {
            id: '4',
            name: '동문테크',
            industry: '제조업',
            description: '전주공고 86년 졸업생이 설립한 정밀기계 제조업체',
            recruitingPositions: ['기계설계', '품질관리', '생산관리', '기술영업'],
            expectedHires: 10,
            benefits: ['멘토링 프로그램', '선후배 네트워킹', '장학금 지원'],
            booth: 'Alumni-1'
          }
        ],
        targetJobSeekers: ['전주공고 졸업생', '재학생', '학부모'],
        industries: ['제조업', 'IT', '건설업', '서비스업'],
        expectedAttendees: 500,
        registeredAttendees: 267,
        entryFee: '무료',
        benefits: [
          '동문 네트워크 활용',
          '선후배 멘토링',
          '장학금 지원 정보',
          '동문 기업 우대 채용'
        ],
        schedule: [
          { time: '13:00-13:30', activity: '동문회장 인사말', location: '체육관' },
          { time: '13:30-15:00', activity: '동문 기업 소개', location: '체육관' },
          { time: '15:00-16:00', activity: '개별 상담 및 면접', location: '교실' },
          { time: '16:00-17:00', activity: '동문 네트워킹', location: '강당' }
        ],
        requirements: ['전주공고 관련자', '학생증 또는 졸업증명서'],
        contactInfo: {
          email: 'alumni@jeonjutech.hs.kr',
          phone: '063-123-4567'
        },
        tags: ['동문회', '전주공고', '네트워킹', '멘토링'],
        rating: 4.9,
        reviews: 156,
        poster: '🎓'
      }
    ];
  };

  const getDemoRegistrations = (): Registration[] => {
    return [
      {
        id: '1',
        fairId: '1',
        fairTitle: '2024 전북 청년 일자리 박람회',
        fairDate: '2024-10-15',
        status: 'registered',
        registrationDate: '2024-09-20',
        qrCode: 'QR123456'
      }
    ];
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      registered: 'bg-blue-100 text-blue-800',
      attended: 'bg-green-100 text-green-800',
      missed: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      registered: '등록완료',
      attended: '참석완료',
      missed: '불참'
    };

    return (
      <Badge className={styles[status as keyof typeof styles]}>
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="job-fair-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">취업 박람회</h1>
              <p className="text-gray-600 mt-2">
                다양한 기업과의 만남의 기회를 찾아보세요
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <Calendar className="w-4 h-4 mr-1" />
                {fairs.length}개 박람회
              </Badge>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="박람회명, 주최기관으로 검색"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-fair-search"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="지역" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 지역</SelectItem>
                  <SelectItem value="jeonju">전주</SelectItem>
                  <SelectItem value="seoul">서울</SelectItem>
                  <SelectItem value="busan">부산</SelectItem>
                  <SelectItem value="online">온라인</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="업종" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 업종</SelectItem>
                  <SelectItem value="it">IT</SelectItem>
                  <SelectItem value="manufacturing">제조업</SelectItem>
                  <SelectItem value="service">서비스업</SelectItem>
                  <SelectItem value="bio">바이오</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="형태" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="offline">오프라인</SelectItem>
                  <SelectItem value="online">온라인</SelectItem>
                  <SelectItem value="hybrid">하이브리드</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">날짜순</SelectItem>
                  <SelectItem value="deadline">마감일순</SelectItem>
                  <SelectItem value="popularity">인기순</SelectItem>
                  <SelectItem value="companies">참여기업순</SelectItem>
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
            <TabsTrigger value="upcoming">다가오는 박람회</TabsTrigger>
            <TabsTrigger value="registered">신청한 박람회</TabsTrigger>
            <TabsTrigger value="past">지난 박람회</TabsTrigger>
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
                {fairs.map((fair) => (
                  <Card key={fair.id} className="hover:shadow-lg transition-shadow" data-testid={`fair-${fair.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <span className="text-3xl">{fair.poster}</span>
                            <div className="flex items-center space-x-2">
                              {fair.isOnline ? (
                                <Badge variant="secondary">
                                  <Globe className="w-3 h-3 mr-1" />
                                  온라인
                                </Badge>
                              ) : (
                                <Badge variant="outline">
                                  <MapPin className="w-3 h-3 mr-1" />
                                  오프라인
                                </Badge>
                              )}
                              <Badge variant="secondary">
                                무료
                              </Badge>
                            </div>
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-900 mb-2">
                            {fair.title}
                          </h3>
                          
                          <p className="text-gray-600 mb-2">{fair.organizer}</p>
                          
                          <p className="text-gray-600 mb-4 line-clamp-2">{fair.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              {fair.date}
                            </div>
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {fair.startTime} - {fair.endTime}
                            </div>
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {fair.venue}
                            </div>
                            <div className="flex items-center">
                              <Building2 className="w-4 h-4 mr-1" />
                              {fair.participatingCompanies.length}개 기업
                            </div>
                          </div>

                          <div className="flex items-center space-x-4 mb-4">
                            <div className="flex items-center">
                              <div className="flex text-yellow-400">
                                {'★'.repeat(Math.floor(fair.rating))}
                              </div>
                              <span className="text-sm text-gray-600 ml-1">
                                {fair.rating} ({fair.reviews}개 리뷰)
                              </span>
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <Users className="w-4 h-4 mr-1" />
                              {fair.registeredAttendees.toLocaleString()}명 신청
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <Target className="w-4 h-4 mr-1" />
                              마감: {fair.registrationDeadline}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {fair.tags.slice(0, 6).map((tag, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <h4 className="font-semibold mb-2">주요 혜택</h4>
                              <ul className="space-y-1">
                                {fair.benefits.slice(0, 3).map((benefit, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <Award className="w-3 h-3 mr-1 text-green-500" />
                                    {benefit}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">참여 기업</h4>
                              <ul className="space-y-1">
                                {fair.participatingCompanies.slice(0, 3).map((company, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <Building2 className="w-3 h-3 mr-1 text-blue-500" />
                                    {company.name}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">연락처</h4>
                              <div className="space-y-1">
                                <div className="flex items-center text-gray-600">
                                  <Phone className="w-3 h-3 mr-1 text-purple-500" />
                                  {fair.contactInfo.phone}
                                </div>
                                <div className="flex items-center text-gray-600">
                                  <Mail className="w-3 h-3 mr-1 text-purple-500" />
                                  {fair.contactInfo.email}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-3 ml-6">
                          <div className="text-right">
                            <div className="text-sm text-gray-500">신청 현황</div>
                            <div className="text-lg font-bold text-blue-600">
                              {((fair.registeredAttendees / fair.expectedAttendees) * 100).toFixed(0)}%
                            </div>
                            <div className="text-xs text-gray-500">
                              {fair.registeredAttendees.toLocaleString()}/{fair.expectedAttendees.toLocaleString()}명
                            </div>
                          </div>

                          <div className="flex flex-col space-y-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => bookmarkFair(fair.id)}
                              data-testid={`button-bookmark-${fair.id}`}
                            >
                              <BookmarkPlus className="w-4 h-4 mr-1" />
                              {fair.isBookmarked ? '북마크됨' : '북마크'}
                            </Button>
                            
                            {fair.onlineUrl && (
                              <Button size="sm" variant="outline" asChild>
                                <a href={fair.onlineUrl} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="w-4 h-4 mr-1" />
                                  상세보기
                                </a>
                              </Button>
                            )}
                            
                            <Button 
                              size="sm"
                              onClick={() => registerForFair(fair.id)}
                              disabled={fair.isRegistered}
                              data-testid={`button-register-${fair.id}`}
                            >
                              {fair.isRegistered ? (
                                <>
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  신청완료
                                </>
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
              {registrations.map((reg) => (
                <Card key={reg.id} className="hover:shadow-md transition-shadow" data-testid={`registration-${reg.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold mb-2">{reg.fairTitle}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {reg.fairDate}
                          </div>
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            신청일: {reg.registrationDate}
                          </div>
                        </div>
                        {reg.qrCode && (
                          <p className="text-sm text-gray-600">
                            QR코드: {reg.qrCode}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-3">
                        {getStatusBadge(reg.status)}
                        <Button size="sm" variant="outline">
                          <Bell className="w-4 h-4 mr-1" />
                          알림설정
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="past">
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">지난 박람회</h3>
              <p className="text-gray-600">참여했던 박람회 기록이 없습니다.</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}