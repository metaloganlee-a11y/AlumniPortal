import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";

interface RecruitmentAnalytics {
  totalApplications: number;
  applicationsByMonth: { month: string; applications: number; hires: number }[];
  applicationsBySource: { source: string; count: number; percentage: number }[];
  applicationsByDepartment: { department: string; applications: number; hires: number; ratio: number }[];
  candidateQuality: { period: string; averageScore: number; interviewRate: number; hireRate: number }[];
  timeToHire: { position: string; averageDays: number; target: number }[];
  costPerHire: { department: string; cost: number; budget: number }[];
}

interface CompanyMetrics {
  employeeRetention: number;
  employeeSatisfaction: number;
  diversityIndex: number;
  performanceRating: number;
  recruitmentEfficiency: number;
  brandRecognition: number;
}

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState("3months");
  const [selectedMetric, setSelectedMetric] = useState("applications");

  // Mock data - 실제로는 API에서 가져와야 함
  const mockAnalytics: RecruitmentAnalytics = {
    totalApplications: 247,
    applicationsByMonth: [
      { month: "10월", applications: 45, hires: 3 },
      { month: "11월", applications: 62, hires: 5 },
      { month: "12월", applications: 58, hires: 4 },
      { month: "1월", applications: 82, hires: 7 }
    ],
    applicationsBySource: [
      { source: "드림브릿지", count: 89, percentage: 36 },
      { source: "자사 홈페이지", count: 67, percentage: 27 },
      { source: "채용사이트", count: 54, percentage: 22 },
      { source: "추천", count: 37, percentage: 15 }
    ],
    applicationsByDepartment: [
      { department: "연구개발", applications: 78, hires: 6, ratio: 7.7 },
      { department: "생산기술", applications: 65, hires: 5, ratio: 7.7 },
      { department: "품질관리", applications: 43, hires: 3, ratio: 7.0 },
      { department: "영업마케팅", applications: 34, hires: 2, ratio: 5.9 },
      { department: "관리", applications: 27, hires: 3, ratio: 11.1 }
    ],
    candidateQuality: [
      { period: "10월", averageScore: 3.2, interviewRate: 15, hireRate: 6.7 },
      { period: "11월", averageScore: 3.4, interviewRate: 18, hireRate: 8.1 },
      { period: "12월", averageScore: 3.6, interviewRate: 22, hireRate: 6.9 },
      { period: "1월", averageScore: 3.8, interviewRate: 24, hireRate: 8.5 }
    ],
    timeToHire: [
      { position: "전자회로 설계", averageDays: 28, target: 30 },
      { position: "기계설계", averageDays: 32, target: 30 },
      { position: "품질관리", averageDays: 25, target: 25 },
      { position: "소프트웨어 개발", averageDays: 35, target: 30 }
    ],
    costPerHire: [
      { department: "연구개발", cost: 450, budget: 500 },
      { department: "생산기술", cost: 380, budget: 400 },
      { department: "품질관리", cost: 320, budget: 350 },
      { department: "영업마케팅", cost: 290, budget: 300 }
    ]
  };

  const mockMetrics: CompanyMetrics = {
    employeeRetention: 92.5,
    employeeSatisfaction: 4.2,
    diversityIndex: 78.3,
    performanceRating: 4.1,
    recruitmentEfficiency: 85.7,
    brandRecognition: 73.2
  };

  const { data: analytics = mockAnalytics } = useQuery<RecruitmentAnalytics>({
    queryKey: ['/api/analytics/recruitment', selectedPeriod],
    enabled: !!user && user.userType === 'company'
  });

  const { data: metrics = mockMetrics } = useQuery<CompanyMetrics>({
    queryKey: ['/api/analytics/metrics'],
    enabled: !!user && user.userType === 'company'
  });

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  const exportReport = (reportType: string) => {
    // 실제로는 API 호출을 통해 보고서 생성
    const reportData = {
      type: reportType,
      period: selectedPeriod,
      generatedAt: new Date().toISOString(),
      data: analytics
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportType}_report_${selectedPeriod}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!user || user.userType !== 'company') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600">접근 권한이 없습니다</h1>
            <p className="text-gray-600 mt-2">기업 회원만 접근 가능합니다.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">채용 분석</h1>
          <p className="text-gray-600 mt-2">데이터 기반 채용 인사이트와 성과 분석</p>
        </div>

        {/* 필터 및 내보내기 */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex gap-4">
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="기간 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1month">최근 1개월</SelectItem>
                    <SelectItem value="3months">최근 3개월</SelectItem>
                    <SelectItem value="6months">최근 6개월</SelectItem>
                    <SelectItem value="1year">최근 1년</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="지표 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="applications">지원 현황</SelectItem>
                    <SelectItem value="quality">후보자 품질</SelectItem>
                    <SelectItem value="efficiency">채용 효율성</SelectItem>
                    <SelectItem value="cost">채용 비용</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => exportReport('recruitment')}
                  data-testid="button-export-recruitment"
                >
                  채용 보고서 내보내기
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => exportReport('performance')}
                  data-testid="button-export-performance"
                >
                  성과 보고서 내보내기
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">전체 개요</TabsTrigger>
            <TabsTrigger value="applications">지원 분석</TabsTrigger>
            <TabsTrigger value="quality">품질 분석</TabsTrigger>
            <TabsTrigger value="efficiency">효율성 분석</TabsTrigger>
            <TabsTrigger value="benchmarks">벤치마크</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {/* KPI 대시보드 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">총 지원자</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.totalApplications}명</div>
                  <p className="text-xs text-gray-500 mt-1">전월 대비 +15.3%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">평균 채용률</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">7.8%</div>
                  <p className="text-xs text-gray-500 mt-1">업계 평균 6.2%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">평균 채용기간</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">29일</div>
                  <p className="text-xs text-gray-500 mt-1">목표 30일 대비 양호</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">채용 비용</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">358만원</div>
                  <p className="text-xs text-gray-500 mt-1">1인당 평균</p>
                </CardContent>
              </Card>
            </div>

            {/* 메인 차트 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>월별 지원 및 채용 현황</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analytics.applicationsByMonth}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="applications" fill="#8884d8" name="지원자 수" />
                      <Bar dataKey="hires" fill="#82ca9d" name="채용자 수" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>지원 경로별 분석</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analytics.applicationsBySource}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                        label={({source, percentage}) => `${source}: ${percentage}%`}
                      >
                        {analytics.applicationsBySource.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="applications">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>부서별 지원 현황</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.applicationsByDepartment.map((dept, index) => (
                      <div key={dept.department} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium">{dept.department}</h4>
                          <div className="flex gap-4 text-sm text-gray-600 mt-1">
                            <span>지원: {dept.applications}명</span>
                            <span>채용: {dept.hires}명</span>
                            <span>채용률: {dept.ratio}%</span>
                          </div>
                        </div>
                        <div className="w-32">
                          <Progress value={dept.ratio * 10} />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>지원 트렌드</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={analytics.applicationsByMonth}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="applications" 
                        stackId="1" 
                        stroke="#8884d8" 
                        fill="#8884d8" 
                        name="총 지원자"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="quality">
            <Card>
              <CardHeader>
                <CardTitle>후보자 품질 지표</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={analytics.candidateQuality}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="averageScore" 
                      stroke="#8884d8" 
                      name="평균 점수" 
                    />
                    <Line 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="interviewRate" 
                      stroke="#82ca9d" 
                      name="면접 진행률 (%)" 
                    />
                    <Line 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="hireRate" 
                      stroke="#ffc658" 
                      name="채용률 (%)" 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="efficiency">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>채용 소요시간</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.timeToHire.map((item, index) => (
                      <div key={item.position} className="flex items-center justify-between">
                        <span className="font-medium">{item.position}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{item.averageDays}일</span>
                          <Badge variant={item.averageDays <= item.target ? "default" : "destructive"}>
                            목표: {item.target}일
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>채용 비용 분석</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analytics.costPerHire}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="department" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="cost" fill="#8884d8" name="실제 비용 (만원)" />
                      <Bar dataKey="budget" fill="#82ca9d" name="예산 (만원)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="benchmarks">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">직원 유지율</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.employeeRetention}%</div>
                  <Progress value={metrics.employeeRetention} className="mt-2" />
                  <p className="text-xs text-gray-500 mt-1">업계 평균: 87.3%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">직원 만족도</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.employeeSatisfaction}/5.0</div>
                  <Progress value={metrics.employeeSatisfaction * 20} className="mt-2" />
                  <p className="text-xs text-gray-500 mt-1">업계 평균: 3.8</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">다양성 지수</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.diversityIndex}%</div>
                  <Progress value={metrics.diversityIndex} className="mt-2" />
                  <p className="text-xs text-gray-500 mt-1">목표: 80%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">성과 평가</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.performanceRating}/5.0</div>
                  <Progress value={metrics.performanceRating * 20} className="mt-2" />
                  <p className="text-xs text-gray-500 mt-1">전년 대비 +0.2</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">채용 효율성</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.recruitmentEfficiency}%</div>
                  <Progress value={metrics.recruitmentEfficiency} className="mt-2" />
                  <p className="text-xs text-gray-500 mt-1">업계 최상위 10%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">브랜드 인지도</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.brandRecognition}%</div>
                  <Progress value={metrics.brandRecognition} className="mt-2" />
                  <p className="text-xs text-gray-500 mt-1">지역 기업 중 상위 15%</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}