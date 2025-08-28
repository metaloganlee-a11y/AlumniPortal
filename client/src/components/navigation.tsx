import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { label: "주요 서비스", href: "#services" },
    { label: "성공 스토리", href: "#stories" },
    { label: "최신 채용정보", href: "#latest" },
    { label: "문의하기", href: "#contact" },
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
              <button
                key={item.href}
                onClick={() => scrollToSection(item.href)}
                className="text-foreground hover:text-primary transition-colors"
                data-testid={`nav-${item.label.replace(/\s+/g, '-')}`}
              >
                {item.label}
              </button>
            ))}
            <Button 
              className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              data-testid="button-login"
            >
              로그인
            </Button>
          </div>

          <div className="md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" data-testid="button-mobile-menu">
                  <i className="fas fa-bars text-xl"></i>
                </Button>
              </SheetTrigger>
              <SheetContent>
                <div className="flex flex-col space-y-4 mt-8">
                  {navItems.map((item) => (
                    <button
                      key={item.href}
                      onClick={() => scrollToSection(item.href)}
                      className="text-left text-foreground hover:text-primary transition-colors py-2"
                      data-testid={`mobile-nav-${item.label.replace(/\s+/g, '-')}`}
                    >
                      {item.label}
                    </button>
                  ))}
                  <Button 
                    className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors mt-4"
                    data-testid="button-mobile-login"
                  >
                    로그인
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
