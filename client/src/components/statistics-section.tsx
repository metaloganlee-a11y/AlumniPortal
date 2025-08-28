export default function StatisticsSection() {
  const statistics = [
    { value: "0", label: "전체 졸업생", color: "text-primary" },
    { value: "0%", label: "취업률", color: "text-green-600" },
    { value: "0", label: "활동 회원", color: "text-orange-500" },
    { value: "0", label: "협력기업", color: "text-purple-600" },
  ];

  return (
    <section className="bg-white py-12 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {statistics.map((stat, index) => (
            <div key={index} className="text-center" data-testid={`stat-${stat.label.replace(/\s+/g, '-')}`}>
              <div className={`text-3xl md:text-4xl font-bold ${stat.color} mb-2`} data-testid={`text-stat-value-${index}`}>
                {stat.value}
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
