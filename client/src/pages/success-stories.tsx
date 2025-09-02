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
  Lightbulb,
  Send,
  Music,
  Sparkles,
  Crown,
  Mic2,
  Camera,
  Globe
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
    profileImage: string;
    socialLinks?: string[];
  };
  category: 'employment' | 'entrepreneurship' | 'education' | 'achievement' | 'career_change' | 'entertainment';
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
    profileImage: string;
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
  const [newComment, setNewComment] = useState('');
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  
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

      const res = await apiRequest(`/api/success-stories?${params}`, 'GET');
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
      const res = await apiRequest('/api/story-comments', 'GET');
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
      const res = await apiRequest('/api/success-stories', 'POST', {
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

  const addComment = async (storyId: string) => {
    if (!newComment.trim()) return;
    
    try {
      await apiRequest('POST', `/api/success-stories/${storyId}/comments`, {
        content: newComment
      });
      setNewComment('');
      fetchComments();
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const getDemoStories = (): SuccessStory[] => {
    return [
      {
        id: '1',
        title: '전주공고에서 K-POP 메이크업 아티스트까지: 꿈을 향한 끝없는 도전',
        author: {
          name: '이미래',
          graduationYear: '2020',
          department: '미용과',
          currentPosition: 'K-POP 아티스트 메이크업 디렉터',
          currentCompany: 'HYBE Entertainment',
          profileImage: '💄',
          socialLinks: ['@mirae_makeup', 'youtube.com/miraebeauty']
        },
        category: 'entertainment',
        content: `안녕하세요! 전주공고 미용과 출신으로 현재 HYBE에서 K-POP 아티스트들의 메이크업을 담당하고 있는 이미래입니다. ✨

**학창시절의 꿈 (2017-2020)**
고등학교 시절부터 K-POP과 뷰티에 관심이 많았어요. 특히 아이돌들의 무대 메이크업을 보면서 "나도 저런 아름다운 메이크업을 만들어보고 싶다"는 생각을 했죠.

**첫 도전과 실패 (2020-2021)**
졸업 후 바로 연예계에 도전했지만, 경험 부족으로 많은 어려움을 겪었어요. 작은 살롱에서 일하며 기초를 다졌습니다.

**전문 교육과 실력 향상 (2021-2022)**
서울의 전문 메이크업 아카데미에 입학해서 1년간 집중적으로 공부했어요. 특히 무대 메이크업과 특수 메이크업에 특화된 기술을 익혔습니다.

**꿈의 무대 진출 (2022-현재)**
드디어 HYBE에 입사해서 BTS, NewJeans, LE SSERAFIM 등의 메이크업을 담당하게 되었어요! 매일이 꿈만 같아요.

후배들에게: 자신의 꿈을 포기하지 마세요. K-POP 산업은 정말 다양한 기회가 있답니다! 🌟`,
        summary: '전주공고 미용과 졸업생이 K-POP 메이크업 아티스트로 성공한 감동적인 이야기',
        timeline: [
          { period: '2020.02', event: '전주공고 미용과 졸업' },
          { period: '2021.03', event: '서울 메이크업 아카데미 입학' },
          { period: '2022.06', event: 'HYBE Entertainment 입사' },
          { period: '2024.01', event: '메이크업 디렉터 승진' }
        ],
        achievements: [
          'HYBE 메이크업 디렉터 승진',
          '국제 뷰티 어워드 수상',
          'K-POP 메이크업 트렌드 선도',
          '유튜브 구독자 50만명 달성'
        ],
        challenges: [
          '서울 생활 적응의 어려움',
          '치열한 경쟁 환경',
          '완벽함을 요구하는 업계 압박',
          '불규칙한 스케줄 관리'
        ],
        advice: [
          '기초 실력을 탄탄히 하세요',
          '트렌드에 민감하세요',
          '네트워킹을 소중히 하세요',
          '포트폴리오를 꾸준히 업데이트하세요'
        ],
        keyFactors: [
          '전주공고 미용과의 체계적인 교육',
          '끊임없는 자기계발',
          '포기하지 않는 의지',
          'K-POP에 대한 진정한 열정'
        ],
        tags: ['K-POP', '메이크업', 'HYBE', '뷰티', '미용과'],
        likes: 1247,
        comments: 89,
        views: 15632,
        shares: 234,
        createdAt: '2024-09-20',
        updatedAt: '2024-09-20',
        featured: true,
        verified: true
      },
      {
        id: '2',
        title: '춤으로 세계를 정복한 댄서: 백업 댄서에서 안무가까지',
        author: {
          name: '박댄스',
          graduationYear: '2019',
          department: '체육과',
          currentPosition: '글로벌 안무가',
          currentCompany: 'YG Entertainment',
          profileImage: '🕺',
          socialLinks: ['@parkdance_official', 'tiktok.com/@parkdance']
        },
        category: 'entertainment',
        content: `전주공고 체육과에서 시작된 제 춤 인생 이야기를 들려드릴게요! 💃

**고등학교 시절 (2016-2019)**
체육과에 입학했지만, 사실 제 꿈은 댄서였어요. 방과 후에는 항상 댄스 연습실에 있었죠.

**서울 진출과 고군분투 (2019-2021)**
졸업 후 서울로 올라와 여러 댄스 크루에서 활동했어요. 생계를 위해 아르바이트를 병행하며 춤 실력을 갈고닦았습니다.

**백업 댄서로의 첫 데뷔 (2021-2023)**
드디어 YG의 여러 아티스트 백업 댄서로 활동하기 시작했어요! BLACKPINK의 월드투어에도 참여했답니다.

**안무가로의 도약 (2023-현재)**
제가 만든 안무가 아티스트들에게 채택되면서 본격적인 안무가의 길을 걷게 되었어요. 이제는 해외 아티스트들과도 작업하고 있습니다!

춤을 꿈꾸는 후배들아, 절대 포기하지 마세요! 🔥`,
        summary: '전주공고 체육과 출신이 글로벌 안무가로 성장한 열정적인 스토리',
        timeline: [
          { period: '2019.02', event: '전주공고 체육과 졸업' },
          { period: '2021.05', event: '첫 백업 댄서 데뷔' },
          { period: '2022.08', event: 'BLACKPINK 월드투어 참여' },
          { period: '2023.12', event: '글로벌 안무가로 독립' }
        ],
        achievements: [
          'BLACKPINK 월드투어 백업 댄서',
          '해외 유명 아티스트와 콜라보',
          '댄스 비디오 조회수 1억뷰 돌파',
          '국제 댄스 페스티벌 대상 수상'
        ],
        challenges: [
          '경제적 어려움',
          '치열한 오디션 경쟁',
          '부상 위험성',
          '불안정한 수입'
        ],
        advice: [
          '기본기를 절대 소홀히 하지 마세요',
          '다양한 장르를 경험해보세요',
          '몸 관리가 가장 중요해요',
          '기회는 준비된 자에게 온답니다'
        ],
        keyFactors: [
          '전주공고 체육과의 체계적인 신체 훈련',
          '끊임없는 연습과 자기계발',
          '포기하지 않는 불굴의 의지',
          '춤에 대한 순수한 열정'
        ],
        tags: ['댄스', '안무가', 'YG', 'BLACKPINK', '체육과'],
        likes: 987,
        comments: 156,
        views: 23456,
        shares: 345,
        createdAt: '2024-09-18',
        updatedAt: '2024-09-18',
        featured: true,
        verified: true
      },
      {
        id: '3',
        title: 'AI로 음악을 만드는 프로듀서: 기술과 예술의 만남',
        author: {
          name: '김테크뮤직',
          graduationYear: '2018',
          department: '컴퓨터과',
          currentPosition: 'AI 음악 프로듀서',
          currentCompany: 'SM Entertainment',
          profileImage: '🎵',
          socialLinks: ['@tech_music_kim', 'soundcloud.com/techmusic']
        },
        category: 'achievement',
        content: `전주공고 컴퓨터과에서 시작된 저의 AI 음악 제작 여정을 소개합니다! 🎹

**프로그래밍과 음악의 만남 (2015-2018)**
고등학교 때부터 코딩을 좋아했지만, 동시에 음악에도 관심이 많았어요. "두 가지를 결합할 수 있을까?"라는 궁금증에서 모든 것이 시작됐죠.

**대학에서의 전공과 음악 활동 (2018-2022)**
컴퓨터공학과에 진학해서 AI와 머신러닝을 공부하면서, 동시에 컴퓨터 음악과 수업도 들었어요.

**첫 AI 작곡 프로그램 개발 (2022-2023)**
졸업 프로젝트로 AI 작곡 프로그램을 만들었는데, 이게 큰 화제가 되었어요! SM에서 연락이 왔을 때는 정말 깜짝 놀랐답니다.

**K-POP과 AI 기술의 융합 (2023-현재)**
현재는 SM의 여러 아티스트들을 위한 AI 음악 제작 도구를 개발하고 있어요. aespa의 몇 곡에도 제 기술이 적용되었답니다!

기술과 예술, 둘 다 포기하지 않아서 정말 다행이에요! 🚀`,
        summary: '전주공고 컴퓨터과 졸업생이 AI 기술로 K-POP 음악 제작의 새로운 장을 연 이야기',
        timeline: [
          { period: '2018.02', event: '전주공고 컴퓨터과 졸업' },
          { period: '2022.02', event: '컴퓨터공학과 졸업' },
          { period: '2022.08', event: '첫 AI 작곡 프로그램 개발' },
          { period: '2023.06', event: 'SM Entertainment 입사' }
        ],
        achievements: [
          'SM Entertainment AI 팀 리드',
          'aespa 앨범에 기술 적용',
          'AI 음악 특허 5건 등록',
          '국제 AI 컨퍼런스 발표'
        ],
        challenges: [
          '예술가들의 AI 기술 거부감',
          '창작과 기술의 균형 맞추기',
          '저작권 문제 해결',
          '기술 발전 속도 따라가기'
        ],
        advice: [
          '서로 다른 분야를 연결해보세요',
          '기술만이 아닌 인문학적 소양도 중요해요',
          '실패를 두려워하지 마세요',
          '끊임없이 실험하고 도전하세요'
        ],
        keyFactors: [
          '전주공고 컴퓨터과의 탄탄한 기초',
          '음악에 대한 순수한 사랑',
          '새로운 기술에 대한 호기심',
          '문제 해결 능력'
        ],
        tags: ['AI', '음악제작', 'SM', 'aespa', '컴퓨터과'],
        likes: 756,
        comments: 234,
        views: 18765,
        shares: 167,
        createdAt: '2024-09-16',
        updatedAt: '2024-09-16',
        featured: true,
        verified: true
      },
      {
        id: '4',
        title: '글로벌 패션 브랜드 런칭: 한복에서 하이패션까지',
        author: {
          name: '송패션',
          graduationYear: '2017',
          department: '의상디자인과',
          currentPosition: '글로벌 패션 브랜드 CEO',
          currentCompany: 'SEOUL VIBES',
          profileImage: '👗',
          socialLinks: ['@seoul_vibes_official', 'seoulvibes.com']
        },
        category: 'entrepreneurship',
        content: `전주공고 의상디자인과에서 시작된 저의 글로벌 패션 여정을 소개해드릴게요! 👑

**한복 디자이너의 꿈 (2014-2017)**
고등학교 때는 전통 한복을 현대적으로 재해석하는 것이 꿈이었어요. 전주의 한옥마을에서 영감을 많이 받았죠.

**런던에서의 유학과 도전 (2017-2021)**
졸업 후 런던 패션 스쿨에 진학했어요. 서양의 패션과 동양의 미학을 융합하는 방법을 연구했습니다.

**브랜드 런칭과 성장 (2021-현재)**
SEOUL VIBES라는 브랜드를 런칭했어요! 한국의 전통 미학을 현대 패션에 녹여낸 디자인으로 뉴욕 패션위크에도 참여했답니다.

**K-POP 스타들과의 협업**
최근에는 여러 K-POP 아티스트들의 무대 의상도 제작하고 있어요. IVE, (G)I-DLE의 의상을 맡기도 했답니다!

전통과 현대의 만남, 정말 아름답지 않나요? ✨`,
        summary: '전주공고 의상디자인과 출신이 전통 한복을 현대적으로 재해석한 글로벌 브랜드를 런칭한 성공기',
        timeline: [
          { period: '2017.02', event: '전주공고 의상디자인과 졸업' },
          { period: '2021.06', event: '런던 패션 스쿨 졸업' },
          { period: '2021.09', event: 'SEOUL VIBES 브랜드 런칭' },
          { period: '2024.02', event: '뉴욕 패션위크 참여' }
        ],
        achievements: [
          '뉴욕 패션위크 참여',
          'K-POP 아티스트 의상 제작',
          '글로벌 온라인 매출 50억원',
          '영국 패션 어워드 신인상 수상'
        ],
        challenges: [
          '해외 시장 진출의 어려움',
          '전통과 현대의 균형 맞추기',
          '글로벌 공급망 구축',
          '브랜드 인지도 상승'
        ],
        advice: [
          '자신만의 색깔을 찾으세요',
          '전통을 공부하되 현대적으로 해석하세요',
          '글로벌 마인드를 키우세요',
          '지속적인 혁신이 중요해요'
        ],
        keyFactors: [
          '전주공고 의상디자인과의 체계적인 교육',
          '전주 전통문화에서 받은 영감',
          '해외 유학 경험',
          'K-패션에 대한 통찰력'
        ],
        tags: ['패션', '브랜드', '한복', '의상디자인', 'K-POP'],
        likes: 1156,
        comments: 78,
        views: 21098,
        shares: 289,
        createdAt: '2024-09-14',
        updatedAt: '2024-09-14',
        featured: true,
        verified: true
      },
      {
        id: '5',
        title: '유튜브 크리에이터에서 MCN 대표까지: 콘텐츠의 힘',
        author: {
          name: '최크리에이터',
          graduationYear: '2019',
          department: '방송영상과',
          currentPosition: 'MCN 대표',
          currentCompany: 'CREATOR HOUSE',
          profileImage: '📺',
          socialLinks: ['@creator_choi', 'youtube.com/creatorchoi']
        },
        category: 'entrepreneurship',
        content: `전주공고 방송영상과에서 시작된 저의 크리에이터 성장기를 들려드려요! 🎬

**고등학생 유튜버의 시작 (2016-2019)**
고등학교 2학년 때부터 유튜브를 시작했어요. 처음엔 일상 브이로그였지만, 점점 K-POP 리뷰와 댄스 커버로 방향을 잡았죠.

**구독자 백만의 꿈 실현 (2019-2021)**
졸업 후 본격적으로 유튜브에 집중했어요. K-POP 신곡 리뷰와 아이돌 분석 영상으로 구독자 100만을 달성했습니다!

**MCN 사업 시작 (2021-2023)**
다른 크리에이터들을 도와주고 싶어서 MCN 회사를 설립했어요. 지금은 200명 이상의 크리에이터를 매니지먼트하고 있답니다.

**글로벌 진출 (2023-현재)**
한국 크리에이터들의 해외 진출을 도우면서, K-콘텐츠의 글로벌 확산에 기여하고 있어요!

콘텐츠로 세상을 바꿀 수 있다는 걸 보여드리고 싶어요! 💪`,
        summary: '전주공고 방송영상과 출신이 유튜브 크리에이터에서 MCN 대표로 성장한 디지털 미디어 성공기',
        timeline: [
          { period: '2017.03', event: '유튜브 채널 개설' },
          { period: '2019.02', event: '전주공고 방송영상과 졸업' },
          { period: '2020.08', event: '구독자 100만 달성' },
          { period: '2021.12', event: 'CREATOR HOUSE 설립' }
        ],
        achievements: [
          '유튜브 구독자 150만명',
          'MCN 회사 대표',
          '크리에이터 200명 매니지먼트',
          '한국 콘텐츠 진흥원 우수상 수상'
        ],
        challenges: [
          '유튜브 알고리즘 변화 대응',
          '광고 수익 불안정성',
          '크리에이터 매니지먼트의 어려움',
          '해외 진출 전략 수립'
        ],
        advice: [
          '꾸준함이 가장 중요해요',
          '트렌드에 민감하되 본인만의 색깔을 유지하세요',
          '시청자와의 소통을 게을리하지 마세요',
          '다양한 플랫폼을 활용하세요'
        ],
        keyFactors: [
          '전주공고 방송영상과의 전문 교육',
          'K-POP에 대한 깊은 이해',
          '콘텐츠 기획 능력',
          '비즈니스 마인드'
        ],
        tags: ['유튜브', 'MCN', '크리에이터', '방송영상과', 'K-POP'],
        likes: 892,
        comments: 167,
        views: 16543,
        shares: 203,
        createdAt: '2024-09-12',
        updatedAt: '2024-09-12',
        featured: false,
        verified: true
      },
      {
        id: '6',
        title: '게임 개발자에서 메타버스 선구자까지: 새로운 세상 만들기',
        author: {
          name: '정메타버스',
          graduationYear: '2016',
          department: '게임개발과',
          currentPosition: '메타버스 플랫폼 CTO',
          currentCompany: 'VIRTUAL WORLD',
          profileImage: '🎮',
          socialLinks: ['@metaverse_jung', 'virtualworld.com']
        },
        category: 'achievement',
        content: `전주공고 게임개발과에서 시작된 저의 메타버스 개발 여정입니다! 🌐

**게임 개발의 꿈 (2013-2016)**
고등학교 때부터 게임을 만드는 것이 꿈이었어요. 특히 사람들이 모여서 소통할 수 있는 온라인 세상을 만들고 싶었죠.

**게임 회사에서의 실무 경험 (2016-2020)**
졸업 후 여러 게임 회사에서 일하면서 VR/AR 기술에 관심을 갖게 되었어요. 당시엔 아직 메타버스라는 용어도 생소했죠.

**메타버스 플랫폼 개발 (2020-현재)**
코로나19를 기점으로 본격적인 메타버스 플랫폼 개발을 시작했어요. 이제는 월 사용자 500만명의 플랫폼을 운영하고 있답니다!

**K-POP과의 만남**
저희 플랫폼에서 K-POP 아티스트들의 가상 콘서트도 열어요! NewJeans, LE SSERAFIM의 메타버스 콘서트를 성공적으로 진행했답니다.

미래의 세상을 만들어가는 일, 정말 흥미진진해요! 🚀`,
        summary: '전주공고 게임개발과 출신이 메타버스 플랫폼 CTO로 성장하여 새로운 디지털 세상을 창조한 이야기',
        timeline: [
          { period: '2016.02', event: '전주공고 게임개발과 졸업' },
          { period: '2020.03', event: '메타버스 플랫폼 개발 시작' },
          { period: '2022.01', event: 'VIRTUAL WORLD CTO 취임' },
          { period: '2023.11', event: 'K-POP 메타버스 콘서트 성공' }
        ],
        achievements: [
          '메타버스 플랫폼 월 사용자 500만명',
          'K-POP 메타버스 콘서트 성공',
          '메타버스 기술 특허 12건',
          'VR/AR 기술 대상 수상'
        ],
        challenges: [
          '새로운 기술의 안정성 확보',
          '사용자 경험 최적화',
          '콘텐츠 저작권 이슈',
          '글로벌 시장 경쟁'
        ],
        advice: [
          '새로운 기술을 두려워하지 마세요',
          '사용자 관점에서 생각하세요',
          '창의적인 아이디어를 실현해보세요',
          '팀워크가 무엇보다 중요해요'
        ],
        keyFactors: [
          '전주공고 게임개발과의 체계적인 교육',
          '새로운 기술에 대한 호기심',
          '사용자 중심의 사고',
          '끊임없는 기술 학습'
        ],
        tags: ['메타버스', '게임개발', 'VR', 'AR', 'K-POP'],
        likes: 1034,
        comments: 89,
        views: 19876,
        shares: 156,
        createdAt: '2024-09-10',
        updatedAt: '2024-09-10',
        featured: true,
        verified: true
      },
      {
        id: '7',
        title: '스타트업에서 대기업까지: 개발자의 성장 스토리',
        author: {
          name: '김개발자',
          graduationYear: '2018',
          department: '소프트웨어과',
          currentPosition: 'Principal Engineer',
          currentCompany: 'Kakao',
          profileImage: '💻',
          socialLinks: ['@dev_kim', 'github.com/devkim']
        },
        category: 'employment',
        content: `전주공고 소프트웨어과에서 시작된 저의 개발자 여정을 공유합니다! 👨‍💻

**코딩의 첫 걸음 (2015-2018)**
고등학교 때는 단순히 컴퓨터가 좋아서 소프트웨어과에 입학했어요. 하지만 점점 프로그래밍의 매력에 빠져들게 되었죠.

**스타트업에서의 치열한 경험 (2018-2021)**
졸업 후 작은 스타트업에서 풀스택 개발자로 시작했어요. 모든 것을 다 해야 했지만, 그만큼 빠르게 성장할 수 있었습니다.

**네이버로의 이직 (2021-2023)**
실력을 인정받아 네이버로 이직했어요! 웹툰 서비스 개발팀에서 백엔드 엔지니어로 일했습니다.

**카카오의 Principal Engineer (2023-현재)**
현재는 카카오톡의 핵심 시스템을 담당하고 있어요. 수억 명이 사용하는 서비스를 만든다는 것이 정말 큰 책임감과 보람을 줍니다.

개발자의 길은 끝이 없는 학습의 연속이에요! 📚`,
        summary: '전주공고 소프트웨어과 출신이 스타트업부터 카카오까지 성장한 개발자 커리어 스토리',
        timeline: [
          { period: '2018.02', event: '전주공고 소프트웨어과 졸업' },
          { period: '2018.03', event: '스타트업 풀스택 개발자' },
          { period: '2021.06', event: '네이버 백엔드 엔지니어' },
          { period: '2023.09', event: '카카오 Principal Engineer' }
        ],
        achievements: [
          '카카오 Principal Engineer 승진',
          '오픈소스 프로젝트 1만 스타',
          '개발자 컨퍼런스 발표 20회',
          '기술 블로그 누적 조회수 100만'
        ],
        challenges: [
          '빠르게 변하는 기술 스택',
          '대용량 트래픽 처리',
          '코드 품질과 성능의 균형',
          '팀 리드 역할의 어려움'
        ],
        advice: [
          '기초를 탄탄히 하세요',
          '꾸준한 학습이 가장 중요해요',
          '오픈소스에 기여해보세요',
          '동료들과 적극적으로 소통하세요'
        ],
        keyFactors: [
          '전주공고 소프트웨어과의 체계적인 교육',
          '스타트업에서의 다양한 경험',
          '끊임없는 자기계발',
          '문제 해결 능력'
        ],
        tags: ['개발자', '카카오', '백엔드', '소프트웨어과', '스타트업'],
        likes: 678,
        comments: 134,
        views: 12345,
        shares: 89,
        createdAt: '2024-09-08',
        updatedAt: '2024-09-08',
        featured: false,
        verified: true
      },
      {
        id: '8',
        title: '요리사에서 글로벌 셰프까지: 미슐랭 스타의 꿈',
        author: {
          name: '이요리왕',
          graduationYear: '2015',
          department: '조리과',
          currentPosition: '미슐랭 레스토랑 총주방장',
          currentCompany: 'SEOUL KITCHEN',
          profileImage: '👨‍🍳',
          socialLinks: ['@chef_lee', 'seoulkitchen.com']
        },
        category: 'achievement',
        content: `전주공고 조리과에서 시작된 저의 요리 여정을 소개합니다! 🍳

**요리의 기초를 배우다 (2012-2015)**
전주의 맛집 거리에서 자란 저에게 조리과는 자연스러운 선택이었어요. 한식의 기본기부터 차근차근 배웠죠.

**프랑스 유학과 도전 (2015-2019)**
고등학교 졸업 후 프랑스 르 코르동 블루에서 서양 요리를 배웠어요. 언어 장벽과 문화 차이가 힘들었지만, 요리에 대한 열정으로 버텨냈습니다.

**한식의 재발견 (2019-2022)**
프랑스에서 돌아와 한식을 현대적으로 재해석하는 작업을 시작했어요. 전주의 전통 음식에 프렌치 기법을 접목했죠.

**미슐랭 가이드 등재 (2022-현재)**
드디어 제 레스토랑이 미슐랭 가이드에 등재되었어요! 한국의 맛을 세계에 알리는 것이 저의 사명입니다.

요리는 사랑입니다. 그 마음을 담아 계속 도전하겠어요! ❤️`,
        summary: '전주공고 조리과 졸업생이 프랑스 유학을 통해 미슐랭 레스토랑 셰프가 된 감동적인 성공 스토리',
        timeline: [
          { period: '2015.02', event: '전주공고 조리과 졸업' },
          { period: '2019.06', event: '르 코르동 블루 졸업' },
          { period: '2020.12', event: 'SEOUL KITCHEN 오픈' },
          { period: '2022.11', event: '미슐랭 가이드 등재' }
        ],
        achievements: [
          '미슐랭 가이드 등재',
          '아시아 베스트 셰프 50 선정',
          '한식 글로벌화 공로상 수상',
          '요리책 베스트셀러 작가'
        ],
        challenges: [
          '해외 유학 시 언어 장벽',
          '전통과 현대의 균형 맞추기',
          '높은 임대료와 운영비',
          '완벽주义적 성격으로 인한 스트레스'
        ],
        advice: [
          '기본기를 절대 소홀히하지 마세요',
          '다양한 문화의 요리를 경험하세요',
          '자신만의 철학을 가지세요',
          '고객의 입장에서 생각하세요'
        ],
        keyFactors: [
          '전주공고 조리과의 탄탄한 한식 교육',
          '프랑스 유학을 통한 글로벌 감각',
          '전주 음식 문화에서 받은 영감',
          '완벽을 추구하는 장인 정신'
        ],
        tags: ['요리사', '미슐랭', '조리과', '한식', '프랑스유학'],
        likes: 1289,
        comments: 98,
        views: 25431,
        shares: 278,
        createdAt: '2024-09-06',
        updatedAt: '2024-09-06',
        featured: true,
        verified: true
      },
      {
        id: '9',
        title: '간호사에서 의료진 교육자까지: 생명을 살리는 일',
        author: {
          name: '박간호사',
          graduationYear: '2020',
          department: '간호과',
          currentPosition: '수간호사 겸 교육팀장',
          currentCompany: '전북대학교병원',
          profileImage: '👩‍⚕️',
          socialLinks: ['@nurse_park', 'nursingedu.com']
        },
        category: 'employment',
        content: `전주공고 간호과에서 시작된 저의 의료인 여정을 들려드릴게요! 💉

**간호사의 꿈 (2017-2020)**
어릴 때부터 사람을 도우는 일을 하고 싶었어요. 전주공고 간호과에서 체계적인 교육을 받으며 간호사의 꿈을 키웠습니다.

**신규 간호사의 어려움과 성장 (2020-2022)**
코로나19 팬데믹 상황에서 간호사로 첫 발걸음을 내딛었어요. 정말 힘들었지만, 환자들을 돌보며 보람을 느꼈습니다.

**전문간호사로의 발전 (2022-2024)**
중환자실 전문간호사 자격을 취득하고, 의료진 교육에도 참여하기 시작했어요.

**교육자로서의 새로운 도전 (2024-현재)**
현재는 신규 간호사들을 교육하는 일도 병행하고 있어요. 후배들이 잘 성장할 수 있도록 도우는 것이 저의 또 다른 보람입니다.

생명을 살리는 일, 정말 숭고하고 의미 있는 일이에요! 🌟`,
        summary: '전주공고 간호과 졸업생이 코로나19 상황을 극복하며 수간호사이자 교육자로 성장한 의료진 스토리',
        timeline: [
          { period: '2020.02', event: '전주공고 간호과 졸업' },
          { period: '2020.03', event: '전북대병원 간호사 입사' },
          { period: '2022.08', event: '전문간호사 자격 취득' },
          { period: '2024.01', event: '수간호사 승진 및 교육팀장' }
        ],
        achievements: [
          '수간호사 승진 (역대 최연소)',
          '전문간호사 자격 취득',
          '의료진 교육 프로그램 개발',
          '코로나19 유공자 표창'
        ],
        challenges: [
          '코로나19 팬데믹 대응',
          '높은 업무 강도와 스트레스',
          '환자와 가족들의 심리적 부담',
          '지속적인 전문성 개발'
        ],
        advice: [
          '환자를 가족처럼 생각하세요',
          '동료들과의 팀워크가 중요해요',
          '지속적인 학습을 게을리하지 마세요',
          '자기 관리도 소홀히하지 마세요'
        ],
        keyFactors: [
          '전주공고 간호과의 체계적인 교육',
          '환자에 대한 진정한 사랑',
          '동료들과의 협력',
          '끊임없는 전문성 개발'
        ],
        tags: ['간호사', '의료진', '전북대병원', '간호과', '교육'],
        likes: 967,
        comments: 145,
        views: 18234,
        shares: 123,
        createdAt: '2024-09-04',
        updatedAt: '2024-09-04',
        featured: false,
        verified: true
      },
      {
        id: '10',
        title: '전기기술자에서 친환경 에너지 전문가까지: 지구를 위한 기술',
        author: {
          name: '장그린에너지',
          graduationYear: '2017',
          department: '전기과',
          currentPosition: '신재생에너지 연구팀장',
          currentCompany: 'SK에너지',
          profileImage: '⚡',
          socialLinks: ['@green_jang', 'greenenergy.sk.com']
        },
        category: 'achievement',
        content: `전주공고 전기과에서 시작된 저의 친환경 에너지 여정을 소개합니다! 🌱

**전기의 기초부터 (2014-2017)**
고등학교 때는 단순히 전기 기술자가 되고 싶었어요. 하지만 공부할수록 에너지의 중요성을 깨닫게 되었죠.

**현장 경험과 깨달음 (2017-2020)**
졸업 후 전기 공사 현장에서 일하면서 에너지 효율성의 중요성을 체감했어요. 이때부터 친환경 에너지에 관심을 갖게 되었습니다.

**대학원 진학과 전문성 강화 (2020-2022)**
신재생에너지 전공으로 대학원에 진학했어요. 태양광과 풍력 발전 기술을 깊이 연구했습니다.

**SK에너지에서의 혁신 (2022-현재)**
현재는 SK에너지의 신재생에너지 연구팀을 이끌고 있어요! 탄소 중립을 위한 혁신적인 기술을 개발하고 있답니다.

지구의 미래를 위해 계속 노력하겠습니다! 🌍`,
        summary: '전주공고 전기과 졸업생이 친환경 에너지 전문가로 성장하여 탄소중립에 기여하는 기술자의 이야기',
        timeline: [
          { period: '2017.02', event: '전주공고 전기과 졸업' },
          { period: '2020.03', event: '신재생에너지 대학원 입학' },
          { period: '2022.02', event: '대학원 석사 졸업' },
          { period: '2022.06', event: 'SK에너지 연구팀장 취임' }
        ],
        achievements: [
          'SK에너지 연구팀장',
          '신재생에너지 특허 8건',
          '탄소중립 기술 개발상 수상',
          '국제 에너지 포럼 발표'
        ],
        challenges: [
          '기존 에너지원과의 경쟁',
          '높은 초기 투자비용',
          '기술적 한계 극복',
          '정책 변화에 대한 대응'
        ],
        advice: [
          '미래를 내다보는 시각을 가지세요',
          '환경에 대한 책임감을 갖으세요',
          '새로운 기술을 두려워하지 마세요',
          '글로벌 트렌드를 주시하세요'
        ],
        keyFactors: [
          '전주공고 전기과의 탄탄한 기초',
          '환경에 대한 책임감',
          '지속적인 학습과 연구',
          '혁신적 사고'
        ],
        tags: ['신재생에너지', 'SK에너지', '전기과', '친환경', '탄소중립'],
        likes: 734,
        comments: 67,
        views: 14567,
        shares: 178,
        createdAt: '2024-09-02',
        updatedAt: '2024-09-02',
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
          name: '후배민지',
          graduationYear: '2023',
          profileImage: '👩'
        },
        content: '와 정말 대단해요!! 저도 미용과인데 언니처럼 K-POP 메이크업 아티스트가 되고 싶어요! 어떤 아카데미에서 공부하셨는지 알 수 있을까요? 🥺',
        createdAt: '2024-09-21',
        likes: 12
      },
      {
        id: '2',
        storyId: '1',
        author: {
          name: '이미래',
          graduationYear: '2020',
          profileImage: '💄'
        },
        content: '@후배민지 안녕하세요! 저는 서울의 메이크업포에버 아카데미에서 공부했어요. 정말 추천해드려요! DM으로 더 자세한 정보 보내드릴게요 💕',
        createdAt: '2024-09-21',
        likes: 8
      },
      {
        id: '3',
        storyId: '1',
        author: {
          name: '선배수진',
          graduationYear: '2018',
          profileImage: '🌟'
        },
        content: '미래야 정말 자랑스럽다! 전주공고 미용과의 자랑이야~ HYBE에서 일한다니 너무 멋져요! 응원할게요! 💪',
        createdAt: '2024-09-21',
        likes: 15
      },
      {
        id: '4',
        storyId: '2',
        author: {
          name: '댄스러버',
          graduationYear: '2022',
          profileImage: '💃'
        },
        content: '선배님!! 저도 체육과 출신인데 댄서가 꿈이에요. BLACKPINK 월드투어 백업댄서라니... 정말 꿈만 같아요! 오디션 준비 팁 좀 알려주세요! 🙏',
        createdAt: '2024-09-19',
        likes: 9
      },
      {
        id: '5',
        storyId: '2',
        author: {
          name: '박댄스',
          graduationYear: '2019',
          profileImage: '🕺'
        },
        content: '@댄스러버 안녕하세요! 가장 중요한 건 기본기예요. 매일 기본 동작 연습하고, 다양한 장르를 시도해보세요. 그리고 절대 포기하지 마세요! 💯',
        createdAt: '2024-09-19',
        likes: 11
      },
      {
        id: '6',
        storyId: '3',
        author: {
          name: '코딩천재',
          graduationYear: '2021',
          profileImage: '👨‍💻'
        },
        content: 'AI로 음악을 만든다니... 정말 시대가 변했네요! 선배님처럼 기술과 예술을 융합하는 개발자가 되고 싶어요. 어떤 공부를 해야 할까요?',
        createdAt: '2024-09-17',
        likes: 7
      }
    ];
  };

  const getCategoryBadge = (category: string) => {
    const styles = {
      employment: 'bg-blue-100 text-blue-800 border-blue-200',
      entrepreneurship: 'bg-green-100 text-green-800 border-green-200',
      education: 'bg-purple-100 text-purple-800 border-purple-200',
      achievement: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      career_change: 'bg-orange-100 text-orange-800 border-orange-200',
      entertainment: 'bg-pink-100 text-pink-800 border-pink-200'
    };
    
    const labels = {
      employment: '취업성공',
      entrepreneurship: '창업',
      education: '교육/학업',
      achievement: '성취/수상',
      career_change: '이직/전향',
      entertainment: '엔터테인먼트'
    };

    return (
      <Badge className={`${styles[category as keyof typeof styles]} border`}>
        {labels[category as keyof typeof labels]}
      </Badge>
    );
  };

  const getStoryComments = (storyId: string) => {
    return comments.filter(comment => comment.storyId === storyId);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return Math.floor(num / 100000) / 10 + 'M';
    } else if (num >= 1000) {
      return Math.floor(num / 100) / 10 + 'K';
    }
    return num.toString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 text-foreground font-korean">
      <Navigation />
      <div data-testid="success-stories-page">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center">
              <div className="flex justify-center items-center mb-6">
                <Crown className="w-12 h-12 mr-4 text-yellow-300" />
                <h1 className="text-4xl md:text-5xl font-bold">
                  ✨ 성공 스토리 ✨
                </h1>
                <Sparkles className="w-12 h-12 ml-4 text-yellow-300" />
              </div>
              <p className="text-xl text-purple-100 mb-8">
                전주공고 동문들의 화려한 성공 스토리를 만나보세요! 🌟
              </p>
              <div className="flex justify-center items-center space-x-8 text-sm">
                <div className="flex items-center">
                  <BookOpen className="w-5 h-5 mr-2" />
                  {stories.length}개의 이야기
                </div>
                <div className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  다양한 분야
                </div>
                <div className="flex items-center">
                  <Globe className="w-5 h-5 mr-2" />
                  글로벌 성공
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="🔍 키워드, 회사명, 분야로 검색해보세요!"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 border-2 border-purple-200 focus:border-purple-500"
                    data-testid="input-story-search"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="카테고리" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 카테고리</SelectItem>
                    <SelectItem value="employment">취업성공</SelectItem>
                    <SelectItem value="entrepreneurship">창업</SelectItem>
                    <SelectItem value="education">교육/학업</SelectItem>
                    <SelectItem value="achievement">성취/수상</SelectItem>
                    <SelectItem value="career_change">이직/전향</SelectItem>
                    <SelectItem value="entertainment">엔터테인먼트</SelectItem>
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

                <Button 
                  onClick={() => setShowCreateForm(true)}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                  data-testid="button-create-story"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  내 스토리 쓰기
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Create Story Form */}
          {showCreateForm && (
            <Card className="mb-8 border-2 border-purple-200 shadow-lg" data-testid="create-story-form">
              <CardHeader className="bg-gradient-to-r from-purple-100 to-pink-100">
                <CardTitle className="flex items-center text-purple-800">
                  <Lightbulb className="w-6 h-6 mr-2" />
                  ✨ 새 성공 스토리 작성
                </CardTitle>
                <CardDescription>
                  동문들에게 영감을 줄 수 있는 멋진 성공 경험을 공유해주세요! 💫
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="멋진 스토리 제목을 입력하세요 ✏️"
                    value={newStoryTitle}
                    onChange={(e) => setNewStoryTitle(e.target.value)}
                    className="border-2 border-purple-200 focus:border-purple-500"
                    data-testid="input-story-title"
                  />
                  <Select value={newStoryCategory} onValueChange={setNewStoryCategory}>
                    <SelectTrigger className="border-2 border-purple-200 focus:border-purple-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="employment">취업성공 🎯</SelectItem>
                      <SelectItem value="entrepreneurship">창업 🚀</SelectItem>
                      <SelectItem value="education">교육/학업 📚</SelectItem>
                      <SelectItem value="achievement">성취/수상 🏆</SelectItem>
                      <SelectItem value="career_change">이직/전향 🔄</SelectItem>
                      <SelectItem value="entertainment">엔터테인먼트 🎭</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Textarea
                  placeholder="성공 스토리를 자세히 작성해주세요! ✍️
어려움과 극복 과정, 후배들에게 주고 싶은 조언 등을 포함해주세요.
여러분의 이야기가 누군가에게는 큰 힘이 될 수 있어요! 💪"
                  rows={8}
                  value={newStoryContent}
                  onChange={(e) => setNewStoryContent(e.target.value)}
                  className="border-2 border-purple-200 focus:border-purple-500"
                  data-testid="textarea-story-content"
                />
                
                <div className="flex space-x-3">
                  <Button 
                    onClick={createStory}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                    data-testid="button-submit-story"
                  >
                    <Star className="w-4 h-4 mr-2" />
                    스토리 발행하기
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowCreateForm(false)}
                    className="border-2 border-gray-300 hover:border-gray-400"
                  >
                    취소
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stories Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {stories.map((story) => (
              <Card key={story.id} className="overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-purple-100 hover:border-purple-300" data-testid={`card-story-${story.id}`}>
                <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 pb-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="text-4xl">{story.author.profileImage}</div>
                      <div>
                        <h4 className="font-bold text-purple-800">{story.author.name}</h4>
                        <p className="text-sm text-gray-600">
                          {story.author.department} {story.author.graduationYear}년 졸업
                        </p>
                        <p className="text-sm text-purple-600 font-medium">
                          {story.author.currentPosition} @ {story.author.currentCompany}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      {story.featured && (
                        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 border">
                          <Crown className="w-3 h-3 mr-1" />
                          추천
                        </Badge>
                      )}
                      {getCategoryBadge(story.category)}
                    </div>
                  </div>
                  <CardTitle className="text-xl leading-tight text-gray-800 hover:text-purple-700 transition-colors">
                    {story.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="p-6">
                  <CardDescription className="text-gray-600 mb-4 line-clamp-3">
                    {story.summary}
                  </CardDescription>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {story.tags.slice(0, 4).map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                        #{tag}
                      </Badge>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center">
                        <Heart className={`w-4 h-4 mr-1 ${story.isLiked ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                        {formatNumber(story.likes)}
                      </div>
                      <div className="flex items-center">
                        <MessageCircle className="w-4 h-4 mr-1" />
                        {story.comments}
                      </div>
                      <div className="flex items-center">
                        <Eye className="w-4 h-4 mr-1" />
                        {formatNumber(story.views)}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400">
                      {story.createdAt}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between">
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => likeStory(story.id)}
                        className={`${story.isLiked ? 'bg-red-50 border-red-200 text-red-600' : 'border-gray-200'} hover:bg-red-50 hover:border-red-300`}
                        data-testid={`button-like-${story.id}`}
                      >
                        <Heart className={`w-4 h-4 mr-1 ${story.isLiked ? 'fill-current' : ''}`} />
                        좋아요
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedStoryId(selectedStoryId === story.id ? null : story.id)}
                        className="border-gray-200 hover:bg-blue-50 hover:border-blue-300"
                        data-testid={`button-comment-${story.id}`}
                      >
                        <MessageCircle className="w-4 h-4 mr-1" />
                        댓글
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="border-gray-200 hover:bg-green-50 hover:border-green-300"
                        data-testid={`button-share-${story.id}`}
                      >
                        <Share2 className="w-4 h-4 mr-1" />
                        공유
                      </Button>
                    </div>
                    <Button 
                      size="sm"
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                    >
                      전체보기
                    </Button>
                  </div>
                </CardContent>

                {/* Comments Section */}
                {selectedStoryId === story.id && (
                  <div className="border-t bg-gray-50 p-6">
                    <h5 className="font-semibold mb-4 flex items-center text-gray-800">
                      <MessageCircle className="w-4 h-4 mr-2 text-purple-600" />
                      동문들의 댓글 ({getStoryComments(story.id).length})
                    </h5>
                    
                    {/* Comment Form */}
                    <div className="mb-4">
                      <div className="flex space-x-3">
                        <div className="text-2xl">👤</div>
                        <div className="flex-1">
                          <Textarea
                            placeholder="따뜻한 댓글을 남겨주세요! 💕"
                            rows={2}
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="mb-2 border-2 border-purple-200 focus:border-purple-500"
                          />
                          <Button 
                            size="sm"
                            onClick={() => addComment(story.id)}
                            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                          >
                            <Send className="w-3 h-3 mr-1" />
                            댓글 달기
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Comments List */}
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {getStoryComments(story.id).map((comment) => (
                        <div key={comment.id} className="bg-white p-4 rounded-lg shadow-sm border border-purple-100">
                          <div className="flex items-start space-x-3">
                            <div className="text-2xl">{comment.author.profileImage}</div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <span className="font-semibold text-purple-800">{comment.author.name}</span>
                                {comment.author.graduationYear && (
                                  <Badge variant="outline" className="text-xs border-purple-200 text-purple-600">
                                    {comment.author.graduationYear}년 졸업
                                  </Badge>
                                )}
                                <span className="text-xs text-gray-400">{comment.createdAt}</span>
                              </div>
                              <p className="text-gray-700 mb-2">{comment.content}</p>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-gray-500 hover:text-purple-600 h-6 px-2"
                              >
                                <ThumbsUp className="w-3 h-3 mr-1" />
                                {comment.likes}
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}