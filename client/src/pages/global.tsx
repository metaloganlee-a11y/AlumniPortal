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
  Globe, 
  MapPin,
  DollarSign,
  Users,
  Building2,
  Star,
  ExternalLink,
  Plane,
  FileText,
  Award,
  Target,
  Clock,
  TrendingUp,
  Plus,
  Search,
  Filter,
  Flag,
  Briefcase,
  GraduationCap
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface GlobalJob {
  id: string;
  title: string;
  company: string;
  country: string;
  city: string;
  continent: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  salaryRange: {
    min: string;
    max: string;
    currency: string;
  };
  benefits: string[];
  workType: 'remote' | 'onsite' | 'hybrid';
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead';
  jobType: 'fulltime' | 'parttime' | 'contract' | 'intern';
  skills: string[];
  languages: string[];
  visaSponsorship: boolean;
  applicationDeadline: string;
  postedDate: string;
  companySize: string;
  industry: string;
  rating: number;
  reviews: number;
  applicationUrl?: string;
  logo?: string;
  flag?: string;
}

interface CountryInfo {
  id: string;
  name: string;
  nameKr: string;
  continent: string;
  capital: string;
  language: string[];
  currency: string;
  timezone: string;
  visaInfo: {
    workVisa: string;
    requirements: string[];
    processingTime: string;
    cost: string;
  };
  livingInfo: {
    averageRent: string;
    costOfLiving: string;
    climate: string;
    culture: string[];
  };
  jobMarket: {
    demand: string;
    averageSalary: string;
    popularIndustries: string[];
    workCulture: string;
  };
  flag: string;
  totalJobs: number;
  rating: number;
}

interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  country: string;
  status: 'applied' | 'screening' | 'interview' | 'offer' | 'rejected';
  appliedDate: string;
  lastUpdate: string;
  notes?: string;
}

