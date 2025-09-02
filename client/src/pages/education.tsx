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

      const res = await apiRequest(`/api/education?${params}`, { method: 'GET' });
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
      await apiRequest(`/api/education/${programId}/apply`, { method: 'POST' });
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
      },
      {
        id: '5',
        title: '실무 UI/UX 디자인 마스터 과정',
        provider: '전주대학교 디자인대학원',
        providerType: 'university',
        category: 'design',
        description: 'Figma, Adobe Creative Suite를 활용한 실무형 UI/UX 디자인 교육과정입니다. 실제 프로젝트를 통해 포트폴리오를 완성할 수 있습니다.',
        duration: '5개월 (200시간)',
        schedule: '평일 오후 7-10시 + 토요일 오전',
        cost: '180만원 (재직자 카드 사용 가능)',
        location: '전주대학교 디자인관',
        capacity: 16,
        enrolled: 12,
        rating: 4.7,
        reviews: 54,
        requirements: ['디자인 기초 이해', '컴퓨터 활용 가능', '포트폴리오 제작 의지'],
        benefits: ['Adobe 자격증 취득 지원', '취업 포트폴리오 완성', '현직 디자이너 멘토링'],
        curriculum: ['디자인 씽킹', 'Figma 실무', 'Adobe Photoshop/Illustrator', 'UI/UX 이론', '프로젝트 실습', '포트폴리오 제작'],
        instructors: ['UI/UX 디자이너', '산업디자인 교수', '브랜딩 전문가'],
        startDate: '2024-10-12',
        endDate: '2025-03-15',
        applicationDeadline: '2024-10-05',
        isOnline: false,
        certification: 'Adobe Certified Professional + 전주대 수료증',
        tags: ['UI/UX', 'Figma', 'Adobe', '포트폴리오', '취업연계'],
        difficulty: 'intermediate',
        image: '🎨',
        url: 'https://jju.ac.kr/design'
      },
      {
        id: '6',
        title: 'K-Move 글로벌 취업 준비 과정',
        provider: '한국산업인력공단 전북지역본부',
        providerType: 'government',
        category: 'language',
        description: '해외 취업을 위한 어학능력 향상과 글로벌 비즈니스 매너를 익히는 종합 교육 과정입니다. 실제 해외 취업 연계를 목표로 합니다.',
        duration: '6개월 (360시간)',
        schedule: '평일 오전 9시-오후 3시',
        cost: '무료 (정부지원 100%)',
        location: '전주시 덕진구 교육센터',
        capacity: 25,
        enrolled: 21,
        rating: 4.5,
        reviews: 78,
        requirements: ['만 34세 이하', '대학 재학 이상', '해외취업 의지', '기초 영어 회화 가능'],
        benefits: ['해외 취업 연계', '항공료 지원', '비자 발급 지원', '현지 적응 교육'],
        curriculum: ['비즈니스 영어', '면접 영어', '글로벌 매너', '이력서 작성', '해외 취업 정보', '현지 문화 이해'],
        instructors: ['원어민 강사 3명', '해외취업 컨설턴트', '글로벌 기업 출신'],
        startDate: '2024-10-21',
        endDate: '2025-04-20',
        applicationDeadline: '2024-10-10',
        isOnline: false,
        certification: 'K-Move 수료증 + TOEIC Speaking 응시료 지원',
        tags: ['해외취업', '영어', '글로벌', 'K-Move', '정부지원'],
        difficulty: 'intermediate',
        image: '🌍',
        url: 'https://kmove.or.kr'
      },
      {
        id: '7',
        title: '게임 개발 Unity 3D 과정',
        provider: '전북정보문화산업진흥원',
        providerType: 'government',
        category: 'programming',
        description: 'Unity 엔진을 활용한 3D 게임 개발 전문 과정입니다. 모바일 게임부터 PC 게임까지 실무 중심으로 학습합니다.',
        duration: '4개월 (320시간)',
        schedule: '평일 오후 2-6시',
        cost: '100만원 (취업 시 50만원 환급)',
        location: '전주 디지털산업진흥원',
        capacity: 20,
        enrolled: 14,
        rating: 4.6,
        reviews: 32,
        requirements: ['프로그래밍 기초 지식', 'C# 기본 이해', '게임 개발 관심자'],
        benefits: ['게임회사 인턴십 기회', '포트폴리오 게임 완성', '업계 네트워킹'],
        curriculum: ['Unity 기초', 'C# 스크립팅', '3D 모델링', '게임 물리학', '게임 기획', '포트폴리오 제작'],
        instructors: ['현직 게임 개발자', 'Unity 인증강사', '게임 기획자'],
        startDate: '2024-10-28',
        endDate: '2025-02-28',
        applicationDeadline: '2024-10-15',
        isOnline: false,
        certification: 'Unity Certified User',
        tags: ['게임개발', 'Unity', 'C#', '3D', '포트폴리오'],
        difficulty: 'intermediate',
        image: '🎮',
        url: 'https://jbipa.or.kr'
      },
      {
        id: '8',
        title: '전기자동차 정비 전문가 과정',
        provider: '한국폴리텍대학 전주캠퍼스',
        providerType: 'government',
        category: 'certificate',
        description: '전기자동차의 미래에 대비한 전문 정비 기술을 습득하는 과정입니다. 실습 위주의 교육으로 현장 적응력을 높입니다.',
        duration: '3개월 (240시간)',
        schedule: '평일 오전 9시-오후 5시',
        cost: '무료 (국가기간전략산업직종)',
        location: '한국폴리텍대학 전주캠퍼스',
        capacity: 18,
        enrolled: 16,
        rating: 4.8,
        reviews: 25,
        requirements: ['자동차 정비 기초 지식', '전기/전자 기초 이해', '만 15세 이상'],
        benefits: ['국가기술자격증 취득 지원', '현대/기아차 협력사 취업 연계', '훈련수당 지급'],
        curriculum: ['전기자동차 구조', '배터리 시스템', '충전 시스템', '진단 장비 활용', '안전 관리', '실무 실습'],
        instructors: ['자동차 정비 마이스터', '전기자동차 전문가', '현대자동차 출신'],
        startDate: '2024-11-04',
        endDate: '2025-01-31',
        applicationDeadline: '2024-10-20',
        isOnline: false,
        certification: '전기자동차 정비 기능사',
        tags: ['전기자동차', '정비', '자격증', '국가지원', '취업보장'],
        difficulty: 'intermediate',
        image: '🔧',
        url: 'https://jeonju.kopo.ac.kr'
      },
      {
        id: '9',
        title: '빅데이터 분석가 자격증 대비반',
        provider: '전북대학교 컴퓨터공학부',
        providerType: 'university',
        category: 'certificate',
        description: 'ADsP, SQLD 등 데이터 분석 관련 자격증 취득을 목표로 하는 집중 교육과정입니다. 이론과 실습을 병행합니다.',
        duration: '2개월 (80시간)',
        schedule: '주말 오전 9시-오후 6시',
        cost: '80만원 (자격증 응시료 별도)',
        location: '전북대학교 IT대학',
        capacity: 30,
        enrolled: 24,
        rating: 4.3,
        reviews: 67,
        requirements: ['통계학 기초', 'SQL 기본 지식', '데이터분석 분야 관심자'],
        benefits: ['자격증 취득 보장반', '모의고사 무제한', '개인별 맞춤 피드백'],
        curriculum: ['통계학 기초', 'R 프로그래밍', 'SQL 활용', 'Python 데이터분석', '기출문제 풀이', '모의시험'],
        instructors: ['통계학 박사', '데이터사이언티스트', 'SQL 전문가'],
        startDate: '2024-10-19',
        endDate: '2024-12-14',
        applicationDeadline: '2024-10-12',
        isOnline: true,
        certification: 'ADsP + SQLD 자격증',
        tags: ['빅데이터', '자격증', 'SQL', 'R', 'Python'],
        difficulty: 'intermediate',
        image: '📊',
        url: 'https://jbnu.ac.kr/computer'
      },
      {
        id: '10',
        title: '스마트팜 운영 및 창업 과정',
        provider: '전라북도 농업기술원',
        providerType: 'government',
        category: 'business',
        description: 'ICT 기술을 활용한 스마트팜 운영 방법과 농업 창업 노하우를 배우는 혁신적인 교육 과정입니다.',
        duration: '3개월 (180시간)',
        schedule: '평일 오후 1-6시',
        cost: '무료 (농림부 지원)',
        location: '전북농업기술원 스마트팜 교육장',
        capacity: 20,
        enrolled: 15,
        rating: 4.4,
        reviews: 28,
        requirements: ['농업 분야 관심자', '창업 의지', '기본적인 컴퓨터 활용'],
        benefits: ['창업자금 연계', '스마트팜 체험', '농업 기술 지원', '판로 개척 지원'],
        curriculum: ['스마트팜 개념', 'IoT 센서 활용', '환경제어 시스템', '농작물 재배기술', '경영 및 마케팅', '창업 실무'],
        instructors: ['농업기술원 연구사', '스마트팜 운영자', '농업경영 컨설턴트'],
        startDate: '2024-11-11',
        endDate: '2025-02-07',
        applicationDeadline: '2024-10-25',
        isOnline: false,
        certification: '스마트팜 운영자 수료증',
        tags: ['스마트팜', 'ICT', '농업', '창업', '정부지원'],
        difficulty: 'beginner',
        image: '🌱',
        url: 'https://jbares.go.kr'
      },
      {
        id: '11',
        title: '드론 조종사 자격증 취득 과정',
        provider: '전주대학교 항공운항학과',
        providerType: 'university',
        category: 'certificate',
        description: '드론 조종사 자격증 취득과 상업용 드론 운용 기술을 배우는 전문 교육 과정입니다. 항공촬영, 측량, 배송 등 다양한 분야 활용법을 학습합니다.',
        duration: '1개월 (60시간)',
        schedule: '주말 집중 (토/일 오전 9시-오후 6시)',
        cost: '120만원 (자격증 응시료 포함)',
        location: '전주대학교 항공실습장',
        capacity: 15,
        enrolled: 11,
        rating: 4.9,
        reviews: 42,
        requirements: ['만 14세 이상', '신체검사 통과', '범죄경력조회서'],
        benefits: ['자격증 취득 보장', '드론 실습용 기체 제공', '취업 연계 지원'],
        curriculum: ['항공법규', '항공기상', '비행이론', '항공통신', '실기비행', '안전관리'],
        instructors: ['항공운항학과 교수', '현직 조종사', '드론 전문가'],
        startDate: '2024-10-26',
        endDate: '2024-11-24',
        applicationDeadline: '2024-10-18',
        isOnline: false,
        certification: '초경량비행장치 조종자 증명',
        tags: ['드론', '조종사', '자격증', '항공', '실습'],
        difficulty: 'beginner',
        image: '🚁',
        url: 'https://jju.ac.kr/aviation'
      },
      {
        id: '12',
        title: '블록체인 개발자 양성 과정',
        provider: 'IT벤처기업협회 전북지회',
        providerType: 'private',
        category: 'programming',
        description: '블록체인 기술의 핵심 원리부터 스마트 컨트랙트 개발까지, 차세대 기술 분야의 전문가가 되기 위한 심화 과정입니다.',
        duration: '6개월 (480시간)',
        schedule: '평일 오후 7-10시 + 토요일 종일',
        cost: '250만원 (정부지원금 활용 시 본인부담 50만원)',
        location: '전주IT산업단지 교육센터',
        capacity: 12,
        enrolled: 8,
        rating: 4.7,
        reviews: 19,
        requirements: ['프로그래밍 경험 1년 이상', 'JavaScript 또는 Python 가능', '금융/핀테크 관심자'],
        benefits: ['블록체인 기업 취업 연계', '프로젝트 포트폴리오', '업계 네트워킹'],
        curriculum: ['블록체인 기초', 'Solidity 프로그래밍', 'Ethereum 개발', 'DeFi 프로토콜', 'NFT 개발', '실전 프로젝트'],
        instructors: ['블록체인 개발자', '암호화폐 거래소 CTO', '핀테크 스타트업 대표'],
        startDate: '2024-11-18',
        endDate: '2025-05-16',
        applicationDeadline: '2024-11-05',
        isOnline: false,
        certification: '블록체인 개발자 수료증',
        tags: ['블록체인', 'Solidity', 'Ethereum', 'DeFi', 'NFT'],
        difficulty: 'advanced',
        image: '⛓️',
        url: 'https://jbiva.or.kr'
      },
      {
        id: '13',
        title: '바이오헬스케어 창업 아카데미',
        provider: '전북바이오융합산업진흥원',
        providerType: 'government',
        category: 'business',
        description: '바이오헬스케어 분야의 창업을 준비하는 예비 창업자를 위한 전문 교육 과정입니다. 규제, 인허가, 투자유치까지 전 과정을 다룹니다.',
        duration: '4개월 (200시간)',
        schedule: '평일 오후 2-6시',
        cost: '무료 (전북도 바이오산업 육성 지원)',
        location: '오송 바이오밸리 전북센터',
        capacity: 18,
        enrolled: 13,
        rating: 4.5,
        reviews: 22,
        requirements: ['바이오 관련 학과 출신 또는 경력자', '창업 의지', '사업계획서 제출'],
        benefits: ['창업보육센터 입주 지원', '정부 창업자금 연계', 'R&D 과제 신청 지원'],
        curriculum: ['바이오산업 동향', '규제 및 인허가', '임상시험 이해', '지식재산권', '투자유치 전략', '비즈니스 모델'],
        instructors: ['바이오기업 CEO', '임상시험 전문가', '바이오투자 전문가'],
        startDate: '2024-12-02',
        endDate: '2025-03-28',
        applicationDeadline: '2024-11-15',
        isOnline: false,
        certification: '바이오헬스케어 창업 전문가 수료증',
        tags: ['바이오', '헬스케어', '창업', '투자유치', '정부지원'],
        difficulty: 'advanced',
        image: '🧬',
        url: 'https://jbbiohealth.or.kr'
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