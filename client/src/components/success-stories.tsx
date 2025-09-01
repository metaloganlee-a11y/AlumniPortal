import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import parkJiyoungImage from "@assets/generated_images/LG전자_여성_엔지니어_전문사진_5ada5584.png";

interface Graduate {
  id: string;
  name: string;
  year: string;
  position: string;
  company: string;
  testimonial: string;
  date: string;
  image: string;
}

export default function SuccessStories() {
  const graduates: Graduate[] = [
    {
      id: "kim-minsu-hyundai-2018",
      name: "김민수",
      year: "'18년 졸업",
      position: "현대자동차 생산기술팀 팀장",
      company: "현대자동차",
      testimonial: "학교에서 배운 기계설계 기초가 현재 업무에 큰 도움이 되고 있습니다. 후배들도 꾸준히 공부하며 자신의 목표를 향해 달려나가시길 바랍니다.",
      date: "2025.08.10",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=300"
    },
    {
      id: "park-jiyoung-lg-2019",
      name: "박지영",
      year: "'19년 졸업",
      position: "LG전자 품질관리 선임연구원",
      company: "LG전자",
      testimonial: "졸업 후 지속적인 학습과 기술 개발 의지를 가지고 열심히 생활하고 있습니다. 학교의 든든한 지원이 큰 힘이 되어주었어요.",
      date: "2025.08.08",
      image: parkJiyoungImage
    },
    {
      id: "lee-junho-mekatech-2016",
      name: "이준호",
      year: "'16년 졸업",
      position: "테크스타트업 (주)메카텍 대표",
      company: "메카텍",
      testimonial: "학교에서의 실무 중심 교육과 창업의 꿈을 키울 수 있었습니다. 후배들에게도 창업 멘토링을 제공하고 있어요.",
      date: "2025.08.05",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=300"
    }
  ];

  return (
    <section id="stories" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4" data-testid="text-stories-title">
            성공 스토리
          </h2>
          <p className="text-xl text-muted-foreground mb-8" data-testid="text-stories-description">
            전주공고 졸업생들의 다양한 성공 사례를 만나보세요
          </p>
          <Button asChild
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 font-bold hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105 shadow-lg rounded-full"
            data-testid="button-view-all-stories"
          >
            <Link href="/success-stories">
              <i className="fas fa-star mr-2" aria-hidden="true"></i>
              성공스토리 전체보기
              <i className="fas fa-arrow-right ml-2" aria-hidden="true"></i>
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {graduates.map((graduate, index) => (
            <Link key={graduate.id} href={`/success-stories/${graduate.id}`}>
              <Card className="bg-muted/30 text-center cursor-pointer hover:bg-muted/50 transition-all duration-200 hover:shadow-lg hover:scale-105 transform" data-testid={`card-graduate-${index}`}>
                <CardContent className="p-8">
                  <img 
                    src={graduate.image}
                    alt={`${graduate.name} profile`}
                    className="w-24 h-24 rounded-full mx-auto mb-6 object-cover"
                    data-testid={`img-graduate-${index}`}
                  />
                  <h3 className="text-xl font-bold text-foreground mb-2" data-testid={`text-graduate-name-${index}`}>
                    {graduate.name} ({graduate.year})
                  </h3>
                  <p className="text-primary font-semibold mb-4" data-testid={`text-graduate-position-${index}`}>
                    {graduate.position}
                  </p>
                  <p className="text-muted-foreground text-sm leading-relaxed" data-testid={`text-graduate-testimonial-${index}`}>
                    "{graduate.testimonial}"
                  </p>
                  <div className="text-xs text-muted-foreground mt-4" data-testid={`text-graduate-date-${index}`}>
                    {graduate.date}
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity"
                    data-testid={`button-read-more-${index}`}
                  >
                    자세히 보기
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
