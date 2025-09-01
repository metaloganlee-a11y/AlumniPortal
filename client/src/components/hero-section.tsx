import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function HeroSection() {
  return (
    <section className="hero-gradient text-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6" data-testid="text-hero-title">
              미래를 함께 만들어가는<br />
              <span className="text-yellow-300">졸업생 네트워크</span>
            </h1>
            <p className="text-xl text-blue-100 mb-8 leading-relaxed" data-testid="text-hero-description">
              전주공고 졸업생의 성공적인 진로와 지속적인 성장을 지원합니다. 
              풍부한 네트워크를 통해 새로운 기회를 발견하세요.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild
                size="lg"
                className="bg-white text-primary px-8 py-3 font-bold hover:bg-gray-100 transition-colors shadow-lg"
                data-testid="button-register-graduate"
              >
                <Link href="/graduate-registration">
                  <i className="fas fa-user-plus mr-2" aria-hidden="true"></i>
                  졸업생 등록하기
                </Link>
              </Button>
              <Button asChild
                size="lg"
                className="bg-yellow-400 text-black px-8 py-3 font-bold hover:bg-yellow-300 transition-colors border-2 border-yellow-400 shadow-lg"
                data-testid="button-register-company"
              >
                <Link href="/company-registration">
                  <i className="fas fa-building mr-2" aria-hidden="true"></i>
                  회사 정보 등록
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
              alt="Modern industrial facility with advanced technology" 
              className="rounded-xl shadow-2xl w-full h-auto"
              data-testid="img-hero"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
