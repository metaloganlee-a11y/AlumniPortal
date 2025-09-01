import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();

  const navItems = [
    { label: "홈", href: "/" },
    { label: "채용정보", href: "/jobs" },
    { label: "동문 네트워킹", href: "/networking" },
    { label: "진로상담", href: "/counseling" },
  ];

  const serviceItems = [
    { label: "채용정보", href: "/jobs" },
    { label: "동문 네트워킹", href: "/networking" },
    { label: "진로상담", href: "/counseling" },
    { label: "평생교육", href: "/education" },
    { label: "증명서 발급", href: "/certifications" },
    { label: "경력 관리", href: "/career" },
    { label: "취업박람회", href: "/job-fair" },
    { label: "창업지원", href: "/startup" },
    { label: "해외기업 취업", href: "/global" },
    { label: "AI 추천", href: "/ai-recommendations" },
    { label: "산업체 견학", href: "/industry-visit" },
    { label: "성공사례", href: "/success-stories" },
    { label: "현황 모니터링", href: "/monitoring" },
  ];

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsOpen(false);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="text-2xl font-bold text-primary" data-testid="logo">DREAM BRIDGE</div>
            <div className="hidden md:block text-sm text-muted-foreground">
              전주공업고등학교 졸업생 네트워크
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-foreground hover:text-primary transition-colors"
                data-testid={`nav-${item.label.replace(/\s+/g, '-')}`}
              >
                {item.label}
              </Link>
            ))}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="text-foreground hover:text-primary transition-colors">
                  전체 서비스 ▼
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-48">
                {serviceItems.map((item) => (
                  <DropdownMenuItem key={item.href} asChild>
                    <Link href={item.href} className="w-full">
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm" asChild>
                <Link href="/graduate-registration">졸업생 등록</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/company-registration">회사정보 등록</Link>
              </Button>
              
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-muted-foreground">
                    {user?.email || '사용자'}님
                  </span>
                  <Button 
                    variant="outline"
                    onClick={() => window.location.href = '/api/logout'}
                    data-testid="button-logout"
                  >
                    로그아웃
                  </Button>
                </div>
              ) : (
                <Button asChild
                  className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  data-testid="button-login"
                >
                  <Link href="/login">로그인</Link>
                </Button>
              )}
            </div>
          </div>

          <div className="md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" data-testid="button-mobile-menu">
                  <i className="fas fa-bars text-xl" aria-hidden="true"></i>
                </Button>
              </SheetTrigger>
              <SheetContent className="overflow-y-auto" aria-describedby="mobile-menu-description">
                <div className="sr-only">
                  <h2>모바일 메뉴</h2>
                  <p id="mobile-menu-description">모바일 네비게이션 메뉴</p>
                </div>
                <div className="flex flex-col space-y-4 mt-8 pb-8">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="text-left text-foreground hover:text-primary transition-colors py-2"
                      data-testid={`mobile-nav-${item.label.replace(/\s+/g, '-')}`}
                    >
                      {item.label}
                    </Link>
                  ))}
                  
                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium text-foreground mb-2">전체 서비스</p>
                    {serviceItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className="block text-left text-muted-foreground hover:text-primary transition-colors py-1 pl-2"
                        data-testid={`mobile-service-${item.label.replace(/\s+/g, '-')}`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                  
                  <div className="pt-4 border-t space-y-3">
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/graduate-registration" onClick={() => setIsOpen(false)}>졸업생 등록</Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/company-registration" onClick={() => setIsOpen(false)}>회사정보 등록</Link>
                    </Button>
                  </div>
                  
                  {isAuthenticated ? (
                    <div className="pt-4 border-t">
                      <p className="text-sm text-muted-foreground mb-2">
                        {user?.email || '사용자'}님
                      </p>
                      <Button 
                        variant="outline"
                        onClick={() => {
                          window.location.href = '/api/logout';
                          setIsOpen(false);
                        }}
                        data-testid="button-mobile-logout"
                      >
                        로그아웃
                      </Button>
                    </div>
                  ) : (
                    <Button asChild
                      className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors mt-4"
                      data-testid="button-mobile-login"
                    >
                      <Link href="/login" onClick={() => setIsOpen(false)}>로그인</Link>
                    </Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
