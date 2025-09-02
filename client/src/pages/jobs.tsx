import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth.tsx';
import { apiRequest } from '@/lib/queryClient';
import { 
  Search, 
  MapPin, 
  DollarSign, 
  Clock, 
  Building2,
  Users,
  TrendingUp,
  Filter,
  Bookmark,
  ExternalLink,
  Star,
  Calendar,
  Eye
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface JobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  experience: string;
  education: string;
  employmentType: string;
  deadline: string;
  description: string;
  requirements: string[];
  benefits: string[];
  skills: string[];
  views: number;
  applications: number;
  isBookmarked?: boolean;
  isNew?: boolean;
  source: 'jobkorea' | 'wanted' | 'saramin' | 'incruit' | 'internal';
  externalUrl?: string;
  companyLogo?: string;
  postedDate: string;
}

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedExperience, setSelectedExperience] = useState('all');
  const [selectedEmploymentType, setSelectedEmploymentType] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);

  // 채용 정보 가져오기
  useEffect(() => {
    fetchJobs();
  }, [searchQuery, selectedLocation, selectedExperience, selectedEmploymentType, sortBy, currentPage]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        q: searchQuery,
        location: selectedLocation,
        experience: selectedExperience,
        employmentType: selectedEmploymentType,
        sort: sortBy,
        page: currentPage.toString(),
        limit: '20'
      });

      const res = await apiRequest(`/api/jobs?${params}`, 'GET');
      const data = await res.json();
      setJobs(data.jobs || []);
      setTotalJobs(data.total || 0);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
      // 데모 데이터 사용
      setJobs(getDemoJobs());
      setTotalJobs(50);
    } finally {
      setLoading(false);
    }
  };

  const getDemoJobs = (): JobPosting[] => {
    return [
      {
        id: '1',
        title: '프론트엔드 개발자 (React, TypeScript)',
        company: '테크스타트업 A',
        location: '전주시 완산구',
        salary: '2800-3500만원',
        experience: '신입~3년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-09-30',
        description: 'React와 TypeScript를 활용한 웹 서비스 개발을 담당하게 됩니다. 사용자 중심의 UI/UX를 구현하며, 팀과 협업하여 고품질의 제품을 만들어갑니다.',
        requirements: ['React 경험 1년 이상', 'TypeScript 사용 경험', 'Git 사용 가능', '팀워크와 커뮤니케이션 능력'],
        benefits: ['4대보험', '연차 15일', '교육비 지원', '자율출퇴근', '맥북 지급'],
        skills: ['React', 'TypeScript', 'JavaScript', 'HTML/CSS', 'Git'],
        views: 342,
        applications: 15,
        isNew: true,
        source: 'wanted',
        externalUrl: 'https://wanted.co.kr/wd/123456',
        postedDate: '2024-09-10',
        companyLogo: '🏢'
      },
      {
        id: '2',
        title: '백엔드 개발자 (Node.js, Python)',
        company: '솔루션 기업 B',
        location: '전북 전주',
        salary: '3000-4000만원',
        experience: '2년~5년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-09-25',
        description: 'Node.js와 Python을 활용한 서버 개발 및 API 설계를 담당합니다. 데이터베이스 설계와 최적화, 클라우드 서비스 운영 경험이 있으신 분을 찾습니다.',
        requirements: ['Node.js 또는 Python 경험', 'RESTful API 설계 경험', 'PostgreSQL 또는 MySQL 사용', '클라우드 서비스 경험 우대'],
        benefits: ['4대보험', '성과급', '재택근무 가능', '도서구입비', '건강검진비'],
        skills: ['Node.js', 'Python', 'PostgreSQL', 'AWS', 'Docker'],
        views: 523,
        applications: 28,
        source: 'jobkorea',
        externalUrl: 'https://jobkorea.co.kr/Recruit/123456',
        postedDate: '2024-09-08',
        companyLogo: '💼'
      },
      {
        id: '3',
        title: '데이터 분석가',
        company: '데이터 솔루션 C',
        location: '전북 전주',
        salary: '2500-3200만원',
        experience: '신입~2년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-05',
        description: '비즈니스 데이터 분석 및 인사이트 도출을 담당합니다. SQL을 활용한 데이터 추출과 Python을 이용한 데이터 분석 업무를 하게 됩니다.',
        requirements: ['SQL 사용 가능', 'Python 또는 R 경험', '통계학 기초 지식', '데이터 시각화 도구 경험 우대'],
        benefits: ['4대보험', '연차 15일', '자격증 취득비', '점심식사 제공', '야근식대'],
        skills: ['SQL', 'Python', 'R', 'Tableau', 'Excel'],
        views: 287,
        applications: 12,
        source: 'saramin',
        externalUrl: 'https://saramin.co.kr/zf_user/jobs/123456',
        postedDate: '2024-09-12',
        companyLogo: '📊'
      },
      {
        id: '4',
        title: '소프트웨어 엔지니어 (Java, Spring)',
        company: '컴플리시스템즈',
        location: '전주시 덕진구',
        salary: '3200-4500만원',
        experience: '3년~7년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-15',
        description: 'Java와 Spring Framework를 활용한 엔터프라이즈 소프트웨어 개발을 담당합니다. 마이크로서비스 아키텍처 경험자 우대합니다.',
        requirements: ['Java 3년 이상 경험', 'Spring Framework 전문성', 'MSA 아키텍처 이해', '데이터베이스 설계 경험'],
        benefits: ['4대보험', '연봉 200% 성과금', '스톡옵션', '회사차 지원'],
        skills: ['Java', 'Spring Boot', 'JPA', 'Kafka', 'Docker'],
        views: 789,
        applications: 42,
        source: 'saramin',
        externalUrl: 'https://saramin.co.kr/zf_user/jobs/789456',
        postedDate: '2024-09-05',
        companyLogo: '⚙️'
      },
      {
        id: '5',
        title: 'DevOps 엔지니어',
        company: '클라우드솔루션',
        location: '전라북도 전주시',
        salary: '3500-5000만원',
        experience: '2년~5년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-20',
        description: 'AWS 기반 인프라 구축과 운영을 담당합니다. CI/CD 파이프라인 구축과 Kubernetes 클러스터 관리 경험이 있는 분을 찾습니다.',
        requirements: ['AWS 서비스 전문성', 'Docker/Kubernetes 경험', 'CI/CD 파이프라인 구축', '모니터링 도구 활용'],
        benefits: ['4대보험', '원격근무 50%', '인증서 취득비', '컴퍼런스 참석비'],
        skills: ['AWS', 'Docker', 'Kubernetes', 'Jenkins', 'Terraform'],
        views: 456,
        applications: 23,
        isNew: true,
        source: 'incruit',
        externalUrl: 'https://incruit.com/job/123789',
        postedDate: '2024-09-13',
        companyLogo: '☁️'
      },
      {
        id: '6',
        title: '모바일 앱 개발자 (iOS/Android)',
        company: '야이앤컴퍼니',
        location: '전주시 덕진구',
        salary: '3000-4200만원',
        experience: '2년~6년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-10',
        description: 'iOS와 Android 네이티브 앱 개발을 담당합니다. Swift나 Kotlin 중 어느 하나 이상에 전문성을 가진 분을 찾습니다.',
        requirements: ['iOS 또는 Android 개발 경험', 'Swift 또는 Kotlin 전문성', 'REST API 연동 경험', '앱스토어 배포 경험'],
        benefits: ['4대보험', '회사 식당 이용', '하계 휴가', '아이폰 지급'],
        skills: ['Swift', 'Kotlin', 'Xcode', 'Android Studio', 'Firebase'],
        views: 623,
        applications: 31,
        source: 'jobkorea',
        externalUrl: 'https://jobkorea.co.kr/Recruit/456123',
        postedDate: '2024-09-07',
        companyLogo: '📱'
      },
      {
        id: '7',
        title: '데이터 사이언티스트',
        company: 'AI테크컴퍼니',
        location: '전주시 완산구',
        salary: '4000-6000만원',
        experience: '3년~8년',
        education: '대졸 이상 (이공계 전공)',
        employmentType: '정규직',
        deadline: '2024-10-25',
        description: '빅데이터 분석과 머신러닝 모델 개발을 담당합니다. Python, R 기반의 데이터 분석과 시각화 경험이 필요합니다.',
        requirements: ['Python/R 전문 수준', '머신러닝 모델 개발', 'SQL 데이터 추출', '데이터 시각화 도구'],
        benefits: ['4대보험', '대학원 등록금', '연구 환경 제공', '유연근무'],
        skills: ['Python', 'R', 'TensorFlow', 'PyTorch', 'Jupyter'],
        views: 1234,
        applications: 67,
        isNew: true,
        source: 'wanted',
        externalUrl: 'https://wanted.co.kr/wd/789123',
        postedDate: '2024-09-14',
        companyLogo: '🤖'
      },
      {
        id: '8',
        title: '정보보안 전문가',
        company: '시큐리티솔루션',
        location: '전라북도 전주',
        salary: '3800-5200만원',
        experience: '2년~6년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-12',
        description: '기업의 정보보안 체계 구축과 보안 사고 대응을 담당합니다. 보안 인증서 보유자 우대하며, 해킹 및 취약점 진단 경험이 있으면 좋습니다.',
        requirements: ['정보보안 기초 지식', '보안 인증서 보유 우대', '네트워크 보안 경험', '보안 사고 대응 능력'],
        benefits: ['4대보험', '인증서 취득비', '보안 컸퍼런스', '야근매수당'],
        skills: ['CISSP', 'CEH', 'CISA', 'Firewalls', 'SIEM'],
        views: 345,
        applications: 18,
        source: 'saramin',
        externalUrl: 'https://saramin.co.kr/zf_user/jobs/345678',
        postedDate: '2024-09-09',
        companyLogo: '🔒'
      },
      {
        id: '9',
        title: 'UI/UX 디자이너',
        company: '디자인에이전시',
        location: '전주시 덕진구',
        salary: '2600-3800만원',
        experience: '신입~4년',
        education: '대졸 이상 (디자인 관련 전공)',
        employmentType: '정규직',
        deadline: '2024-10-08',
        description: '웹과 모바일 앱의 UI/UX 디자인을 담당합니다. 사용자 중심의 디자인 사고를 가지고 있는 분을 찾습니다.',
        requirements: ['UI/UX 디자인 경험', 'Figma, Sketch 능숙', '디자인 시스템 이해', '사용자 리서치 경험'],
        benefits: ['4대보험', '자율출퇴근', '디자인 도서비', '크리에이티브 환경'],
        skills: ['Figma', 'Sketch', 'Adobe XD', 'Principle', 'HTML/CSS'],
        views: 567,
        applications: 29,
        source: 'jobkorea',
        externalUrl: 'https://jobkorea.co.kr/Recruit/567890',
        postedDate: '2024-09-11',
        companyLogo: '🎨'
      },
      {
        id: '10',
        title: '풀스택 웹 개발자',
        company: '웹디벨로퍼징',
        location: '전주시 완산구',
        salary: '2800-3600만원',
        experience: '1년~4년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-05',
        description: '전자상거래 플랫폼과 웹 어플리케이션 개발을 담당합니다. 프론트엔드와 백엔드 모두 다룰 수 있는 개발자를 찾습니다.',
        requirements: ['JavaScript 전문 수준', 'Vue.js 또는 React 경험', 'Node.js 백엔드 경험', 'MySQL/PostgreSQL 사용'],
        benefits: ['4대보험', '유연근무', '점심 제공', '연차 추가'],
        skills: ['JavaScript', 'Vue.js', 'Node.js', 'MySQL', 'AWS'],
        views: 789,
        applications: 44,
        isNew: true,
        source: 'internal',
        postedDate: '2024-09-15',
        companyLogo: '💻'
      },
      {
        id: '11',
        title: '블록체인 개발자',
        company: '블록체인테크',
        location: '전라북도 전주시',
        salary: '4500-6500만원',
        experience: '2년~7년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-18',
        description: '블록체인 기반의 DeFi 프로토콜과 스마트 컨트랙트 개발을 담당합니다. Solidity 경험과 이더리움 네트워크 이해가 필수입니다.',
        requirements: ['Solidity 프로그래밍', '스마트 컨트랙트 개발', '블록체인 기술 이해', 'Web3 라이브러리 활용'],
        benefits: ['4대보험', '스톡옵션', '대학원 지원', '해외연수 기회'],
        skills: ['Solidity', 'Web3.js', 'Hardhat', 'Truffle', 'Ethereum'],
        views: 234,
        applications: 12,
        isNew: true,
        source: 'wanted',
        externalUrl: 'https://wanted.co.kr/wd/987654',
        postedDate: '2024-09-16',
        companyLogo: '🥈'
      },
      {
        id: '12',
        title: '게임 개발자 (Unity)',
        company: '게임네벌로퍼',
        location: '전주시 덕진구',
        salary: '3000-4300만원',
        experience: '2년~5년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-22',
        description: 'Unity를 활용한 모바일 게임과 PC 게임 개발을 담당합니다. C# 프로그래밍과 3D 그래픽스에 대한 이해가 필요합니다.',
        requirements: ['Unity 엔진 활용', 'C# 프로그래밍', '3D 모델링 경험', '게임 업계 경험'],
        benefits: ['4대보험', '게임 콘솔 제공', '취미 활동 지원', '야근매수당'],
        skills: ['Unity', 'C#', 'Blender', '3ds Max', 'Photoshop'],
        views: 445,
        applications: 27,
        source: 'incruit',
        externalUrl: 'https://incruit.com/job/456789',
        postedDate: '2024-09-06',
        companyLogo: '🎮'
      }
    ];
  };

  const handleBookmark = async (jobId: string) => {
    try {
      await apiRequest('POST', `/api/jobs/${jobId}/bookmark`);
      setJobs(jobs.map(job => 
        job.id === jobId ? { ...job, isBookmarked: !job.isBookmarked } : job
      ));
    } catch (error) {
      console.error('Failed to bookmark job:', error);
    }
  };

  const getSourceBadgeColor = (source: string) => {
    switch (source) {
      case 'jobkorea': return 'bg-blue-100 text-blue-800';
      case 'wanted': return 'bg-green-100 text-green-800';
      case 'saramin': return 'bg-purple-100 text-purple-800';
      case 'incruit': return 'bg-orange-100 text-orange-800';
      case 'internal': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSourceName = (source: string) => {
    switch (source) {
      case 'jobkorea': return '잡코리아';
      case 'wanted': return '원티드';
      case 'saramin': return '사람인';
      case 'incruit': return '인크루트';
      case 'internal': return '꿈틀 직접';
      default: return source;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="jobs-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">취업 정보</h1>
              <p className="text-gray-600 mt-2">
                전주공고 졸업생을 위한 맞춤 채용 정보를 찾아보세요
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="text-sm">
                <TrendingUp className="w-4 h-4 mr-1" />
                {totalJobs.toLocaleString()}개 채용 정보
              </Badge>
              <Button asChild>
                <Link href="/jobs/bookmarks">
                  <Bookmark className="w-4 h-4 mr-2" />
                  관심 채용 정보
                </Link>
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="직무, 회사명으로 검색하세요"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-job-search"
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
                  <SelectItem value="jeonju">전주시</SelectItem>
                  <SelectItem value="jeonbuk">전북 전체</SelectItem>
                  <SelectItem value="seoul">서울</SelectItem>
                  <SelectItem value="gyeonggi">경기</SelectItem>
                  <SelectItem value="busan">부산</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedExperience} onValueChange={setSelectedExperience}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="경력" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="entry">신입</SelectItem>
                  <SelectItem value="junior">1-3년</SelectItem>
                  <SelectItem value="mid">4-8년</SelectItem>
                  <SelectItem value="senior">9년+</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="latest">최신순</SelectItem>
                  <SelectItem value="salary">연봉순</SelectItem>
                  <SelectItem value="views">조회순</SelectItem>
                  <SelectItem value="applications">지원순</SelectItem>
                  <SelectItem value="deadline">마감임박순</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 lg:w-auto lg:grid-cols-6">
            <TabsTrigger value="all">전체</TabsTrigger>
            <TabsTrigger value="development">개발</TabsTrigger>
            <TabsTrigger value="design">디자인</TabsTrigger>
            <TabsTrigger value="marketing">마케팅</TabsTrigger>
            <TabsTrigger value="sales">영업</TabsTrigger>
            <TabsTrigger value="others">기타</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="space-y-3">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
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
              <div className="space-y-4">
                {jobs.map((job) => (
                  <Card key={job.id} className="hover:shadow-md transition-shadow" data-testid={`job-card-${job.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="text-2xl">{job.companyLogo}</span>
                            <div className="flex items-center space-x-2">
                              <Badge className={getSourceBadgeColor(job.source)}>
                                {getSourceName(job.source)}
                              </Badge>
                              {job.isNew && (
                                <Badge className="bg-red-100 text-red-800">NEW</Badge>
                              )}
                            </div>
                          </div>
                          
                          <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-blue-600 cursor-pointer">
                            {job.title}
                          </h3>
                          
                          <p className="text-gray-600 mb-3">{job.company}</p>
                          
                          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {job.location}
                            </div>
                            {job.salary && (
                              <div className="flex items-center">
                                <DollarSign className="w-4 h-4 mr-1" />
                                {job.salary}
                              </div>
                            )}
                            <div className="flex items-center">
                              <Users className="w-4 h-4 mr-1" />
                              {job.experience}
                            </div>
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {job.employmentType}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {job.skills.slice(0, 5).map((skill, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {job.skills.length > 5 && (
                              <Badge variant="secondary" className="text-xs">
                                +{job.skills.length - 5}
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center">
                                <Eye className="w-3 h-3 mr-1" />
                                조회 {job.views}
                              </div>
                              <div className="flex items-center">
                                <Users className="w-3 h-3 mr-1" />
                                지원 {job.applications}
                              </div>
                              <div className="flex items-center">
                                <Calendar className="w-3 h-3 mr-1" />
                                마감 {job.deadline}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-2 ml-6">
                          {user && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleBookmark(job.id)}
                              className={job.isBookmarked ? 'text-yellow-600' : ''}
                              data-testid={`button-bookmark-${job.id}`}
                            >
                              <Star className={`w-4 h-4 ${job.isBookmarked ? 'fill-current' : ''}`} />
                            </Button>
                          )}
                          
                          <div className="space-y-2">
                            {job.externalUrl && (
                              <Button size="sm" variant="outline" asChild>
                                <a href={job.externalUrl} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="w-4 h-4 mr-1" />
                                  원문보기
                                </a>
                              </Button>
                            )}
                            {user ? (
                              <Button size="sm" data-testid={`button-apply-${job.id}`}>
                                지원하기
                              </Button>
                            ) : (
                              <Button size="sm" variant="outline" asChild>
                                <Link href="/login">
                                  <span className="flex items-center">
                                    <Users className="w-4 h-4 mr-1" />
                                    로그인하여 지원
                                  </span>
                                </Link>
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {/* Pagination */}
                {totalJobs > 20 && (
                  <div className="flex items-center justify-center space-x-2 mt-8">
                    <Button 
                      variant="outline" 
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    >
                      이전
                    </Button>
                    
                    <div className="flex space-x-1">
                      {[...Array(Math.min(5, Math.ceil(totalJobs / 20)))].map((_, i) => {
                        const page = i + 1;
                        return (
                          <Button
                            key={page}
                            variant={currentPage === page ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setCurrentPage(page)}
                          >
                            {page}
                          </Button>
                        );
                      })}
                    </div>
                    
                    <Button 
                      variant="outline" 
                      size="sm"
                      disabled={currentPage >= Math.ceil(totalJobs / 20)}
                      onClick={() => setCurrentPage(p => p + 1)}
                    >
                      다음
                    </Button>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* 다른 탭들도 동일한 구조로 구현 */}
          <TabsContent value="development">
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">개발 직군 채용 정보</h3>
              <p className="text-gray-600">개발자 전용 채용 정보만 모아서 보실 수 있습니다.</p>
            </div>
          </TabsContent>

          <TabsContent value="design">
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">디자인 직군 채용 정보</h3>
              <p className="text-gray-600">디자이너 전용 채용 정보만 모아서 보실 수 있습니다.</p>
            </div>
          </TabsContent>

          <TabsContent value="marketing">
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">마케팅 직군 채용 정보</h3>
              <p className="text-gray-600">마케팅 전용 채용 정보만 모아서 보실 수 있습니다.</p>
            </div>
          </TabsContent>

          <TabsContent value="sales">
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">영업 직군 채용 정보</h3>
              <p className="text-gray-600">영업직 전용 채용 정보만 모아서 보실 수 있습니다.</p>
            </div>
          </TabsContent>

          <TabsContent value="others">
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">기타 직군 채용 정보</h3>
              <p className="text-gray-600">기타 다양한 직군의 채용 정보를 보실 수 있습니다.</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}