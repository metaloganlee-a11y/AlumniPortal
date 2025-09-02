import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth.tsx';
import { apiRequest } from '@/lib/queryClient';
import { 
  Users, 
  MessageCircle, 
  Heart,
  Share2,
  Plus,
  Search,
  Filter,
  MapPin,
  Briefcase,
  GraduationCap,
  Calendar,
  Eye,
  ThumbsUp,
  MessageSquare,
  UserPlus
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  authorProfileImage?: string;
  authorGraduationYear?: string;
  authorCompany?: string;
  category: string;
  likes: number;
  comments: number;
  views: number;
  createdAt: string;
  isLiked?: boolean;
  images?: string[];
  tags?: string[];
}

interface AlumniProfile {
  id: string;
  name: string;
  graduationYear: string;
  department: string;
  currentCompany?: string;
  currentPosition?: string;
  location?: string;
  profileImage?: string;
  bio?: string;
  skills?: string[];
  achievements?: string[];
  isConnected?: boolean;
  connectionCount: number;
}

export default function NetworkingPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [alumni, setAlumni] = useState<AlumniProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');

  useEffect(() => {
    fetchPosts();
    fetchAlumni();
  }, [selectedCategory, searchQuery, selectedDepartment, selectedYear]);

  const fetchPosts = async () => {
    try {
      const res = await apiRequest(`/api/posts?category=${selectedCategory}&limit=20`, 'GET');
      const data = await res.json();
      setPosts(data.posts || getDemoPosts());
    } catch (error) {
      console.error('Failed to fetch posts:', error);
      setPosts(getDemoPosts());
    }
  };

  const fetchAlumni = async () => {
    try {
      const params = new URLSearchParams({
        search: searchQuery,
        department: selectedDepartment,
        graduationYear: selectedYear,
        limit: '20'
      });
      
      const res = await apiRequest(`/api/alumni?${params}`, 'GET');
      const data = await res.json();
      setAlumni(data.alumni || getDemoAlumni());
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch alumni:', error);
      setAlumni(getDemoAlumni());
      setLoading(false);
    }
  };

  const createPost = async () => {
    if (!user) {
      alert('로그인이 필요합니다.');
      return;
    }
    
    if (!newPostTitle.trim() || !newPostContent.trim()) return;
    
    try {
      const res = await apiRequest('/api/posts', 'POST', {
        title: newPostTitle,
        content: newPostContent,
        category: selectedCategory
      });
      
      setNewPostTitle('');
      setNewPostContent('');
      fetchPosts();
    } catch (error) {
      console.error('Failed to create post:', error);
    }
  };

  const likePost = async (postId: string) => {
    try {
      await apiRequest('POST', `/api/posts/${postId}/like`);
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, likes: post.likes + (post.isLiked ? -1 : 1), isLiked: !post.isLiked }
          : post
      ));
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  };

  const connectWithAlumni = async (alumniId: string) => {
    try {
      await apiRequest('POST', `/api/alumni/${alumniId}/connect`);
      setAlumni(alumni.map(person => 
        person.id === alumniId 
          ? { ...person, isConnected: !person.isConnected }
          : person
      ));
    } catch (error) {
      console.error('Failed to connect:', error);
    }
  };

  const getDemoPosts = (): Post[] => {
    return [
      {
        id: '1',
        title: '삼성전자 SW개발팀 합격 후기',
        content: '안녕하세요! 전주공고 2019년 졸업생입니다. 이번에 삼성전자 SW개발팀에 합격하게 되어 경험을 공유드려요. 준비 과정에서 가장 중요했던 것은 코딩테스트 준비였습니다...',
        authorId: '1',
        authorName: '김개발',
        authorGraduationYear: '2019',
        authorCompany: '삼성전자',
        category: 'employment',
        likes: 45,
        comments: 12,
        views: 234,
        createdAt: '2024-09-10',
        images: [],
        tags: ['삼성전자', '합격후기', 'SW개발']
      },
      {
        id: '2',
        title: '전주공고 동문 모임 공지',
        content: '안녕하세요! 전주공고 2015-2020년 졸업생들의 정기 모임을 계획하고 있습니다. 일시: 2024년 10월 12일 토요일 오후 6시, 장소: 전주 한옥마을 근처 한정식당',
        authorId: '2',
        authorName: '박연결',
        authorGraduationYear: '2018',
        authorCompany: '동문회',
        category: 'event',
        likes: 32,
        comments: 18,
        views: 189,
        createdAt: '2024-09-08',
        tags: ['동문모임', '전주', '네트워킹']
      },
      {
        id: '3',
        title: 'AI/ML 분야 진출 조언 구합니다',
        content: '현재 웹 개발을 하고 있는데, AI/ML 분야로 전향을 생각하고 있습니다. 관련 분야에서 일하고 계신 선배님들의 조언을 구합니다. 어떤 공부를 해야 할까요?',
        authorId: '3',
        authorName: '이질문',
        authorGraduationYear: '2021',
        category: 'question',
        likes: 23,
        comments: 15,
        views: 156,
        createdAt: '2024-09-07',
        tags: ['AI', 'ML', '진로상담', '질문']
      }
    ];
  };

  const getDemoAlumni = (): AlumniProfile[] => {
    return [
      {
        id: '1',
        name: '김개발',
        graduationYear: '2019',
        department: '컴퓨터과',
        currentCompany: '삼성전자',
        currentPosition: 'SW개발팀 주임',
        location: '수원시',
        bio: '전주공고에서 기초를 다지고 현재 삼성전자에서 모바일 앱 개발을 담당하고 있습니다.',
        skills: ['React Native', 'JavaScript', 'Kotlin', 'Swift'],
        achievements: ['삼성전자 우수사원 2023', '앱 개발 경진대회 1위'],
        connectionCount: 45,
        profileImage: '👨‍💻'
      },
      {
        id: '2',
        name: '박연결',
        graduationYear: '2018',
        department: '전자과',
        currentCompany: 'LG전자',
        currentPosition: '하드웨어 엔지니어',
        location: '서울시',
        bio: '전자 회로 설계 및 하드웨어 개발 전문가입니다.',
        skills: ['Circuit Design', 'PCB Layout', 'Embedded Systems'],
        achievements: ['LG전자 기술혁신상 2022'],
        connectionCount: 38,
        profileImage: '👩‍🔧'
      },
      {
        id: '3',
        name: '최창업',
        graduationYear: '2017',
        department: '기계과',
        currentCompany: '테크스타트업 (대표)',
        currentPosition: 'CEO',
        location: '전주시',
        bio: '전주공고 졸업 후 기계 자동화 분야에서 창업하여 성공한 스타트업을 운영하고 있습니다.',
        skills: ['기계설계', '자동화', '경영', '리더십'],
        achievements: ['청년창업 우수상 2021', '전북 스타트업 대상'],
        connectionCount: 67,
        profileImage: '👨‍💼'
      }
    ];
  };

  const categories = [
    { value: 'general', label: '일반' },
    { value: 'employment', label: '취업/이직' },
    { value: 'question', label: '질문/조언' },
    { value: 'event', label: '모임/행사' },
    { value: 'news', label: '소식' }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="networking-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">동문 네트워킹</h1>
              <p className="text-gray-600 mt-2">
                전주공고 동문들과 소통하고 네트워크를 만들어보세요
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <Users className="w-4 h-4 mr-1" />
                {alumni.length.toLocaleString()}명 동문
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="posts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="posts">게시판</TabsTrigger>
            <TabsTrigger value="alumni">동문 찾기</TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-6">
            {/* 새 게시글 작성 */}
            {user ? (
              <Card data-testid="create-post-card">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Plus className="w-5 h-5 mr-2" />
                    새 게시글 작성
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="카테고리 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Input
                    placeholder="제목을 입력하세요"
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    data-testid="input-post-title"
                  />
                  
                  <Textarea
                    placeholder="내용을 입력하세요"
                    rows={4}
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    data-testid="textarea-post-content"
                  />
                  
                  <Button 
                    onClick={createPost} 
                    className="w-full"
                    data-testid="button-create-post"
                  >
                    게시글 작성
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card data-testid="login-required-card">
                <CardContent className="text-center py-8">
                  <MessageCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">게시글 작성하기</h3>
                  <p className="text-gray-600 mb-4">
                    동문들과 소통하려면 로그인이 필요합니다.
                  </p>
                  <Button asChild>
                    <Link href="/login">로그인하기</Link>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* 게시글 목록 */}
            <div className="space-y-4">
              {posts.map((post) => (
                <Card key={post.id} className="hover:shadow-md transition-shadow" data-testid={`post-${post.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-lg">👤</span>
                        </div>
                        <div>
                          <p className="font-semibold">{post.authorName}</p>
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <span>{post.authorGraduationYear}년 졸업</span>
                            {post.authorCompany && (
                              <>
                                <span>•</span>
                                <span>{post.authorCompany}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <Badge variant="secondary">
                        {categories.find(c => c.value === post.category)?.label}
                      </Badge>
                    </div>

                    <h3 className="text-lg font-semibold mb-2">{post.title}</h3>
                    <p className="text-gray-600 mb-4">{post.content}</p>

                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {post.tags.map((tag, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center space-x-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => likePost(post.id)}
                          className={`flex items-center space-x-1 ${post.isLiked ? 'text-red-600' : ''}`}
                          data-testid={`button-like-${post.id}`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          <span>{post.likes}</span>
                        </Button>
                        
                        <div className="flex items-center space-x-1">
                          <MessageSquare className="w-4 h-4" />
                          <span>{post.comments}</span>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          <Eye className="w-4 h-4" />
                          <span>{post.views}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{post.createdAt}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="alumni" className="space-y-6">
            {/* 동문 검색 */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="동문 이름, 회사명으로 검색"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                        data-testid="input-alumni-search"
                      />
                    </div>
                  </div>
                  <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="학과" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">전체 학과</SelectItem>
                      <SelectItem value="computer">컴퓨터과</SelectItem>
                      <SelectItem value="electronic">전자과</SelectItem>
                      <SelectItem value="mechanical">기계과</SelectItem>
                      <SelectItem value="architecture">건축과</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="졸업년도" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">전체</SelectItem>
                      <SelectItem value="2024">2024년</SelectItem>
                      <SelectItem value="2023">2023년</SelectItem>
                      <SelectItem value="2022">2022년</SelectItem>
                      <SelectItem value="2021">2021년</SelectItem>
                      <SelectItem value="2020">2020년</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* 동문 목록 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {alumni.map((person) => (
                <Card key={person.id} className="hover:shadow-lg transition-shadow" data-testid={`alumni-${person.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl">
                        {person.profileImage || '👤'}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{person.name}</h3>
                        <p className="text-sm text-gray-600">{person.graduationYear}년 졸업</p>
                        <p className="text-sm text-gray-600">{person.department}</p>
                      </div>
                    </div>

                    {person.currentCompany && (
                      <div className="flex items-center space-x-2 mb-2">
                        <Briefcase className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{person.currentCompany}</span>
                      </div>
                    )}

                    {person.currentPosition && (
                      <div className="flex items-center space-x-2 mb-2">
                        <GraduationCap className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{person.currentPosition}</span>
                      </div>
                    )}

                    {person.location && (
                      <div className="flex items-center space-x-2 mb-4">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{person.location}</span>
                      </div>
                    )}

                    {person.bio && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{person.bio}</p>
                    )}

                    {person.skills && person.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {person.skills.slice(0, 3).map((skill, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {person.skills.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{person.skills.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        <Users className="w-3 h-3 inline mr-1" />
                        연결 {person.connectionCount}
                      </span>
                      <Button
                        size="sm"
                        variant={person.isConnected ? "secondary" : "default"}
                        onClick={() => connectWithAlumni(person.id)}
                        data-testid={`button-connect-${person.id}`}
                      >
                        <UserPlus className="w-4 h-4 mr-1" />
                        {person.isConnected ? '연결됨' : '연결하기'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}