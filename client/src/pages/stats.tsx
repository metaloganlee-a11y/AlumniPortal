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
import { Calendar } from "@/components/ui/calendar";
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
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";

interface StatData {
  category: string;
  value: number;
  target: number;
  change: number;
  status: 'up' | 'down' | 'stable';
}

interface TimeSeriesData {
  date: string;
  counseling: number;
  placement: number;
  satisfaction: number;
  applications: number;
}

interface DepartmentStats {
  department: string;
  students: number;
  gpa: number;
  attendance: number;
  employment: number;
  satisfaction: number;
  skills: number;
}

export default function StatsPage() {
  const { user } = useAuth();
  const [selectedMetric, setSelectedMetric] = useState("employment");
  const [selectedTimeframe, setSelectedTimeframe] = useState("monthly");

  // Mock data - 실제로는 API에서 가져와야 함
  const mockStats: StatData[] = [
    {
      category: "취업률",
      value: 88.5,
      target: 85.0,
      change: 3.2,
      status: 'up'
    },
    {
      category: "평균 GPA", 
      value: 3.6,
      target: 3.5,
      change: 0.1,
      status: 'up'
    },
    {
      category: "출석률",
      value: 92.3,
      target: 90.0,
      change: -1.2,
      status: 'down'
    },
    {
      category: "만족도",
      value: 4.3,
      target: 4.0,
      change: 0.2,
      status: 'up'
    }
  ];

  const mockTimeSeriesData: TimeSeriesData[] = [
    { date: "1월", counseling: 45, placement: 102, satisfaction: 4.1, applications: 180 },
    { date: "2월", counseling: 52, placement: 108, satisfaction: 4.2, applications: 195 },
    { date: "3월", counseling: 48, placement: 115, satisfaction: 4.3, applications: 210 },
    { date: "4월", counseling: 55, placement: 120, satisfaction: 4.4, applications: 225 },
    { date: "5월", counseling: 61, placement: 125, satisfaction: 4.3, applications: 240 },
    { date: "6월", counseling: 58, placement: 130, satisfaction: 4.5, applications: 255 }
  ];

  const mockDepartmentStats: DepartmentStats[] = [
    {
      department: "전자과",
      students: 150,
      gpa: 3.7,
      attendance: 94.2,
      employment: 91.4,
      satisfaction: 4.4,
      skills: 85.6
    },
    {
      department: "기계과", 
      students: 140,
      gpa: 3.5,
      attendance: 91.8,
      employment: 85.0,
      satisfaction: 4.2,
      skills: 82.3
    },
    {
      department: "건축과",
      students: 120,
      gpa: 3.6,
      attendance: 93.5,
      employment: 86.7,
      satisfaction: 4.3,
      skills: 88.1
    },
    {
      department: "컴퓨터과",
      students: 80,
      gpa: 3.8,
      attendance: 95.1,
      employment: 92.0,
      satisfaction: 4.6,
      skills: 91.2
    }
  ];

  const { data: stats = mockStats } = useQuery<StatData[]>({
    queryKey: ['/api/stats/overview'],
    enabled: !!user && user.userType === 'teacher'
  });

  const { data: timeSeriesData = mockTimeSeriesData } = useQuery<TimeSeriesData[]>({
    queryKey: ['/api/stats/timeseries', selectedTimeframe],
    enabled: !!user && user.userType === 'teacher'
  });

  const { data: departmentStats = mockDepartmentStats } = useQuery<DepartmentStats[]>({
    queryKey: ['/api/stats/departments'],
    enabled: !!user && user.userType === 'teacher'
  });

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  const getStatusIcon = (status: 'up' | 'down' | 'stable') => {
    switch (status) {
      case 'up':
        return '📈';
      case 'down':
        return '📉';
      default:
        return '➡️';
    }
  };

  const getStatusColor = (status: 'up' | 'down' | 'stable') => {
    switch (status) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  if (!user || user.userType !== 'teacher') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600">접근 권한이 없습니다</h1>
            <p className="text-gray-600 mt-2">교사만 접근 가능합니다.</p>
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
          <h1 className="text-3xl font-bold text-gray-900">통계 분석</h1>
          <p className="text-gray-600 mt-2">상세한 데이터 분석과 성과 지표</p>
        </div>

        {/* 필터 컨트롤 */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex gap-4">
                <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="지표 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employment">취업률</SelectItem>
                    <SelectItem value="gpa">학업 성취도</SelectItem>
                    <SelectItem value="attendance">출석률</SelectItem>
                    <SelectItem value="satisfaction">만족도</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="기간 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">주간</SelectItem>
                    <SelectItem value="monthly">월간</SelectItem>
                    <SelectItem value="quarterly">분기</SelectItem>
                    <SelectItem value="yearly">연간</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button 
                variant="outline"
                onClick={() => window.print()}
                data-testid="button-print-stats"
              >
                통계 출력하기
              </Button>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">전체 개요</TabsTrigger>
            <TabsTrigger value="performance">성과 지표</TabsTrigger>
            <TabsTrigger value="trends">추세 분석</TabsTrigger>
            <TabsTrigger value="comparison">비교 분석</TabsTrigger>
            <TabsTrigger value="realtime">실시간 현황</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {/* KPI 카드 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat) => (
                <Card key={stat.category}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                      {stat.category}
                      <span>{getStatusIcon(stat.status)}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}%</div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-sm text-gray-500">목표: {stat.target}%</span>
                      <span className={`text-sm font-medium ${getStatusColor(stat.status)}`}>
                        {stat.change > 0 ? '+' : ''}{stat.change}%
                      </span>
                    </div>
                    <Progress value={(stat.value / stat.target) * 100} className="mt-2" />
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* 차트 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>월별 성과 추이</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={timeSeriesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="placement" 
                        stackId="1" 
                        stroke="#8884d8" 
                        fill="#8884d8" 
                        name="취업자 수"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="counseling" 
                        stackId="1" 
                        stroke="#82ca9d" 
                        fill="#82ca9d" 
                        name="상담 세션"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>학과별 성과 분포</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={departmentStats}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="employment"
                        label={({department, employment}) => `${department}: ${employment}%`}
                      >
                        {departmentStats.map((entry, index) => (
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

          <TabsContent value="performance">
            <Card>
              <CardHeader>
                <CardTitle>학과별 종합 성과</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart data={departmentStats}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="department" />
                    <PolarRadiusAxis domain={[0, 100]} />
                    <Radar 
                      name="취업률" 
                      dataKey="employment" 
                      stroke="#8884d8" 
                      fill="#8884d8" 
                      fillOpacity={0.6} 
                    />
                    <Radar 
                      name="출석률" 
                      dataKey="attendance" 
                      stroke="#82ca9d" 
                      fill="#82ca9d" 
                      fillOpacity={0.6} 
                    />
                    <Radar 
                      name="기술점수" 
                      dataKey="skills" 
                      stroke="#ffc658" 
                      fill="#ffc658" 
                      fillOpacity={0.6} 
                    />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends">
            <Card>
              <CardHeader>
                <CardTitle>다중 지표 트렌드</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={timeSeriesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="placement" 
                      stroke="#8884d8" 
                      name="취업자 수" 
                    />
                    <Line 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="counseling" 
                      stroke="#82ca9d" 
                      name="상담 세션" 
                    />
                    <Line 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="satisfaction" 
                      stroke="#ffc658" 
                      name="만족도" 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="comparison">
            <Card>
              <CardHeader>
                <CardTitle>학과별 세부 비교</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={departmentStats} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="department" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="employment" fill="#8884d8" name="취업률 (%)" />
                    <Bar dataKey="attendance" fill="#82ca9d" name="출석률 (%)" />
                    <Bar dataKey="satisfaction" fill="#ffc658" name="만족도 (x20)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="realtime">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">현재 온라인 학생</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">127명</div>
                  <p className="text-sm text-gray-500 mt-1">전체의 25.9%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">진행 중인 상담</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">8건</div>
                  <p className="text-sm text-gray-500 mt-1">대기 중: 3건</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">오늘 지원 건수</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">24건</div>
                  <p className="text-sm text-gray-500 mt-1">어제 대비 +15%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">시스템 활동</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>프로필 업데이트</span>
                      <Badge variant="outline">5분 전</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>새 취업 정보</span>
                      <Badge variant="outline">12분 전</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>상담 완료</span>
                      <Badge variant="outline">18분 전</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">알림 현황</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>미답변 문의</span>
                      <Badge variant="destructive">3건</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>확인 필요</span>
                      <Badge variant="secondary">7건</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>완료된 작업</span>
                      <Badge variant="default">12건</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">빠른 실행</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      긴급 공지 발송
                    </Button>
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      데이터 새로고침
                    </Button>
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      보고서 생성
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}