export default function GlobalPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<GlobalJob[]>([]);
  const [countries, setCountries] = useState<CountryInfo[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedContinent, setSelectedContinent] = useState('all');
  const [selectedExperience, setSelectedExperience] = useState('all');
  const [visaSponsorshipOnly, setVisaSponsorshipOnly] = useState(false);
  const [sortBy, setSortBy] = useState('posted');

  useEffect(() => {
    fetchGlobalJobs();
    fetchCountryInfo();
    fetchApplications();
  }, [searchQuery, selectedCountry, selectedContinent, selectedExperience, visaSponsorshipOnly, sortBy]);

  const fetchGlobalJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        q: searchQuery,
        country: selectedCountry,
        continent: selectedContinent,
        experience: selectedExperience,
        visaSponsorship: visaSponsorshipOnly.toString(),
        sort: sortBy,
        limit: '20'
      });

      const res = await apiRequest('GET', `/api/global-jobs?${params}`);
      const data = await res.json();
      setJobs(data.jobs || getDemoGlobalJobs());
    } catch (error) {
      console.error('Failed to fetch global jobs:', error);
      setJobs(getDemoGlobalJobs());
    } finally {
      setLoading(false);
    }
  };

  const fetchCountryInfo = async () => {
    try {
      const res = await apiRequest('GET', '/api/countries');
      const data = await res.json();
      setCountries(data.countries || getDemoCountries());
    } catch (error) {
      console.error('Failed to fetch country info:', error);
      setCountries(getDemoCountries());
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await apiRequest('GET', '/api/global-applications');
      const data = await res.json();
      setApplications(data.applications || getDemoApplications());
    } catch (error) {
      console.error('Failed to fetch applications:', error);
      setApplications(getDemoApplications());
    }
  };

  const applyToJob = async (jobId: string) => {
    try {
      await apiRequest('POST', `/api/global-jobs/${jobId}/apply`);
      fetchApplications();
    } catch (error) {
      console.error('Failed to apply to job:', error);
    }
  };

  const getDemoGlobalJobs = (): GlobalJob[] => {
    return [
      {
        id: '1',
        title: 'Senior Software Engineer',
        company: 'Google',
        country: 'Singapore',
        city: 'Singapore',
        continent: 'Asia',
        description: 'Join Google\'s engineering team in Singapore to build next-generation cloud infrastructure. You\'ll work on scalable systems that serve billions of users worldwide.',
        requirements: [
          '5+ years software engineering experience',
          'Strong knowledge in Java, Python, or Go',
          'Experience with distributed systems',
          'Bachelor\'s degree in Computer Science'
        ],
        responsibilities: [
          'Design and implement scalable backend systems',
          'Collaborate with cross-functional teams',
          'Mentor junior engineers',
          'Contribute to technical architecture decisions'
        ],
        salaryRange: {
          min: 'SGD 120,000',
          max: 'SGD 180,000',
          currency: 'SGD'
        },
        benefits: [
          'Health insurance',
          'Visa sponsorship',
          'Relocation support',
          'Stock options',
          'Free meals'
        ],
        workType: 'hybrid',
        experienceLevel: 'senior',
        jobType: 'fulltime',
        skills: ['Java', 'Python', 'Kubernetes', 'GCP', 'Microservices'],
        languages: ['English'],
        visaSponsorship: true,
        applicationDeadline: '2024-11-30',
        postedDate: '2024-09-15',
        companySize: '100,000+',
        industry: 'Technology',
        rating: 4.4,
        reviews: 15234,
        applicationUrl: 'https://careers.google.com/jobs/singapore',
        logo: '🇸🇬',
        flag: '🇸🇬'
      },
      {
        id: '2',
        title: 'Frontend Developer',
        company: 'Spotify',
        country: 'Sweden',
        city: 'Stockholm',
        continent: 'Europe',
        description: 'Help millions of users discover and enjoy music through our web platform. Work with cutting-edge technologies in a creative, music-loving environment.',
        requirements: [
          '3+ years React/TypeScript experience',
          'Strong CSS and design skills',
          'Experience with modern build tools',
          'Portfolio of web projects'
        ],
        responsibilities: [
          'Build responsive web applications',
          'Collaborate with designers and product managers',
          'Optimize application performance',
          'Implement new features and improvements'
        ],
        salaryRange: {
          min: 'SEK 600,000',
          max: 'SEK 850,000',
          currency: 'SEK'
        },
        benefits: [
          'Flexible working hours',
          'Music streaming allowance',
          'Health benefits',
          'Professional development budget'
        ],
        workType: 'hybrid',
        experienceLevel: 'mid',
        jobType: 'fulltime',
        skills: ['React', 'TypeScript', 'CSS', 'Node.js', 'GraphQL'],
        languages: ['English', 'Swedish (preferred)'],
        visaSponsorship: true,
        applicationDeadline: '2024-12-15',
        postedDate: '2024-09-20',
        companySize: '5,000-10,000',
        industry: 'Music/Entertainment',
        rating: 4.3,
        reviews: 892,
        logo: '🎵',
        flag: '🇸🇪'
      },
      {
        id: '3',
        title: 'Data Scientist',
        company: 'Rakuten',
        country: 'Japan',
        city: 'Tokyo',
        continent: 'Asia',
        description: 'Apply machine learning and data science to improve our e-commerce platform serving over 100 million users. Work in English-friendly environment.',
        requirements: [
          'PhD/Master\'s in Data Science or related field',
          'Strong Python and R skills',
          'Experience with ML frameworks',
          'Business-level English'
        ],
        responsibilities: [
          'Develop ML models for recommendation systems',
          'Analyze user behavior data',
          'Collaborate with product teams',
          'Present findings to stakeholders'
        ],
        salaryRange: {
          min: '¥8,000,000',
          max: '¥12,000,000',
          currency: 'JPY'
        },
        benefits: [
          'Visa sponsorship',
          'Japanese language support',
          'International team',
          'Career development programs'
        ],
        workType: 'onsite',
        experienceLevel: 'mid',
        jobType: 'fulltime',
        skills: ['Python', 'R', 'TensorFlow', 'SQL', 'Statistics'],
        languages: ['English', 'Japanese (learning support provided)'],
        visaSponsorship: true,
        applicationDeadline: '2024-10-31',
        postedDate: '2024-09-12',
        companySize: '10,000+',
        industry: 'E-commerce',
        rating: 4.1,
        reviews: 456,
        logo: '🛒',
        flag: '🇯🇵'
      },
      {
        id: '4',
        title: 'DevOps Engineer',
        company: 'Atlassian',
        country: 'Australia',
        city: 'Sydney',
        continent: 'Oceania',
        description: 'Help scale our development tools used by millions of software teams worldwide. Join our infrastructure team in beautiful Sydney.',
        requirements: [
          '4+ years DevOps/SRE experience',
          'AWS/Azure cloud expertise',
          'Kubernetes and Docker experience',
          'Infrastructure as Code (Terraform)'
        ],
        responsibilities: [
          'Manage cloud infrastructure',
          'Implement CI/CD pipelines',
          'Monitor system performance',
          'Ensure high availability'
        ],
        salaryRange: {
          min: 'AUD 110,000',
          max: 'AUD 150,000',
          currency: 'AUD'
        },
        benefits: [
          'Visa sponsorship available',
          'Flexible work arrangements',
          'Professional development',
          'Health and wellness programs'
        ],
        workType: 'hybrid',
        experienceLevel: 'mid',
        jobType: 'fulltime',
        skills: ['AWS', 'Kubernetes', 'Terraform', 'CI/CD', 'Monitoring'],
        languages: ['English'],
        visaSponsorship: true,
        applicationDeadline: '2024-11-20',
        postedDate: '2024-09-18',
        companySize: '5,000-10,000',
        industry: 'Software Tools',
        rating: 4.5,
        reviews: 1234,
        logo: '⚡',
        flag: '🇦🇺'
      }
    ];
  };

  const getDemoCountries = (): CountryInfo[] => {
    return [
      {
        id: 'sg',
        name: 'Singapore',
        nameKr: '싱가포르',
        continent: 'Asia',
        capital: 'Singapore',
        language: ['English', 'Mandarin', 'Malay', 'Tamil'],
        currency: 'SGD',
        timezone: 'GMT+8',
        visaInfo: {
          workVisa: 'Employment Pass (EP)',
          requirements: ['Job offer', 'Minimum salary SGD 5,000', 'University degree'],
          processingTime: '2-4 weeks',
          cost: 'SGD 225'
        },
        livingInfo: {
          averageRent: 'SGD 2,500-4,000/month',
          costOfLiving: 'High',
          climate: 'Tropical',
          culture: ['Multicultural', 'Business-friendly', 'Safe']
        },
        jobMarket: {
          demand: 'High for tech professionals',
          averageSalary: 'SGD 80,000-150,000',
          popularIndustries: ['Finance', 'Technology', 'Logistics'],
          workCulture: 'Professional, multicultural'
        },
        flag: '🇸🇬',
        totalJobs: 2847,
        rating: 4.6
      },
      {
        id: 'jp',
        name: 'Japan',
        nameKr: '일본',
        continent: 'Asia',
        capital: 'Tokyo',
        language: ['Japanese', 'English (business)'],
        currency: 'JPY',
        timezone: 'GMT+9',
        visaInfo: {
          workVisa: 'Engineer/Specialist in Humanities/International Services',
          requirements: ['Bachelor\'s degree', 'Job offer', 'Japanese language preferred'],
          processingTime: '1-3 months',
          cost: '¥4,000'
        },
        livingInfo: {
          averageRent: '¥80,000-150,000/month',
          costOfLiving: 'High in major cities',
          climate: 'Temperate',
          culture: ['Work-life balance improving', 'Respectful', 'Traditional']
        },
        jobMarket: {
          demand: 'Growing for international talent',
          averageSalary: '¥5,000,000-10,000,000',
          popularIndustries: ['Technology', 'Manufacturing', 'Gaming'],
          workCulture: 'Formal, team-oriented'
        },
        flag: '🇯🇵',
        totalJobs: 3456,
        rating: 4.2
      }
    ];
  };

  const getDemoApplications = (): Application[] => {
    return [
      {
        id: '1',
        jobId: '1',
        jobTitle: 'Senior Software Engineer',
        company: 'Google',
        country: 'Singapore',
        status: 'screening',
        appliedDate: '2024-09-20',
        lastUpdate: '2024-09-25',
        notes: '1차 서류심사 통과, 기술면접 대기중'
      }
    ];
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      applied: 'bg-blue-100 text-blue-800',
      screening: 'bg-yellow-100 text-yellow-800',
      interview: 'bg-purple-100 text-purple-800',
      offer: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      applied: '지원완료',
      screening: '서류심사',
      interview: '면접진행',
      offer: '최종합격',
      rejected: '불합격'
    };

    return (
      <Badge className={styles[status as keyof typeof styles]}>
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  const getExperienceBadge = (level: string) => {
    const styles = {
      entry: 'bg-green-100 text-green-800',
      mid: 'bg-blue-100 text-blue-800',
      senior: 'bg-purple-100 text-purple-800',
      lead: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      entry: '신입',
      mid: '경력',
      senior: '시니어',
      lead: '리드'
    };

    return (
      <Badge className={styles[level as keyof typeof styles]}>
        {labels[level as keyof typeof labels]}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="global-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">해외 기업 취업</h1>
              <p className="text-gray-600 mt-2">
                글로벌 기업에서 새로운 도전을 시작해보세요
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <Globe className="w-4 h-4 mr-1" />
                {jobs.length}개 해외 채용
              </Badge>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="직무명, 회사명으로 검색"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-global-search"
                />
              </div>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Select value={selectedContinent} onValueChange={setSelectedContinent}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="대륙" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="Asia">아시아</SelectItem>
                  <SelectItem value="Europe">유럽</SelectItem>
                  <SelectItem value="Americas">아메리카</SelectItem>
                  <SelectItem value="Oceania">오세아니아</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="국가" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 국가</SelectItem>
                  <SelectItem value="Singapore">싱가포르</SelectItem>
                  <SelectItem value="Japan">일본</SelectItem>
                  <SelectItem value="Australia">호주</SelectItem>
                  <SelectItem value="Canada">캐나다</SelectItem>
                  <SelectItem value="Germany">독일</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedExperience} onValueChange={setSelectedExperience}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="경력" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="entry">신입</SelectItem>
                  <SelectItem value="mid">경력</SelectItem>
                  <SelectItem value="senior">시니어</SelectItem>
                  <SelectItem value="lead">리드</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="posted">최신순</SelectItem>
                  <SelectItem value="salary">연봉순</SelectItem>
                  <SelectItem value="deadline">마감순</SelectItem>
                  <SelectItem value="rating">평점순</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="jobs" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="jobs">해외 채용</TabsTrigger>
            <TabsTrigger value="countries">국가 정보</TabsTrigger>
            <TabsTrigger value="applications">지원 현황</TabsTrigger>
            <TabsTrigger value="guides">해외 취업 가이드</TabsTrigger>
          </TabsList>

          <TabsContent value="jobs">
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
                {jobs.map((job) => (
                  <Card key={job.id} className="hover:shadow-lg transition-shadow" data-testid={`job-${job.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <span className="text-2xl">{job.flag}</span>
                            <div className="flex items-center space-x-2">
                              {getExperienceBadge(job.experienceLevel)}
                              <Badge variant="outline">
                                <Globe className="w-3 h-3 mr-1" />
                                {job.workType}
                              </Badge>
                              {job.visaSponsorship && (
                                <Badge variant="secondary">
                                  <Plane className="w-3 h-3 mr-1" />
                                  비자지원
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-900 mb-1">
                            {job.title}
                          </h3>
                          
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="text-lg font-semibold text-blue-600">{job.company}</span>
                            <div className="flex items-center">
                              <div className="flex text-yellow-400">
                                {'★'.repeat(Math.floor(job.rating))}
                              </div>
                              <span className="text-sm text-gray-600 ml-1">
                                {job.rating} ({job.reviews.toLocaleString()}개)
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center text-sm text-gray-600 mb-4">
                            <MapPin className="w-4 h-4 mr-1" />
                            {job.city}, {job.country} • {job.continent}
                          </div>
                          
                          <p className="text-gray-600 mb-4 line-clamp-2">{job.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {job.salaryRange.min} - {job.salaryRange.max}
                            </div>
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              마감: {job.applicationDeadline}
                            </div>
                            <div className="flex items-center">
                              <Users className="w-4 h-4 mr-1" />
                              {job.companySize}명
                            </div>
                            <div className="flex items-center">
                              <Building2 className="w-4 h-4 mr-1" />
                              {job.industry}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {job.skills.slice(0, 6).map((skill, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <h4 className="font-semibold mb-2">주요 요구사항</h4>
                              <ul className="space-y-1">
                                {job.requirements.slice(0, 3).map((req, idx) => (
                                  <li key={idx} className="flex items-start text-gray-600">
                                    <Target className="w-3 h-3 mr-1 mt-0.5 text-blue-500 flex-shrink-0" />
                                    {req}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">주요 혜택</h4>
                              <ul className="space-y-1">
                                {job.benefits.slice(0, 3).map((benefit, idx) => (
                                  <li key={idx} className="flex items-start text-gray-600">
                                    <Award className="w-3 h-3 mr-1 mt-0.5 text-green-500 flex-shrink-0" />
                                    {benefit}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">언어 요구사항</h4>
                              <ul className="space-y-1">
                                {job.languages.map((lang, idx) => (
                                  <li key={idx} className="flex items-center text-gray-600">
                                    <GraduationCap className="w-3 h-3 mr-1 text-purple-500" />
                                    {lang}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-3 ml-6">
                          <div className="text-right">
                            <div className="text-sm text-gray-500">연봉 범위</div>
                            <div className="text-lg font-bold text-green-600">
                              {job.salaryRange.min}
                            </div>
                            <div className="text-sm text-gray-500">
                              ~ {job.salaryRange.max}
                            </div>
                          </div>

                          <div className="flex flex-col space-y-2">
                            {job.applicationUrl && (
                              <Button size="sm" variant="outline" asChild>
                                <a href={job.applicationUrl} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="w-4 h-4 mr-1" />
                                  공식 지원
                                </a>
                              </Button>
                            )}
                            
                            <Button 
                              size="sm"
                              onClick={() => applyToJob(job.id)}
                              data-testid={`button-apply-${job.id}`}
                            >
                              지원하기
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

          <TabsContent value="countries">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {countries.map((country) => (
                <Card key={country.id} className="hover:shadow-lg transition-shadow" data-testid={`country-${country.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <span className="text-4xl">{country.flag}</span>
                      <div>
                        <h3 className="text-xl font-bold">{country.nameKr}</h3>
                        <p className="text-gray-600">{country.name}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="secondary">{country.continent}</Badge>
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm ml-1">{country.rating}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 text-sm">
                      <div>
                        <h4 className="font-semibold mb-2">기본 정보</h4>
                        <div className="grid grid-cols-2 gap-2 text-gray-600">
                          <div>수도: {country.capital}</div>
                          <div>통화: {country.currency}</div>
                          <div>시차: {country.timezone}</div>
                          <div>채용공고: {country.totalJobs}개</div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">비자 정보</h4>
                        <div className="text-gray-600">
                          <p><strong>비자 종류:</strong> {country.visaInfo.workVisa}</p>
                          <p><strong>처리 기간:</strong> {country.visaInfo.processingTime}</p>
                          <p><strong>비용:</strong> {country.visaInfo.cost}</p>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">취업 시장</h4>
                        <div className="text-gray-600">
                          <p><strong>수요:</strong> {country.jobMarket.demand}</p>
                          <p><strong>평균 연봉:</strong> {country.jobMarket.averageSalary}</p>
                          <p><strong>업무 문화:</strong> {country.jobMarket.workCulture}</p>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">인기 산업</h4>
                        <div className="flex flex-wrap gap-1">
                          {country.jobMarket.popularIndustries.map((industry, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {industry}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <Button className="w-full mt-4" data-testid={`button-jobs-${country.id}`}>
                      {country.name} 채용 정보 보기 ({country.totalJobs}개)
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="applications">
            <div className="space-y-4">
              {applications.length > 0 ? (
                applications.map((app) => (
                  <Card key={app.id} className="hover:shadow-md transition-shadow" data-testid={`application-${app.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold mb-2">{app.jobTitle}</h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                            <span className="font-medium">{app.company}</span>
                            <span>• {app.country}</span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                            <div>지원일: {app.appliedDate}</div>
                            <div>최근 업데이트: {app.lastUpdate}</div>
                          </div>
                          {app.notes && (
                            <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                              {app.notes}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center space-x-3 ml-6">
                          {getStatusBadge(app.status)}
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
                  <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">지원한 해외 채용이 없습니다</h3>
                  <p className="text-gray-600">관심있는 해외 채용공고에 지원해보세요.</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="guides">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    해외 취업 준비 가이드
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    해외 취업을 위한 단계별 준비 가이드와 체크리스트
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    다운로드
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Globe className="w-5 h-5 mr-2" />
                    비자 신청 가이드
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    국가별 워킹 비자 신청 절차와 필요 서류 안내
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    자세히 보기
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    해외 취업 성공 사례
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    전주공고 졸업생들의 해외 취업 성공 스토리
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    사례 보기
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