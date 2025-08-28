import { Card, CardContent } from "@/components/ui/card";

interface ServiceCard {
  icon: string;
  title: string;
  description: string;
  color: string;
  textColor: string;
}

export default function ServicesSection() {
  const services: ServiceCard[] = [
    {
      icon: "fas fa-briefcase",
      title: "취업정보 서비스",
      description: "최신 채용정보와 맞춤형 일자리 추천을 받아보세요. 기업별 상세 정보와 지원 가이드를 제공합니다.",
      color: "service-blue",
      textColor: "text-blue-600"
    },
    {
      icon: "fas fa-users",
      title: "동문 네트워킹",
      description: "선후배 졸업생들과 연결되어 멘토링과 네트워킹 기회를 만들어보세요.",
      color: "service-green",
      textColor: "text-green-600"
    },
    {
      icon: "fas fa-comments",
      title: "진로상담 서비스",
      description: "전문 상담사와의 1:1 진로상담을 통해 개인 맞춤 진로 설계를 지원합니다.",
      color: "service-orange",
      textColor: "text-orange-600"
    },
    {
      icon: "fas fa-graduation-cap",
      title: "평생교육 프로그램",
      description: "기술 트렌드와 업무 역량 향상을 위한 다양한 교육 프로그램을 제공합니다.",
      color: "service-purple",
      textColor: "text-purple-600"
    },
    {
      icon: "fas fa-file-alt",
      title: "증명서 발급",
      description: "졸업증명서, 성적증명서 등 각종 학교 관련 증명서를 온라인으로 신청하고 발급받으세요.",
      color: "service-indigo",
      textColor: "text-indigo-600"
    },
    {
      icon: "fas fa-chart-line",
      title: "경력 관리",
      description: "개인 이력과 경력 현황을 체계적으로 관리하고 업데이트할 수 있습니다.",
      color: "service-teal",
      textColor: "text-teal-600"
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
                  <i className={`${service.icon} text-white text-2xl`}></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-4" data-testid={`text-service-title-${index}`}>
                  {service.title}
                </h3>
                <p className="text-muted-foreground mb-6 leading-relaxed" data-testid={`text-service-description-${index}`}>
                  {service.description}
                </p>
                <button 
                  className={`${service.textColor} font-semibold hover:opacity-80 transition-colors flex items-center`}
                  data-testid={`button-service-detail-${index}`}
                >
                  자세히 보기 <i className="fas fa-arrow-right ml-2"></i>
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
