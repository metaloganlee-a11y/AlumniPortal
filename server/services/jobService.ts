import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

export interface ExternalJobPosting {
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
  source: 'jobkorea' | 'wanted' | 'saramin' | 'incruit';
  externalUrl: string;
  companyLogo?: string;
  postedDate: string;
}

export class JobService {
  private readonly USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36';

  // 잡코리아 채용정보 가져오기
  async getJobKoreaJobs(keyword: string = '', limit: number = 10): Promise<ExternalJobPosting[]> {
    try {
      // 실제 구현에서는 잡코리아 API를 사용하거나 승인된 스크래핑 방법을 사용해야 합니다.
      // 여기서는 데모용으로 가상 데이터를 반환합니다.
      return this.getMockJobKoreaData(keyword, limit);
    } catch (error) {
      console.error('JobKorea API error:', error);
      return [];
    }
  }

  // 원티드 채용정보 가져오기
  async getWantedJobs(keyword: string = '', limit: number = 10): Promise<ExternalJobPosting[]> {
    try {
      // 실제 구현에서는 원티드 API를 사용해야 합니다.
      return this.getMockWantedData(keyword, limit);
    } catch (error) {
      console.error('Wanted API error:', error);
      return [];
    }
  }

  // 사람인 채용정보 가져오기
  async getSaraminJobs(keyword: string = '', limit: number = 10): Promise<ExternalJobPosting[]> {
    try {
      // 실제 구현에서는 사람인 API를 사용해야 합니다.
      return this.getMockSaraminData(keyword, limit);
    } catch (error) {
      console.error('Saramin API error:', error);
      return [];
    }
  }

  // 인크루트 채용정보 가져오기
  async getIncruitJobs(keyword: string = '', limit: number = 10): Promise<ExternalJobPosting[]> {
    try {
      return this.getMockIncruitData(keyword, limit);
    } catch (error) {
      console.error('Incruit API error:', error);
      return [];
    }
  }

