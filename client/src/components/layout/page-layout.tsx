import { ReactNode } from "react";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";

interface PageLayoutProps {
  children: ReactNode;
  showFooter?: boolean;
  className?: string;
}

export default function PageLayout({ 
  children, 
  showFooter = true, 
  className = "" 
}: PageLayoutProps) {
  return (
    <div className={`min-h-screen bg-background text-foreground font-korean ${className}`}>
      <Navigation />
      <main className="flex-1">
        {children}
      </main>
      {showFooter && <Footer />}
    </div>
  );
}