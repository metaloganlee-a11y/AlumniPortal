export default function Footer() {
  const quickLinks = [
    "학교 홈페이지",
    "취업 현황", 
    "동문회",
    "입학 정보"
  ];

  const supportServices = [
    "이용 가이드",
    "자주 묻는 질문",
    "개인정보처리방침",
    "서비스 이용약관"
  ];

  return (
    <footer id="contact" className="bg-slate-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-2xl font-bold mb-6" data-testid="text-school-name">
              전주공업고등학교
            </h3>
            <p className="text-gray-300 mb-6 leading-relaxed" data-testid="text-school-description">
              직업교육을 선도하는 세계 최고의 명품 마이스터고 졸업생 이력관리시스템
            </p>
            <div className="space-y-3 text-gray-300">
              <div className="flex items-center" data-testid="contact-address">
                <i className="fas fa-map-marker-alt w-5 text-primary"></i>
                <span className="ml-3">전라북도 전주시 덕진구 백제대로 783</span>
              </div>
              <div className="flex items-center" data-testid="contact-phone">
                <i className="fas fa-phone w-5 text-primary"></i>
                <span className="ml-3">063-210-9350</span>
              </div>
              <div className="flex items-center" data-testid="contact-email">
                <i className="fas fa-envelope w-5 text-primary"></i>
                <span className="ml-3">dreamstart@jt.hs.kr</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold text-white mb-6" data-testid="text-quick-links">
              빠른 링크
            </h4>
            <ul className="space-y-3 text-gray-300">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a 
                    href="#" 
                    className="hover:text-primary transition-colors"
                    data-testid={`link-${link.replace(/\s+/g, '-')}`}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold text-white mb-6" data-testid="text-support-services">
              지원 서비스
            </h4>
            <ul className="space-y-3 text-gray-300">
              {supportServices.map((service, index) => (
                <li key={index}>
                  <a 
                    href="#" 
                    className="hover:text-primary transition-colors"
                    data-testid={`link-${service.replace(/\s+/g, '-')}`}
                  >
                    {service}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-12 pt-8 text-center text-gray-400">
          <p data-testid="text-copyright">
            &copy; 2025 전주공업고등학교. 꿈이 싹 트고 열매를 맺는 공간
          </p>
        </div>
      </div>

      {/* Floating Chat Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button 
          className="bg-primary text-white w-14 h-14 rounded-full shadow-lg hover:bg-primary/90 transition-colors flex items-center justify-center"
          data-testid="button-chat"
        >
          <i className="fas fa-comments text-xl"></i>
        </button>
      </div>
    </footer>
  );
}