  // 모든 포털에서 채용정보 통합 가져오기
  async getAllJobs(params: {
    keyword?: string;
    location?: string;
    experience?: string;
    employmentType?: string;
    limit?: number;
  }): Promise<ExternalJobPosting[]> {
    const { keyword = '', limit = 20 } = params;
    const limitPerSite = Math.ceil(limit / 4);

    try {
      const [jobkoreaJobs, wantedJobs, saraminJobs, incruitJobs] = await Promise.all([
        this.getJobKoreaJobs(keyword, limitPerSite),
        this.getWantedJobs(keyword, limitPerSite),
        this.getSaraminJobs(keyword, limitPerSite),
        this.getIncruitJobs(keyword, limitPerSite)
      ]);

      let allJobs = [...jobkoreaJobs, ...wantedJobs, ...saraminJobs, ...incruitJobs];

      // 필터링
      if (params.location && params.location !== 'all') {
        allJobs = allJobs.filter(job => 
          job.location.toLowerCase().includes(params.location!.toLowerCase())
        );
      }

      if (params.experience && params.experience !== 'all') {
        allJobs = allJobs.filter(job => {
          const experience = job.experience.toLowerCase();
          switch (params.experience) {
            case 'entry': return experience.includes('신입') || experience.includes('0년');
            case 'junior': return experience.includes('1') || experience.includes('2') || experience.includes('3');
            case 'mid': return experience.includes('4') || experience.includes('5') || experience.includes('6') || experience.includes('7') || experience.includes('8');
            case 'senior': return experience.includes('9') || experience.includes('10');
            default: return true;
          }
        });
      }

      if (params.employmentType && params.employmentType !== 'all') {
        allJobs = allJobs.filter(job => 
          job.employmentType.toLowerCase().includes(params.employmentType!.toLowerCase())
        );
      }

      // 최신순 정렬
      allJobs.sort((a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime());

      return allJobs.slice(0, limit);
    } catch (error) {
      console.error('Error fetching jobs from all sources:', error);
      return [];
    }
  }

  // Mock 데이터 생성 함수들
  private getMockJobKoreaData(keyword: string, limit: number): ExternalJobPosting[] {
    const jobs = [
      {
        id: 'jk-001',
        title: '프론트엔드 개발자 (React, Vue.js)',
        company: '테크놀로지 스타트업',
        location: '전북 전주시',
        salary: '3000-4000만원',
        experience: '경력 2-5년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-09-30',
        description: 'React와 Vue.js를 활용한 웹 서비스 프론트엔드 개발을 담당하실 분을 모집합니다.',
        requirements: ['React 2년 이상', 'JavaScript ES6+', 'Git 사용 경험', '웹 표준 이해'],
        benefits: ['4대보험', '연차 15일', '자율출퇴근', '맥북 지급', '교육비 지원'],
        skills: ['React', 'Vue.js', 'JavaScript', 'HTML/CSS', 'TypeScript'],
        views: 456,
        applications: 23,
        source: 'jobkorea' as const,
        externalUrl: 'https://jobkorea.co.kr/recruit/123456',
        companyLogo: '🏢',
        postedDate: '2024-09-10'
      },
      {
        id: 'jk-002',
        title: '백엔드 개발자 (Node.js, Python)',
        company: '핀테크 기업',
        location: '전북 전주시',
        salary: '3500-5000만원',
        experience: '경력 3-7년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-05',
        description: 'Node.js와 Python을 활용한 백엔드 시스템 개발 및 API 설계를 담당합니다.',
        requirements: ['Node.js 또는 Python 3년+', 'RESTful API 설계', 'DB 설계 경험', '클라우드 서비스'],
        benefits: ['4대보험', '성과급', '재택근무 허용', '점심 지원', '건강검진'],
        skills: ['Node.js', 'Python', 'PostgreSQL', 'AWS', 'Docker'],
        views: 678,
        applications: 34,
        source: 'jobkorea' as const,
        externalUrl: 'https://jobkorea.co.kr/recruit/123457',
        companyLogo: '💰',
        postedDate: '2024-09-08'
      },
      {
        id: 'jk-003',
        title: '풀스택 개발자 (Java/Spring)',
        company: '대기업 계열사',
        location: '서울 강남구',
        salary: '4000-6000만원',
        experience: '경력 3-8년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-12',
        description: 'Java/Spring 기반의 엔터프라이즈 시스템 개발 및 유지보수를 담당합니다.',
        requirements: ['Java/Spring 3년+', '대용량 시스템 경험', 'MSA 아키텍처', 'DB 튜닝'],
        benefits: ['4대보험', '퇴직연금', '자사주 매입', '장기근속포상', '해외연수'],
        skills: ['Java', 'Spring Boot', 'JPA', 'Oracle', 'Redis', 'Kafka'],
        views: 1234,
        applications: 89,
        source: 'jobkorea' as const,
        externalUrl: 'https://jobkorea.co.kr/recruit/123458',
        companyLogo: '🏭',
        postedDate: '2024-09-05'
      },
      {
        id: 'jk-004',
        title: '모바일 앱 개발자 (Flutter)',
        company: '게임 개발사',
        location: '경기 성남시',
        salary: '3200-4800만원',
        experience: '경력 1-4년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-18',
        description: 'Flutter를 활용한 크로스플랫폼 모바일 게임 개발을 담당합니다.',
        requirements: ['Flutter 1년+', 'Dart 언어', '게임 개발 관심', 'REST API 연동'],
        benefits: ['4대보험', '게임 머니 지급', '야식비 지원', '게임룸 이용', '크런치 보상'],
        skills: ['Flutter', 'Dart', 'Firebase', 'Unity', 'Git'],
        views: 987,
        applications: 76,
        source: 'jobkorea' as const,
        externalUrl: 'https://jobkorea.co.kr/recruit/123459',
        companyLogo: '🎮',
        postedDate: '2024-09-07'
      },
      {
        id: 'jk-005',
        title: '데브옵스 엔지니어',
        company: 'SaaS 스타트업',
        location: '서울 강남구',
        salary: '4500-7000만원',
        experience: '경력 4-10년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-22',
        description: 'AWS 클라우드 인프라 관리 및 CI/CD 파이프라인 구축을 담당합니다.',
        requirements: ['AWS 3년+', 'Kubernetes 운영', 'Terraform', 'Docker 컨테이너화'],
        benefits: ['4대보험', '스톡옵션', '워케이션', '맥북프로', '컨퍼런스 지원'],
        skills: ['AWS', 'Kubernetes', 'Terraform', 'Docker', 'Jenkins'],
        views: 1456,
        applications: 67,
        source: 'jobkorea' as const,
        externalUrl: 'https://jobkorea.co.kr/recruit/123460',
        companyLogo: '☁️',
        postedDate: '2024-09-04'
      },
      {
        id: 'jk-006',
        title: 'AI/ML 엔지니어',
        company: '빅데이터 기업',
        location: '서울 서초구',
        salary: '5000-8000만원',
        experience: '경력 2-6년',
        education: '석사 이상',
        employmentType: '정규직',
        deadline: '2024-10-25',
        description: '딥러닝 모델 개발 및 프로덕션 배포를 담당하는 AI 엔지니어를 모집합니다.',
        requirements: ['Python/TensorFlow 2년+', '논문 구현 경험', '수학/통계 지식', 'MLOps'],
        benefits: ['4대보험', 'GPU 워크스테이션', '논문 지원금', '학회 참석비', '석박사 우대'],
        skills: ['Python', 'TensorFlow', 'PyTorch', 'Kubernetes', 'MLflow'],
        views: 2134,
        applications: 134,
        source: 'jobkorea' as const,
        externalUrl: 'https://jobkorea.co.kr/recruit/123461',
        companyLogo: '🧠',
        postedDate: '2024-09-03'
      }
    ];

    return keyword ? 
      jobs.filter(job => job.title.toLowerCase().includes(keyword.toLowerCase())).slice(0, limit) :
      jobs.slice(0, limit);
  }

  private getMockWantedData(keyword: string, limit: number): ExternalJobPosting[] {
    const jobs = [
      {
        id: 'wt-001',
        title: 'UI/UX 디자이너',
        company: '디자인 에이전시',
        location: '전북 전주시',
        salary: '2800-3800만원',
        experience: '경력 1-4년',
        education: '전문대졸 이상',
        employmentType: '정규직',
        deadline: '2024-09-28',
        description: '모바일 앱과 웹 서비스의 UI/UX 디자인을 담당하실 분을 모집합니다.',
        requirements: ['Figma, Sketch 능숙', '포트폴리오 보유', '사용자 경험 이해', '프로토타이핑 경험'],
        benefits: ['4대보험', '연차 18일', '디자인 도서 지원', '워크샵 참여', '창의적 업무환경'],
        skills: ['Figma', 'Sketch', 'Adobe Creative Suite', 'Prototyping', 'User Research'],
        views: 234,
        applications: 18,
        source: 'wanted' as const,
        externalUrl: 'https://wanted.co.kr/wd/234567',
        companyLogo: '🎨',
        postedDate: '2024-09-09'
      },
      {
        id: 'wt-002',
        title: '데이터 사이언티스트',
        company: 'AI 스타트업',
        location: '전북 전주시',
        salary: '4000-6000만원',
        experience: '경력 2-6년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-10',
        description: '머신러닝과 데이터 분석을 통한 비즈니스 인사이트 도출 업무를 담당합니다.',
        requirements: ['Python, R 능숙', '머신러닝 모델 구축', 'SQL 고급 사용', '통계학 지식'],
        benefits: ['4대보험', 'RSU 옵션', '자유로운 연구환경', 'GPU 서버 제공', '컨퍼런스 지원'],
        skills: ['Python', 'R', 'TensorFlow', 'PyTorch', 'SQL', 'Tableau'],
        views: 789,
        applications: 45,
        source: 'wanted' as const,
        externalUrl: 'https://wanted.co.kr/wd/234568',
        companyLogo: '🤖',
        postedDate: '2024-09-07'
      },
      {
        id: 'wt-003',
        title: '프로덕트 매니저',
        company: '테크 유니콘',
        location: '서울 송파구',
        salary: '5000-7000만원',
        experience: '경력 4-8년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-15',
        description: '글로벌 서비스의 프로덕트 전략 수립 및 로드맵 관리를 담당합니다.',
        requirements: ['프로덕트 경험 3년+', '데이터 기반 의사결정', 'Agile/Scrum', '영어 비즈니스 레벨'],
        benefits: ['4대보험', '스톡옵션', '해외출장', '원하는 장비', '자율적 업무환경'],
        skills: ['Product Strategy', 'Data Analysis', 'A/B Testing', 'Figma', 'SQL'],
        views: 1567,
        applications: 89,
        source: 'wanted' as const,
        externalUrl: 'https://wanted.co.kr/wd/234569',
        companyLogo: '🚀',
        postedDate: '2024-09-06'
      },
      {
        id: 'wt-004',
        title: '블록체인 개발자',
        company: '크립토 스타트업',
        location: '서울 강남구',
        salary: '6000-10000만원',
        experience: '경력 3-7년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-20',
        description: 'DeFi 프로토콜 개발 및 스마트 컨트랙트 개발을 담당합니다.',
        requirements: ['Solidity 2년+', 'Web3.js/Ethers.js', '블록체인 이해', 'DeFi 프로토콜'],
        benefits: ['4대보험', '토큰 인센티브', '재택근무', '글로벌 팀', '해외 컨퍼런스'],
        skills: ['Solidity', 'JavaScript', 'Web3.js', 'Ethereum', 'Smart Contracts'],
        views: 2345,
        applications: 156,
        source: 'wanted' as const,
        externalUrl: 'https://wanted.co.kr/wd/234570',
        companyLogo: '₿',
        postedDate: '2024-09-02'
      }
    ];

    return keyword ?
      jobs.filter(job => job.title.toLowerCase().includes(keyword.toLowerCase())).slice(0, limit) :
      jobs.slice(0, limit);
  }

  private getMockSaraminData(keyword: string, limit: number): ExternalJobPosting[] {
    const jobs = [
      {
        id: 'sr-001',
        title: '마케팅 매니저',
        company: '이커머스 플랫폼',
        location: '전북 전주시',
        salary: '3200-4500만원',
        experience: '경력 3-8년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-09-25',
        description: '온라인 마케팅 전략 수립 및 캠페인 운영을 담당하실 분을 모집합니다.',
        requirements: ['디지털 마케팅 3년+', 'Google Ads 운영', 'SNS 마케팅', '데이터 분석 능력'],
        benefits: ['4대보험', '인센티브', '마케팅 예산 집행권', '세미나 참가비', '자유로운 분위기'],
        skills: ['Google Ads', 'Facebook Ads', 'SEO/SEM', 'Google Analytics', 'SNS Marketing'],
        views: 345,
        applications: 29,
        source: 'saramin' as const,
        externalUrl: 'https://saramin.co.kr/zf_user/jobs/345678',
        companyLogo: '📈',
        postedDate: '2024-09-11'
      },
      {
        id: 'sr-002',
        title: '영업 대리 (IT 솔루션)',
        company: 'IT 솔루션 업체',
        location: '전북 전주시',
        salary: '2500-4000만원',
        experience: '경력 1-5년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-01',
        description: 'B2B IT 솔루션 영업 및 고객 관리 업무를 담당합니다.',
        requirements: ['영업 경험 1년+', 'IT 제품 이해', '고객 관계 관리', '프레젠테이션 능력'],
        benefits: ['4대보험', '영업 인센티브', '법인차량', '출장비', '성과급'],
        skills: ['B2B Sales', 'CRM', 'Presentation', 'Customer Management', 'IT Knowledge'],
        views: 423,
        applications: 31,
        source: 'saramin' as const,
        externalUrl: 'https://saramin.co.kr/zf_user/jobs/345679',
        companyLogo: '💼',
        postedDate: '2024-09-06'
      },
      {
        id: 'sr-003',
        title: '인사 담당자',
        company: '중견 제조업',
        location: '전북 군산시',
        salary: '2800-3800만원',
        experience: '경력 2-6년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-12',
        description: '채용, 교육, 성과관리 등 전반적인 인사업무를 담당합니다.',
        requirements: ['인사 업무 2년+', '채용 경험', '노무 관리', '커뮤니케이션 능력'],
        benefits: ['4대보험', '자격증 취득비', '교육 지원', '안정적 근무', '워라밸'],
        skills: ['HR Management', 'Recruiting', 'Employee Relations', 'Labor Law', 'MS Office'],
        views: 567,
        applications: 43,
        source: 'saramin' as const,
        externalUrl: 'https://saramin.co.kr/zf_user/jobs/345680',
        companyLogo: '🏭',
        postedDate: '2024-09-08'
      },
      {
        id: 'sr-004',
        title: '회계 담당자',
        company: '세무법인',
        location: '전북 전주시',
        salary: '2400-3400만원',
        experience: '경력 1-4년',
        education: '전문대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-08',
        description: '일반회계, 세무신고, 장부관리 등의 업무를 담당합니다.',
        requirements: ['회계 자격증', 'ERP 시스템', '세무 업무', '엑셀 고급'],
        benefits: ['4대보험', '자격증 수당', '세무 교육', '정시 퇴근', '연차 보장'],
        skills: ['Accounting', 'Tax Return', 'ERP', 'Excel', 'GAAP'],
        views: 432,
        applications: 38,
        source: 'saramin' as const,
        externalUrl: 'https://saramin.co.kr/zf_user/jobs/345681',
        companyLogo: '💰',
        postedDate: '2024-09-09'
      }
    ];

    return keyword ?
      jobs.filter(job => job.title.toLowerCase().includes(keyword.toLowerCase())).slice(0, limit) :
      jobs.slice(0, limit);
  }

  private getMockIncruitData(keyword: string, limit: number): ExternalJobPosting[] {
    const jobs = [
      {
        id: 'ic-001',
        title: '웹 퍼블리셔',
        company: '웹 에이전시',
        location: '전북 전주시',
        salary: '2400-3200만원',
        experience: '경력 1-3년',
        education: '전문대졸 이상',
        employmentType: '정규직',
        deadline: '2024-09-27',
        description: '반응형 웹사이트 퍼블리싱 및 웹 표준을 준수한 마크업 작업을 담당합니다.',
        requirements: ['HTML/CSS 능숙', '반응형 웹 구현', 'JavaScript 기초', '크로스브라우징'],
        benefits: ['4대보험', '연차 12일', '야근 수당', '점심 제공', '자격증 취득 지원'],
        skills: ['HTML', 'CSS', 'JavaScript', 'jQuery', 'Bootstrap', 'Responsive Design'],
        views: 156,
        applications: 12,
        source: 'incruit' as const,
        externalUrl: 'https://incruit.com/db/jobpost/456789',
        companyLogo: '🌐',
        postedDate: '2024-09-12'
      },
      {
        id: 'ic-002',
        title: '품질관리(QA) 엔지니어',
        company: '제조업체',
        location: '전북 전주시',
        salary: '2800-3600만원',
        experience: '경력 2-5년',
        education: '대졸 이상',
        employmentType: '정규직',
        deadline: '2024-10-08',
        description: '제품 품질관리 및 테스트 프로세스 개선 업무를 담당합니다.',
        requirements: ['품질관리 경험 2년+', '품질경영시스템 이해', 'ISO 9001 지식', '분석적 사고'],
        benefits: ['4대보험', '품질관리 교육', '자격증 취득비', '안정적 근무환경', '정시 퇴근'],
        skills: ['Quality Management', 'ISO 9001', 'Statistical Analysis', 'Process Improvement', 'Documentation'],
        views: 287,
        applications: 19,
        source: 'incruit' as const,
        externalUrl: 'https://incruit.com/db/jobpost/456790',
        companyLogo: '🔍',
        postedDate: '2024-09-05'
      }
    ];

    return keyword ?
      jobs.filter(job => job.title.toLowerCase().includes(keyword.toLowerCase())).slice(0, limit) :
      jobs.slice(0, limit);
  }
}

export const jobService = new JobService();