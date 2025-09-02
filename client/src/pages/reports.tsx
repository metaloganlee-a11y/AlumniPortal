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
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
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
  Line
} from "recharts";

interface ReportData {
  period: string;
  totalStudents: number;
  graduates: number;
  employed: number;
  employmentRate: number;
  counselingSessions: number;
  avgGPA: number;
}

interface DepartmentReport {
  department: string;
  students: number;
  graduates: number;
  employed: number;
  employmentRate: number;
}

interface MonthlyTrend {
  month: string;
  counseling: number;
  placement: number;
  enrollment: number;
}

export default function ReportsPage() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState("monthly");
  const [selectedDepartment, setSelectedDepartment] = useState("all");

  // Mock data - 실제로는 API에서 가져와야 함
  const mockReportData: ReportData[] = [
    {
      period: "2024년 1월",
      totalStudents: 480,
      graduates: 120,
      employed: 102,
      employmentRate: 85.0,
      counselingSessions: 45,
      avgGPA: 3.4
    },
    {
      period: "2024년 2월", 
      totalStudents: 485,
      graduates: 125,
      employed: 108,
      employmentRate: 86.4,
      counselingSessions: 52,
      avgGPA: 3.5
    },
    {
      period: "2024년 3월",
      totalStudents: 490,
      graduates: 130,
      employed: 115,
      employmentRate: 88.5,
      counselingSessions: 48,
      avgGPA: 3.6
    }
  ];

  const mockDepartmentData: DepartmentReport[] = [
    {
      department: "전자과",
      students: 150,
      graduates: 35,
      employed: 32,
      employmentRate: 91.4
    },
    {
      department: "기계과",
      students: 140,
      graduates: 40,
      employed: 34,
      employmentRate: 85.0
    },
    {
      department: "건축과",
      students: 120,
      graduates: 30,
      employed: 26,
      employmentRate: 86.7
    },
    {
      department: "컴퓨터과",
      students: 80,
      graduates: 25,
      employed: 23,
      employmentRate: 92.0
    }
  ];

  const mockTrendData: MonthlyTrend[] = [
    { month: "1월", counseling: 45, placement: 102, enrollment: 480 },
    { month: "2월", counseling: 52, placement: 108, enrollment: 485 },
    { month: "3월", counseling: 48, placement: 115, enrollment: 490 },
    { month: "4월", counseling: 55, placement: 120, enrollment: 495 },
    { month: "5월", counseling: 61, placement: 125, enrollment: 500 },
    { month: "6월", counseling: 58, placement: 130, enrollment: 505 }
  ];

  const { data: reportData = mockReportData } = useQuery<ReportData[]>({
    queryKey: ['/api/reports/overview', selectedPeriod],
    enabled: !!user && user.userType === 'teacher'
  });

  const { data: departmentData = mockDepartmentData } = useQuery<DepartmentReport[]>({
    queryKey: ['/api/reports/departments'],
    enabled: !!user && user.userType === 'teacher'
  });

  const { data: trendData = mockTrendData } = useQuery<MonthlyTrend[]>({
    queryKey: ['/api/reports/trends'],
    enabled: !!user && user.userType === 'teacher'
  });

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  const exportToCSV = (data: any[], filename: string) => {
    const csvContent = [
      Object.keys(data[0]).join(','),
      ...data.map(row => Object.values(row).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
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
          <h1 className="text-3xl font-bold text-gray-900">보고서</h1>
          <p className="text-gray-600 mt-2">학생 현황 및 성과 분석 보고서</p>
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
                    <SelectItem value="weekly">주간</SelectItem>
                    <SelectItem value="monthly">월간</SelectItem>
                    <SelectItem value="quarterly">분기</SelectItem>
                    <SelectItem value="yearly">연간</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="학과 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 학과</SelectItem>
                    <SelectItem value="electronic">전자과</SelectItem>
                    <SelectItem value="mechanical">기계과</SelectItem>
                    <SelectItem value="architecture">건축과</SelectItem>
                    <SelectItem value="computer">컴퓨터과</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => exportToCSV(reportData, '월간보고서')}
                  data-testid="button-export-overview"
                >
                  월간 보고서 내보내기
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => exportToCSV(departmentData, '학과별보고서')}
                  data-testid="button-export-departments"
                >
                  학과별 보고서 내보내기
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">전체 현황</TabsTrigger>
            <TabsTrigger value="departments">학과별 분석</TabsTrigger>
            <TabsTrigger value="trends">추세 분석</TabsTrigger>
            <TabsTrigger value="detailed">상세 보고서</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">전체 학생</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">490명</div>
                  <p className="text-xs text-gray-500 mt-1">전월 대비 +1.0%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">졸업생</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">130명</div>
                  <p className="text-xs text-gray-500 mt-1">전월 대비 +4.0%</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">취업률</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">88.5%</div>
                  <p className="text-xs text-gray-500 mt-1">전월 대비 +2.1%</p>
                  <Progress value={88.5} className="mt-2" />
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">평균 GPA</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">3.6</div>
                  <p className="text-xs text-gray-500 mt-1">전월 대비 +0.1</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>월별 취업률 추이</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={reportData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="employmentRate" fill="#8884d8" name="취업률 (%)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>학생 현황 분포</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={departmentData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({department, students}) => `${department}: ${students}명`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="students"
                      >
                        {departmentData.map((entry, index) => (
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

          <TabsContent value="departments">
            <Card>
              <CardHeader>
                <CardTitle>학과별 성과 비교</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>학과</TableHead>
                      <TableHead>재학생</TableHead>
                      <TableHead>졸업생</TableHead>
                      <TableHead>취업자</TableHead>
                      <TableHead>취업률</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {departmentData.map((dept) => (
                      <TableRow key={dept.department}>
                        <TableCell className="font-medium">{dept.department}</TableCell>
                        <TableCell>{dept.students}명</TableCell>
                        <TableCell>{dept.graduates}명</TableCell>
                        <TableCell>{dept.employed}명</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{dept.employmentRate}%</span>
                            <Progress value={dept.employmentRate} className="w-20" />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends">
            <Card>
              <CardHeader>
                <CardTitle>월별 활동 추이</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="counseling" stroke="#8884d8" name="상담 세션" />
                    <Line type="monotone" dataKey="placement" stroke="#82ca9d" name="취업자 수" />
                    <Line type="monotone" dataKey="enrollment" stroke="#ffc658" name="총 재학생" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detailed">
            <Card>
              <CardHeader>
                <CardTitle>상세 월간 보고서</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>기간</TableHead>
                      <TableHead>전체 학생</TableHead>
                      <TableHead>졸업생</TableHead>
                      <TableHead>취업자</TableHead>
                      <TableHead>취업률</TableHead>
                      <TableHead>상담 세션</TableHead>
                      <TableHead>평균 GPA</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reportData.map((report) => (
                      <TableRow key={report.period}>
                        <TableCell className="font-medium">{report.period}</TableCell>
                        <TableCell>{report.totalStudents}명</TableCell>
                        <TableCell>{report.graduates}명</TableCell>
                        <TableCell>{report.employed}명</TableCell>
                        <TableCell>
                          <Badge variant={report.employmentRate >= 85 ? "default" : "secondary"}>
                            {report.employmentRate}%
                          </Badge>
                        </TableCell>
                        <TableCell>{report.counselingSessions}회</TableCell>
                        <TableCell>{report.avgGPA}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}