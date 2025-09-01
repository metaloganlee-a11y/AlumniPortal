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
  Trophy, 
  Star,
  Heart,
  MessageCircle,
  Share2,
  Eye,
  Calendar,
  Briefcase,
  GraduationCap,
  TrendingUp,
  Award,
  Users,
  Plus,
  Search,
  Filter,
  ThumbsUp,
  BookOpen,
  Target,
  Lightbulb
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface SuccessStory {
  id: string;
  title: string;
  author: {
    name: string;
    graduationYear: string;
    department: string;
    currentPosition: string;
    currentCompany: string;
    profileImage?: string;
  };
  category: 'employment' | 'entrepreneurship' | 'education' | 'achievement' | 'career_change';
  content: string;
  summary: string;
  timeline: {
    period: string;
    event: string;
    description?: string;
  }[];
  achievements: string[];
  challenges: string[];
  advice: string[];
  keyFactors: string[];
  tags: string[];
  likes: number;
  comments: number;
  views: number;
  shares: number;
  createdAt: string;
  updatedAt: string;
  isLiked?: boolean;
  isBookmarked?: boolean;
  featured: boolean;
  verified: boolean;
  images?: string[];
}

interface Comment {
  id: string;
  storyId: string;
  author: {
    name: string;
    graduationYear?: string;
    profileImage?: string;
  };
  content: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
}

