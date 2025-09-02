import { Card, CardContent } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

interface ServiceCard {
  icon: string;
  title: string;
  description: string;
  color: string;
  textColor: string;
  link: string;
}

export default function ServicesSection() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // 이력서 첨삭 서비스 클릭 핸들러
  const handleResumeServiceClick = (e: React.MouseEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      // 로그인 필요
      setLocation('/login');
      return;
    }

    // 사용자 유형별 적절한 페이지로 이동
    switch (user?.userType) {
      case 'student':
      case 'graduate':
        setLocation('/resume-management');
        break;
      case 'teacher':
        setLocation('/teacher-resume-review');
        break;
      case 'admin':
      case 'company':
      default:
        setLocation('/ai-resume-review');
        break;
    }
  };

  const services: ServiceCard[] = [
    {
      icon: "fas fa-briefcase",
      title: "취업 정보 서비스",
      description: "최신 채용 정보와 맞춤형 일자리 추천을 받아보세요. 기업별 상세 정보와 지원 가이드를 제공합니다.",
      color: "bg-blue-600",
      textColor: "text-blue-600",
      link: "/jobs"
    },
    {
      icon: "fas fa-users",
      title: "동문 네트워킹",
      description: "선후배 졸업생들과 연결되어 멘토링과 네트워킹 기회를 만들어보세요.",
      color: "bg-green-600",
      textColor: "text-green-600",
      link: "/networking"
    },
    {
      icon: "fas fa-user-tie",
      title: "진로 상담 서비스",
      description: "전문 상담사와의 1:1 진로 상담을 통해 개인 맞춤 진로 설계를 지원합니다.",
      color: "bg-orange-600",
      textColor: "text-orange-600",
      link: "/counseling"
    },
    {
      icon: "fas fa-graduation-cap",
      title: "평생 교육 프로그램",
      description: "기술 트렌드와 업무 역량 향상을 위한 다양한 교육 프로그램을 제공합니다.",
      color: "bg-purple-600",
      textColor: "text-purple-600",
      link: "/education"
    },
    {
      icon: "fas fa-certificate",
      title: "증명서 발급",
      description: "졸업 증명서, 성적 증명서 등 각종 학교 관련 증명서를 온라인으로 신청하고 발급받으세요.",
      color: "bg-indigo-600",
      textColor: "text-indigo-600",
      link: "/certifications"
    },
    {
      icon: "fas fa-chart-line",
      title: "경력 관리",
      description: "개인 이력과 경력 현황을 체계적으로 관리하고 업데이트할 수 있습니다.",
      color: "bg-teal-600",
      textColor: "text-teal-600",
      link: "/career"
    },
    {
      icon: "fas fa-calendar-check",
      title: "취업 박람회 정보",
      description: "다양한 취업 박람회 및 채용 행사 정보를 제공하여 직접 만날 수 있는 기회를 제공합니다.",
      color: "bg-emerald-600",
      textColor: "text-emerald-600",
      link: "/job-fair"
    },
    {
      icon: "fas fa-certificate",
      title: "기술 자격증 지원",
      description: "산업 기술 자격증 취득을 위한 정보 제공, 교육 과정 안내 및 지원 서비스를 제공합니다.",
      color: "bg-amber-600",
      textColor: "text-amber-600",
      link: "/certifications"
    },
    {
      icon: "fas fa-rocket",
      title: "창업 지원 서비스",
      description: "창업 아이디어 발굴부터 사업 계획서 작성, 투자 유치까지 창업 전 과정을 지원합니다.",
      color: "bg-rose-600",
      textColor: "text-rose-600",
      link: "/startup"
    },
    {
      icon: "fas fa-globe-asia",
      title: "지역 내 해외 기업 취업 지원",
      description: "지역에 소재한 해외 기업 및 글로벌 기업 취업을 위한 정보와 지원을 제공합니다.",
      color: "bg-cyan-600",
      textColor: "text-cyan-600",
      link: "/global"
    },
    {
      icon: "fas fa-robot",
      title: "이력서 첨삭 서비스",
      description: "AI 및 전문가 지원을 통한 이력서 작성 및 첨삭 서비스로 완벽한 이력서를 만들어보세요.",
      color: "bg-violet-600",
      textColor: "text-violet-600",
      link: "/resume-service-hub"
    },
    {
      icon: "fas fa-industry",
      title: "산업체 견학 프로그램",
      description: "실제 현장 경험을 통해 산업 동향을 파악하고 취업 기회를 탐색할 수 있습니다.",
      color: "bg-slate-600",
      textColor: "text-slate-600",
      link: "/industry-visit"
    },
    {
      icon: "fas fa-brain",
      title: "맞춤형 채용 AI 추천",
      description: "최신 채용 정보와 개인 성향 분석을 통한 AI 맞춤형 채용 정보 추천 서비스를 제공합니다.",
      color: "bg-pink-600",
      textColor: "text-pink-600",
      link: "/ai-recommendations"
    }
  ];

  return (
    <section id="services" className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4" data-testid="text-services-title">
            주요 서비스
          </h2>
          <p className="text-xl text-muted-foreground" data-testid="text-services-description">
            졸업생들의 성공적인 진로를 위한 다양한 지원 서비스를 제공합니다
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow" data-testid={`card-service-${index}`}>
              <CardContent className="p-8">
                <div className={`w-16 h-16 ${service.color} rounded-full flex items-center justify-center mb-6`}>
                  <i className={`${service.icon} text-white text-2xl`} aria-hidden="true"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-4" data-testid={`text-service-title-${index}`}>
                  {service.title}
                </h3>
                <p className="text-muted-foreground mb-6 leading-relaxed" data-testid={`text-service-description-${index}`}>
                  {service.description}
                </p>
                {service.title === "이력서 첨삭 서비스" ? (
                  <button
                    onClick={handleResumeServiceClick}
                    className={`${service.textColor} font-semibold hover:opacity-80 transition-colors flex items-center bg-transparent border-none cursor-pointer p-0`}
                    data-testid={`button-service-detail-${index}`}
                  >
                    자세히 보기 <i className="fas fa-arrow-right ml-2" aria-hidden="true"></i>
                  </button>
                ) : (
                  <Link 
                    href={service.link}
                    className={`${service.textColor} font-semibold hover:opacity-80 transition-colors flex items-center`}
                    data-testid={`button-service-detail-${index}`}
                  >
                    자세히 보기 <i className="fas fa-arrow-right ml-2" aria-hidden="true"></i>
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
