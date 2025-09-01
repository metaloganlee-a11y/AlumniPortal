import { useState, useEffect } from 'react';

export default function StatisticsSection() {
  const [statistics, setStatistics] = useState([
    { value: 23450, label: "전체 졸업생", color: "text-primary", suffix: "명" },
    { value: 94.2, label: "취업률", color: "text-green-600", suffix: "%" },
    { value: 8340, label: "활동 회원", color: "text-orange-500", suffix: "명" },
    { value: 1247, label: "협력기업", color: "text-purple-600", suffix: "개" },
  ]);

  const baseValues = {
    graduates: 23450,
    employmentRate: 94.2,
    activeMembers: 8340,
    partners: 1247
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setStatistics(prevStats => prevStats.map((stat, index) => {
        const baseValue = Object.values(baseValues)[index];
        const variation = (Math.random() - 0.5) * 0.1; // -5% to +5% range
        let newValue = baseValue * (1 + variation);
        
        // 치업률은 소수점 첫째 자리까지, 나머지는 정수
        if (stat.suffix === '%') {
          newValue = Math.max(90, Math.min(99.9, newValue));
          newValue = Math.round(newValue * 10) / 10;
        } else {
          newValue = Math.max(Math.round(newValue), 1);
        }
        
        return { ...stat, value: newValue };
      }));
    }, 5000); // 5초마다 업데이트

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="bg-white py-12 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">현재 주요 현황</h2>
          <p className="text-gray-600 text-sm">실시간 업데이트 (5초마다 자동 갱신) 📊</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {statistics.map((stat, index) => (
            <div key={index} className="text-center" data-testid={`stat-${stat.label.replace(/\s+/g, '-')}`}>
              <div className={`text-3xl md:text-4xl font-bold ${stat.color} mb-2 transition-all duration-1000`} data-testid={`text-stat-value-${index}`}>
                {stat.suffix === '%' ? `${stat.value}%` : `${stat.value.toLocaleString()}${stat.suffix}`}
              </div>
              <div className="text-muted-foreground" data-testid={`text-stat-label-${index}`}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
