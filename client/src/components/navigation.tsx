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
import { apiRequest } from "@/lib/queryClient";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, logout, refreshUser } = useAuth();

  const handleTestLogin = async () => {
    try {
      const response = await apiRequest('POST', '/api/auth/dev-login', {
        userType: 'student'
      });
      
      if (response.ok) {
        await refreshUser();
      }
    } catch (error) {
      console.error('테스트 로그인 실패:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('로그아웃 실패:', error);
    }
  };

  const navItems = [
    { label: "홈", href: "/" },
    { label: "채용 정보", href: "/jobs" },
    { label: "동문 네트워킹", href: "/networking" },
    { label: "진로 상담", href: "/counseling" },
  ];

  const serviceItems = [
    { label: "채용 정보", href: "/jobs" },
    { label: "동문 네트워킹", href: "/networking" },
    { label: "진로 상담", href: "/counseling" },
    { label: "평생 교육", href: "/education" },
    { label: "증명서 발급", href: "/certifications" },
    { label: "경력 관리", href: "/career" },
    { label: "취업 박람회", href: "/job-fair" },
    { label: "창업 지원", href: "/startup" },
    { label: "해외 기업 취업", href: "/global" },
    { label: "AI 추천", href: "/ai-recommendations" },
    { label: "산업체 견학", href: "/industry-visit" },
    { label: "성공 사례", href: "/success-stories" },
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
        <div className="flex justify-between items-center h-18 lg:h-20">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-3" data-testid="logo">
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg transition-all duration-200">
                  <i className="fas fa-bridge text-white text-lg lg:text-xl" aria-hidden="true"></i>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 lg:w-5 lg:h-5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                  <i className="fas fa-star text-white text-xs" aria-hidden="true"></i>
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-xl lg:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent whitespace-nowrap">
                  DREAM BRIDGE
                </div>
                <div className="hidden sm:block text-xs text-muted-foreground -mt-1 whitespace-nowrap">
                  전주공업고등학교 졸업생 네트워크
                </div>
              </div>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-4 lg:space-x-6 xl:space-x-8">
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

            <div className="flex items-center space-x-2 lg:space-x-3">
              <Button variant="outline" size="sm" asChild>
                <Link href="/graduate-registration">졸업생 등록</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/company-registration">회사 정보 등록</Link>
              </Button>
              
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-muted-foreground">
                    {user?.name || user?.email || '사용자'}님
                  </span>
                  <Button 
                    variant="outline"
                    onClick={handleLogout}
                    data-testid="button-logout"
                  >
                    로그아웃
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  {process.env.NODE_ENV === 'development' && (
                    <Button 
                      variant="outline"
                      onClick={handleTestLogin}
                      data-testid="button-test-login"
                      size="sm"
                    >
                      테스트 로그인
                    </Button>
                  )}
                  <Button asChild
                    className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                    data-testid="button-login"
                  >
                    <Link href="/login">로그인</Link>
                  </Button>
                </div>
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
                
                <div className="flex items-center justify-center space-x-3 py-4 border-b border-border mb-6">
                  <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                      <i className="fas fa-bridge text-white text-lg" aria-hidden="true"></i>
                    </div>
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                      <i className="fas fa-star text-white text-xs" aria-hidden="true"></i>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      DREAM BRIDGE
                    </div>
                    <div className="text-xs text-muted-foreground">
                      전주공업고등학교 졸업생 네트워크
                    </div>
                  </div>
                </div>

                <div className="flex flex-col space-y-4 pb-8">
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
                      <Link href="/company-registration" onClick={() => setIsOpen(false)}>회사 정보 등록</Link>
                    </Button>
                  </div>
                  
                  {isAuthenticated ? (
                    <div className="pt-4 border-t">
                      <p className="text-sm text-muted-foreground mb-2">
                        {user?.name || user?.email || '사용자'}님
                      </p>
                      <Button 
                        variant="outline"
                        onClick={() => {
                          handleLogout();
                          setIsOpen(false);
                        }}
                        data-testid="button-mobile-logout"
                      >
                        로그아웃
                      </Button>
                    </div>
                  ) : (
                    <div className="pt-4 border-t space-y-3">
                      {process.env.NODE_ENV === 'development' && (
                        <Button 
                          variant="outline"
                          onClick={() => {
                            handleTestLogin();
                            setIsOpen(false);
                          }}
                          data-testid="button-mobile-test-login"
                        >
                          테스트 로그인
                        </Button>
                      )}
                      <Button asChild
                        className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                        data-testid="button-mobile-login"
                      >
                        <Link href="/login" onClick={() => setIsOpen(false)}>로그인</Link>
                      </Button>
                    </div>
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