export default function SuccessStoriesPage() {
  const { user } = useAuth();
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  
  // New story form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newStoryTitle, setNewStoryTitle] = useState('');
  const [newStoryContent, setNewStoryContent] = useState('');
  const [newStoryCategory, setNewStoryCategory] = useState('employment');

  useEffect(() => {
    fetchSuccessStories();
    fetchComments();
  }, [searchQuery, selectedCategory, selectedYear, sortBy]);

  const fetchSuccessStories = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        q: searchQuery,
        category: selectedCategory,
        year: selectedYear,
        sort: sortBy,
        limit: '20'
      });

      const res = await apiRequest('GET', `/api/success-stories?${params}`);
      const data = await res.json();
      setStories(data.stories || getDemoStories());
    } catch (error) {
      console.error('Failed to fetch success stories:', error);
      setStories(getDemoStories());
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await apiRequest('GET', '/api/story-comments');
      const data = await res.json();
      setComments(data.comments || getDemoComments());
    } catch (error) {
      console.error('Failed to fetch comments:', error);
      setComments(getDemoComments());
    }
  };

  const createStory = async () => {
    if (!newStoryTitle.trim() || !newStoryContent.trim()) return;
    
    try {
      const res = await apiRequest('POST', '/api/success-stories', {
        title: newStoryTitle,
        content: newStoryContent,
        category: newStoryCategory,
        summary: newStoryContent.substring(0, 200) + '...'
      });
      
      setNewStoryTitle('');
      setNewStoryContent('');
      setShowCreateForm(false);
      fetchSuccessStories();
    } catch (error) {
      console.error('Failed to create story:', error);
    }
  };

  const likeStory = async (storyId: string) => {
    try {
      await apiRequest('POST', `/api/success-stories/${storyId}/like`);
      setStories(stories.map(story => 
        story.id === storyId 
          ? { 
              ...story, 
              likes: story.likes + (story.isLiked ? -1 : 1), 
              isLiked: !story.isLiked 
            }
          : story
      ));
    } catch (error) {
      console.error('Failed to like story:', error);
    }
  };

  const getDemoStories = (): SuccessStory[] => {
    return [
      {
        id: '1',
        title: '전주공고에서 삼성전자까지: 꿈을 현실로 만든 3년의 여정',
        author: {
          name: '김성공',
          graduationYear: '2019',
          department: '컴퓨터과',
          currentPosition: 'SW개발팀 주임',
          currentCompany: '삼성전자',
          profileImage: '👨‍💻'
        },
        category: 'employment',
        content: `안녕하세요! 전주공고 컴퓨터과 2019년 졸업생 김성공입니다. 

오늘은 제가 전주공고를 졸업한 후 삼성전자에 입사하기까지의 여정을 공유하고 싶어 이 글을 씁니다. 

**졸업 직후 (2019년 3월)**
고등학교를 졸업하고 바로 취업을 준비했습니다. 하지만 현실은 생각보다 쉽지 않았죠. 여러 회사에 지원했지만 경험 부족으로 번번히 떨어졌습니다.

**첫 직장 생활 (2019년 6월 - 2021년 8월)**
작은 소프트웨어 회사에서 웹 개발자로 첫 직장 생활을 시작했습니다. 월급은 적었지만, 실무 경험을 쌓을 수 있는 소중한 기회였습니다. 이 시기에 React, Node.js, 데이터베이스 등을 실무에서 배웠습니다.

**자기계발과 준비 (2021년 9월 - 2022년 2월)**
삼성전자를 목표로 본격적인 준비를 시작했습니다. 퇴근 후와 주말을 활용해 알고리즘 공부를 했고, 토이 프로젝트도 여러 개 만들었습니다.

**삼성전자 입사 (2022년 3월)**
드디어 꿈에 그리던 삼성전자에 입사했습니다! 현재는 모바일 앱 개발을 담당하고 있으며, 매일이 새로운 도전의 연속입니다.

후배들에게 꼭 전하고 싶은 말: 포기하지 말고 꾸준히 노력하세요. 전주공고에서 배운 기초가 정말 많은 도움이 됐습니다!`,
        summary: '전주공고 컴퓨터과 졸업 후 3년 만에 삼성전자 SW개발팀에 입사한 성공 스토리',
        timeline: [
          { period: '2019.03', event: '전주공고 컴퓨터과 졸업' },
          { period: '2019.06', event: '첫 직장 입사', description: '웹 개발 회사' },
          { period: '2021.09', event: '이직 준비 시작', description: '알고리즘 공부 및 포트폴리오 제작' },
          { period: '2022.03', event: '삼성전자 입사', description: 'SW개발팀 주임' }
        ],
        achievements: [
          '삼성전자 SW개발팀 입사',
          '연봉 150% 상승',
          '사내 우수사원 선정 (2023)',
          '앱 개발 프로젝트 3건 성공'
        ],
        challenges: [
          '고졸 학력의 한계',
          '대기업 채용 과정의 높은 경쟁률',
          '기술 스택 부족',
          '코딩테스트 준비의 어려움'
        ],
        advice: [
          '기초를 탄탄히 하세요',
          '포트폴리오를 꾸준히 관리하세요',
          '네트워킹의 중요성을 놓치지 마세요',
          '포기하지 말고 꾸준히 도전하세요'
        ],
        keyFactors: [
          '전주공고에서의 탄탄한 기초 교육',
          '첫 직장에서의 실무 경험',
          '꾸준한 자기계발',
          '명확한 목표 설정'
        ],
        tags: ['삼성전자', '대기업취업', 'SW개발', '컴퓨터과', '고졸성공'],
        likes: 234,
        comments: 45,
        views: 1876,
        shares: 23,
        createdAt: '2024-09-15',
        updatedAt: '2024-09-15',
        featured: true,
        verified: true
      },
      {
        id: '2',
        title: '22살에 창업한 이야기: 전주공고 출신 CEO의 스타트업 성장기',
        author: {
          name: '박창업',
          graduationYear: '2018',
          department: '기계과',
          currentPosition: 'CEO',
          currentCompany: '테크이노베이션',
          profileImage: '👨‍💼'
        },
        category: 'entrepreneurship',
        content: `안녕하세요! 전주공고 기계과 출신으로 현재 테크이노베이션의 CEO를 맡고 있는 박창업입니다.

**창업의 시작 (2020년)**
군 전역 후, 취업 대신 창업을 선택했습니다. 전주공고에서 배운 기계 지식과 4차 산업혁명의 만남점을 찾고 싶었어요.

**초기 어려움과 극복**
자금 부족, 팀원 구성의 어려움, 시장 진입의 벽... 모든 것이 쉽지 않았습니다. 하지만 전북창업진흥원의 지원과 선배들의 멘토링으로 하나씩 해결해 나갔습니다.

**성장과 성과**
현재는 직원 15명의 작지만 건실한 회사로 성장했습니다. 스마트 팩토리 솔루션으로 매출 20억을 달성했습니다.

창업을 꿈꾸는 후배들에게: 실패를 두려워하지 마세요. 젊을 때의 실패는 경험이 됩니다!`,
        summary: '전주공고 기계과 졸업생이 22살에 창업하여 연매출 20억 스타트업으로 키운 이야기',
        timeline: [
          { period: '2018.02', event: '전주공고 기계과 졸업' },
          { period: '2020.03', event: '창업 아이디어 구상' },
          { period: '2020.08', event: '테크이노베이션 설립' },
          { period: '2024.03', event: '매출 20억 달성' }
        ],
        achievements: [
          '연매출 20억원 달성',
          '직원 15명 고용 창출',
          '전북 우수 스타트업 선정',
          '특허 3건 등록'
        ],
        challenges: [
          '초기 자금 조달의 어려움',
          '우수 인력 채용의 한계',
          '시장 진입 장벽',
          '기술 개발 리스크'
        ],
        advice: [
          '명확한 비즈니스 모델을 세우세요',
          '좋은 팀원을 만나는 것이 중요해요',
          '정부 지원 사업을 적극 활용하세요',
          '실패를 두려워하지 마세요'
        ],
        keyFactors: [
          '전주공고 기계과에서의 기술적 기초',
          '정부 지원 프로그램 활용',
          '동문 네트워크의 도움',
          '포기하지 않는 의지'
        ],
        tags: ['창업', '스타트업', 'CEO', '기계과', '스마트팩토리'],
        likes: 189,
        comments: 67,
        views: 2341,
        shares: 45,
        createdAt: '2024-09-12',
        updatedAt: '2024-09-12',
        featured: true,
        verified: true
      },
      {
        id: '3',
        title: '늦깎이 대학생에서 교수가 되기까지: 평생학습의 가치',
        author: {
          name: '이학습',
          graduationYear: '2010',
          department: '전자과',
          currentPosition: '교수',
          currentCompany: '전북대학교',
          profileImage: '👨‍🏫'
        },
        category: 'education',
        content: `전주공고 전자과를 졸업하고 10년 후에 대학에 입학한 늦깎이 학생의 이야기를 들려드리고 싶습니다.

**졸업 후 취업 (2010-2020)**
고등학교 졸업 후 전자 회사에서 10년간 일했습니다. 하지만 더 깊이 있는 공부를 하고 싶다는 생각이 계속 있었어요.

**다시 공부의 길로 (2020-2024)**
30살에 전북대 전자공학과에 입학했습니다. 동기들보다 나이는 많았지만, 실무 경험이 있어서 오히려 도움이 됐죠.

**대학원 진학과 연구 (2024-현재)**
학부를 수석으로 졸업하고 현재는 박사과정을 밟고 있습니다. 반도체 연구 분야에서 인정받아 교수직을 제안받았습니다.

나이는 숫자에 불과합니다. 언제든 새로운 도전을 시작할 수 있어요!`,
        summary: '전주공고 졸업 후 10년 만에 대학에 입학하여 교수가 된 평생학습의 사례',
        timeline: [
          { period: '2010.02', event: '전주공고 전자과 졸업' },
          { period: '2020.03', event: '전북대 전자공학과 입학', description: '30세 늦깎이 대학생' },
          { period: '2024.02', event: '학부 수석 졸업' },
          { period: '2024.09', event: '박사과정 입학 및 교수직 제안' }
        ],
        achievements: [
          '전북대 전자공학과 수석 졸업',
          '학술논문 5편 발표',
          '교수직 제안 받음',
          '우수대학원생상 수상'
        ],
        challenges: [
          '나이 차이로 인한 심리적 부담',
          '가정과 학업의 양립',
          '경제적 어려움',
          '기초 수학/물리 보강의 필요성'
        ],
        advice: [
          '나이는 정말 숫자에 불과해요',
          '실무 경험은 큰 자산이 됩니다',
          '목표를 명확히 하고 꾸준히 노력하세요',
          '가족의 지지가 중요해요'
        ],
        keyFactors: [
          '전주공고 전자과의 기초 교육',
          '10년간의 실무 경험',
          '늦은 나이에도 포기하지 않은 의지',
          '가족들의 든든한 지원'
        ],
        tags: ['늦깎이대학생', '평생학습', '교수', '전자과', '전북대'],
        likes: 156,
        comments: 32,
        views: 987,
        shares: 18,
        createdAt: '2024-09-10',
        updatedAt: '2024-09-10',
        featured: false,
        verified: true
      }
    ];
  };

  const getDemoComments = (): Comment[] => {
    return [
      {
        id: '1',
        storyId: '1',
        author: {
          name: '후배김',
          graduationYear: '2023',
          profileImage: '👤'
        },
        content: '정말 감동적인 이야기네요! 저도 삼성전자가 꿈인데 많은 도움이 됐습니다. 혹시 코딩테스트 공부 방법을 좀 더 자세히 알 수 있을까요?',
        createdAt: '2024-09-16',
        likes: 5
      },
      {
        id: '2',
        storyId: '1',
        author: {
          name: '김성공',
          graduationYear: '2019'
        },
        content: '@후배김 코딩테스트는 꾸준한 연습이 가장 중요해요! 백준, 프로그래머스에서 하루에 2-3문제씩 풀어보세요. 언제든지 궁금한 것 있으면 연락주세요!',
        createdAt: '2024-09-17',
        likes: 3
      }
    ];
  };

  const getCategoryBadge = (category: string) => {
    const styles = {
      employment: 'bg-blue-100 text-blue-800',
      entrepreneurship: 'bg-green-100 text-green-800',
      education: 'bg-purple-100 text-purple-800',
      achievement: 'bg-yellow-100 text-yellow-800',
      career_change: 'bg-orange-100 text-orange-800'
    };
    
    const labels = {
      employment: '취업성공',
      entrepreneurship: '창업',
      education: '교육/학업',
      achievement: '성취/수상',
      career_change: '이직/전향'
    };

    return (
      <Badge className={styles[category as keyof typeof styles]}>
        {labels[category as keyof typeof labels]}
      </Badge>
    );
  };

  const getStoryComments = (storyId: string) => {
    return comments.filter(comment => comment.storyId === storyId);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="success-stories-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Trophy className="w-8 h-8 mr-3 text-yellow-600" />
                성공 스토리
              </h1>
              <p className="text-gray-600 mt-2">
                전주공고 동문들의 다양한 성공 경험을 공유합니다
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <BookOpen className="w-4 h-4 mr-1" />
                {stories.length}개 이야기
              </Badge>
              <Button 
                onClick={() => setShowCreateForm(true)}
                data-testid="button-create-story"
              >
                <Plus className="w-4 h-4 mr-2" />
                내 이야기 쓰기
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="키워드, 회사명, 분야로 검색"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-story-search"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="카테고리" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="employment">취업성공</SelectItem>
                  <SelectItem value="entrepreneurship">창업</SelectItem>
                  <SelectItem value="education">교육/학업</SelectItem>
                  <SelectItem value="achievement">성취/수상</SelectItem>
                  <SelectItem value="career_change">이직/전향</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="졸업년도" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 년도</SelectItem>
                  <SelectItem value="2020s">2020년대</SelectItem>
                  <SelectItem value="2010s">2010년대</SelectItem>
                  <SelectItem value="2000s">2000년대</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="latest">최신순</SelectItem>
                  <SelectItem value="popular">인기순</SelectItem>
                  <SelectItem value="views">조회순</SelectItem>
                  <SelectItem value="featured">추천순</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="stories" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="stories">전체 스토리</TabsTrigger>
            <TabsTrigger value="featured">추천 스토리</TabsTrigger>
            <TabsTrigger value="my-stories">내 스토리</TabsTrigger>
          </TabsList>

          <TabsContent value="stories">
            {/* Create Story Form */}
            {showCreateForm && (
              <Card className="mb-6" data-testid="create-story-form">
                <CardHeader>
                  <CardTitle>새 성공 스토리 작성</CardTitle>
                  <CardDescription>
                    동문들에게 영감을 줄 수 있는 성공 경험을 공유해주세요
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      placeholder="스토리 제목"
                      value={newStoryTitle}
                      onChange={(e) => setNewStoryTitle(e.target.value)}
                      data-testid="input-story-title"
                    />
                    <Select value={newStoryCategory} onValueChange={setNewStoryCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="employment">취업성공</SelectItem>
                        <SelectItem value="entrepreneurship">창업</SelectItem>
                        <SelectItem value="education">교육/학업</SelectItem>
                        <SelectItem value="achievement">성취/수상</SelectItem>
                        <SelectItem value="career_change">이직/전향</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Textarea
                    placeholder="성공 스토리를 자세히 작성해주세요. 어려움과 극복 과정, 후배들에게 주고 싶은 조언 등을 포함해주세요."
                    rows={8}
                    value={newStoryContent}
                    onChange={(e) => setNewStoryContent(e.target.value)}
                    data-testid="textarea-story-content"
                  />
                  
                  <div className="flex space-x-2">
                    <Button 
                      onClick={createStory}
                      data-testid="button-submit-story"
                    >
                      스토리 발행
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowCreateForm(false)}
                    >
                      취소
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {loading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="space-y-3">
                        <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-20 bg-gray-200 rounded"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {stories.map((story) => (
                  <Card key={story.id} className="hover:shadow-lg transition-shadow" data-testid={`story-${story.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full flex items-center justify-center text-white text-xl">
                          {story.author.profileImage || '👤'}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            {getCategoryBadge(story.category)}
                            {story.featured && (
                              <Badge variant="secondary">
                                <Star className="w-3 h-3 mr-1" />
                                추천
                              </Badge>
                            )}
                            {story.verified && (
                              <Badge variant="outline">
                                <Award className="w-3 h-3 mr-1" />
                                인증됨
                              </Badge>
                            )}
                          </div>
                          
                          <h2 className="text-xl font-bold text-gray-900 mb-2">
                            {story.title}
                          </h2>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                            <div className="flex items-center space-x-2">
                              <GraduationCap className="w-4 h-4" />
                              <span>{story.author.name}</span>
                              <span>•</span>
                              <span>{story.author.graduationYear}년 졸업</span>
                              <span>•</span>
                              <span>{story.author.department}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                            <div className="flex items-center space-x-2">
                              <Briefcase className="w-4 h-4" />
                              <span>{story.author.currentPosition}</span>
                              <span>@</span>
                              <span className="font-medium">{story.author.currentCompany}</span>
                            </div>
                          </div>
                          
                          <p className="text-gray-700 mb-4 line-clamp-3">
                            {story.summary}
                          </p>
                          
                          <div className="mb-4">
                            <h4 className="font-semibold mb-2 flex items-center">
                              <Target className="w-4 h-4 mr-1 text-green-500" />
                              주요 성과
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {story.achievements.slice(0, 3).map((achievement, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {achievement}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="mb-4">
                            <h4 className="font-semibold mb-2 flex items-center">
                              <Lightbulb className="w-4 h-4 mr-1 text-yellow-500" />
                              핵심 조언
                            </h4>
                            <ul className="space-y-1">
                              {story.advice.slice(0, 2).map((advice, idx) => (
                                <li key={idx} className="text-sm text-gray-600 flex items-start">
                                  <span className="w-4 h-4 rounded-full bg-yellow-100 text-yellow-600 text-xs flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">
                                    {idx + 1}
                                  </span>
                                  {advice}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {story.tags.slice(0, 5).map((tag, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>

                          <div className="flex items-center justify-between border-t pt-4">
                            <div className="flex items-center space-x-6 text-sm text-gray-500">
                              <button
                                onClick={() => likeStory(story.id)}
                                className={`flex items-center space-x-1 hover:text-red-600 transition-colors ${
                                  story.isLiked ? 'text-red-600' : ''
                                }`}
                                data-testid={`button-like-${story.id}`}
                              >
                                <Heart className={`w-4 h-4 ${story.isLiked ? 'fill-current' : ''}`} />
                                <span>{story.likes}</span>
                              </button>
                              
                              <div className="flex items-center space-x-1">
                                <MessageCircle className="w-4 h-4" />
                                <span>{story.comments}</span>
                              </div>
                              
                              <div className="flex items-center space-x-1">
                                <Eye className="w-4 h-4" />
                                <span>{story.views}</span>
                              </div>
                              
                              <div className="flex items-center space-x-1">
                                <Share2 className="w-4 h-4" />
                                <span>{story.shares}</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="outline">
                                전체 보기
                              </Button>
                            </div>
                          </div>

                          {/* Comments Preview */}
                          {getStoryComments(story.id).length > 0 && (
                            <div className="mt-4 pt-4 border-t">
                              <h4 className="font-semibold mb-2">댓글</h4>
                              <div className="space-y-2">
                                {getStoryComments(story.id).slice(0, 2).map((comment) => (
                                  <div key={comment.id} className="bg-gray-50 p-3 rounded">
                                    <div className="flex items-center space-x-2 mb-1">
                                      <span className="font-medium text-sm">{comment.author.name}</span>
                                      {comment.author.graduationYear && (
                                        <span className="text-xs text-gray-500">
                                          {comment.author.graduationYear}년 졸업
                                        </span>
                                      )}
                                      <span className="text-xs text-gray-500">{comment.createdAt}</span>
                                    </div>
                                    <p className="text-sm text-gray-700">{comment.content}</p>
                                    <div className="flex items-center space-x-2 mt-2">
                                      <button className="flex items-center space-x-1 text-xs text-gray-500 hover:text-blue-600">
                                        <ThumbsUp className="w-3 h-3" />
                                        <span>{comment.likes}</span>
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="featured">
            <div className="space-y-6">
              {stories.filter(story => story.featured).map((story) => (
                <Card key={story.id} className="hover:shadow-lg transition-shadow border-2 border-yellow-200">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Star className="w-5 h-5 text-yellow-500 fill-current" />
                      <Badge className="bg-yellow-100 text-yellow-800">추천 스토리</Badge>
                    </div>
                    {/* Same content as regular story */}
                    <h2 className="text-xl font-bold text-gray-900 mb-2">{story.title}</h2>
                    <p className="text-gray-600">{story.summary}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="my-stories">
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">내가 작성한 스토리</h3>
              <p className="text-gray-600 mb-4">아직 작성한 스토리가 없습니다.</p>
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                첫 번째 스토리 작성하기
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}