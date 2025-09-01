import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";

interface QuickService {
  icon: string;
  title: string;
  description: string;
  color: string;
  hoverColor: string;
  href: string;
}

export default function QuickServices() {
  const quickServices: QuickService[] = [
    {
      icon: "fas fa-user-plus",
      title: "졸업생 등록",
      description: "졸업생 정보 등록하기",
      color: "bg-primary text-white",
      hoverColor: "hover:bg-primary/90",
      href: "/graduate-registration"
    },
    {
      icon: "fas fa-building",
      title: "회사정보 등록",
      description: "기업 정보 및 채용정보 등록",
      color: "bg-green-600 text-white",
      hoverColor: "hover:bg-green-700",
      href: "/company-registration"
    },
    {
      icon: "fas fa-handshake",
      title: "상담 예약",
      description: "진로상담 및 취업상담 신청",
      color: "bg-orange-500 text-white",
      hoverColor: "hover:bg-orange-600",
      href: "/counseling"
    },
    {
      icon: "fas fa-briefcase",
      title: "채용정보",
      description: "최신 채용공고 확인하기",
      color: "bg-purple-600 text-white",
      hoverColor: "hover:bg-purple-700",
      href: "/jobs"
    }
  ];

  // Latest employment statistics
  const latestStats = [
    { value: "0", label: "신규 채용공고", color: "text-primary" },
    { value: "0", label: "추천 기업", color: "text-green-600" },
    { value: "0", label: "면접 일정", color: "text-orange-500" },
    { value: "0", label: "합격 알림", color: "text-purple-600" }
  ];

  return (
    <>
      {/* Latest Employment Info */}
      <section id="latest" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4" data-testid="text-employment-title">
              최신 채용정보
            </h2>
            <p className="text-xl text-muted-foreground" data-testid="text-employment-description">
              우리 졸업생들을 위한 맞춤형 채용정보를 확인하세요
            </p>
          </div>

          <Card className="shadow-sm border border-border">
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {latestStats.map((stat, index) => (
                  <div key={index} className="text-center" data-testid={`stat-employment-${index}`}>
                    <div className={`text-2xl font-bold ${stat.color} mb-2`} data-testid={`text-employment-value-${index}`}>
                      {stat.value}
                    </div>
                    <div className="text-muted-foreground" data-testid={`text-employment-label-${index}`}>
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Quick Service Access */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4" data-testid="text-quick-services-title">
              빠른 서비스
            </h2>
            <p className="text-xl text-muted-foreground" data-testid="text-quick-services-description">
              자주 사용하는 서비스를 빠르게 이용하세요
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickServices.map((service, index) => (
              <Link key={index} href={service.href}>
                <Card 
                  className={`${service.color} ${service.hoverColor} transition-colors cursor-pointer h-full`}
                  data-testid={`card-quick-service-${index}`}
                >
                  <CardContent className="p-8 text-center h-full flex flex-col justify-center">
                    <i className={`${service.icon} text-3xl mb-4`} data-testid={`icon-quick-service-${index}`}></i>
                    <h3 className="text-lg font-bold mb-2" data-testid={`text-quick-service-title-${index}`}>
                      {service.title}
                    </h3>
                    <p className="text-sm opacity-90" data-testid={`text-quick-service-description-${index}`}>
                      {service.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
