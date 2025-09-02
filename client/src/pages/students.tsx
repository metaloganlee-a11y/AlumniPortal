import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface Student {
  id: string;
  name: string;
  email: string;
  grade: number;
  major: string;
  year: number;
  status: 'active' | 'graduated' | 'dropped';
  gpa: number;
  lastActive: string;
  counselingSessions: number;
  careerGoal: string;
  skills: string[];
  employmentStatus?: 'looking' | 'employed' | 'internship';
}

interface CounselingNote {
  id: string;
  studentId: string;
  date: string;
  topic: string;
  notes: string;
  followUp: string;
}

export default function StudentsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [counselingNote, setCounselingNote] = useState("");
  const [followUpNote, setFollowUpNote] = useState("");

  // Mock data - 실제로는 API에서 가져와야 함
  const mockStudents: Student[] = [
    {
      id: "1",
      name: "김학생",
      email: "student1@jtech.ac.kr",
      grade: 3,
      major: "전자과",
      year: 2024,
      status: "active",
      gpa: 3.8,
      lastActive: "2024-01-15",
      counselingSessions: 3,
      careerGoal: "대기업 전자회사 취업",
      skills: ["C++", "회로설계", "PCB"],
      employmentStatus: "looking"
    },
    {
      id: "2", 
      name: "이진로",
      email: "student2@jtech.ac.kr",
      grade: 3,
      major: "기계과",
      year: 2024,
      status: "active",
      gpa: 3.5,
      lastActive: "2024-01-14",
      counselingSessions: 2,
      careerGoal: "제조업체 기계설계",
      skills: ["CAD", "3D모델링", "기계가공"],
      employmentStatus: "internship"
    },
    {
      id: "3",
      name: "박취업",
      email: "student3@jtech.ac.kr", 
      grade: 3,
      major: "건축과",
      year: 2024,
      status: "graduated",
      gpa: 4.0,
      lastActive: "2023-12-20",
      counselingSessions: 5,
      careerGoal: "건설회사 설계팀",
      skills: ["AutoCAD", "건축설계", "BIM"],
      employmentStatus: "employed"
    }
  ];

  const { data: students = mockStudents } = useQuery<Student[]>({
    queryKey: ['/api/students'],
    enabled: !!user && user.userType === 'teacher'
  });

  const addCounselingNoteMutation = useMutation({
    mutationFn: async (noteData: { studentId: string; notes: string; followUp: string }) => {
      return apiRequest('/api/counseling/notes', 'POST', noteData);
    },
    onSuccess: () => {
      toast({
        title: "상담 기록 추가됨",
        description: "학생 상담 기록이 성공적으로 저장되었습니다."
      });
      setCounselingNote("");
      setFollowUpNote("");
      setSelectedStudent(null);
      queryClient.invalidateQueries({ queryKey: ['/api/students'] });
    },
    onError: () => {
      toast({
        title: "오류 발생",
        description: "상담 기록 저장에 실패했습니다.",
        variant: "destructive"
      });
    }
  });

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.major.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === "all" || student.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      active: "default",
      graduated: "secondary", 
      dropped: "destructive"
    } as const;
    const labels = {
      active: "재학중",
      graduated: "졸업",
      dropped: "자퇴"
    };
    return <Badge variant={variants[status as keyof typeof variants]}>{labels[status as keyof typeof labels]}</Badge>;
  };

  const getEmploymentBadge = (status?: string) => {
    if (!status) return null;
    const variants = {
      looking: "outline",
      employed: "default",
      internship: "secondary"
    } as const;
    const labels = {
      looking: "구직중",
      employed: "취업완료", 
      internship: "인턴십"
    };
    return <Badge variant={variants[status as keyof typeof variants]}>{labels[status as keyof typeof labels]}</Badge>;
  };

  const handleAddCounselingNote = () => {
    if (!selectedStudent || !counselingNote.trim()) return;
    
    addCounselingNoteMutation.mutate({
      studentId: selectedStudent.id,
      notes: counselingNote,
      followUp: followUpNote
    });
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
          <h1 className="text-3xl font-bold text-gray-900">학생 관리</h1>
          <p className="text-gray-600 mt-2">담당 학생들의 학습 현황과 진로 상담을 관리하세요</p>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">전체 학생</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{students.length}명</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">재학생</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {students.filter(s => s.status === 'active').length}명
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">졸업생</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {students.filter(s => s.status === 'graduated').length}명
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">취업률</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {Math.round((students.filter(s => s.employmentStatus === 'employed').length / students.filter(s => s.status === 'graduated').length) * 100) || 0}%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 검색 및 필터 */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="학생 이름, 이메일, 전공으로 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search-students"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={filterStatus === "all" ? "default" : "outline"}
                  onClick={() => setFilterStatus("all")}
                  data-testid="button-filter-all"
                >
                  전체
                </Button>
                <Button
                  variant={filterStatus === "active" ? "default" : "outline"} 
                  onClick={() => setFilterStatus("active")}
                  data-testid="button-filter-active"
                >
                  재학중
                </Button>
                <Button
                  variant={filterStatus === "graduated" ? "default" : "outline"}
                  onClick={() => setFilterStatus("graduated")}
                  data-testid="button-filter-graduated"
                >
                  졸업
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 학생 목록 */}
        <Card>
          <CardHeader>
            <CardTitle>학생 목록</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>이름</TableHead>
                  <TableHead>학과</TableHead>
                  <TableHead>학년</TableHead>
                  <TableHead>상태</TableHead>
                  <TableHead>취업상태</TableHead>
                  <TableHead>GPA</TableHead>
                  <TableHead>상담횟수</TableHead>
                  <TableHead>관리</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.major}</TableCell>
                    <TableCell>{student.grade}학년</TableCell>
                    <TableCell>{getStatusBadge(student.status)}</TableCell>
                    <TableCell>{getEmploymentBadge(student.employmentStatus)}</TableCell>
                    <TableCell>{student.gpa.toFixed(1)}</TableCell>
                    <TableCell>{student.counselingSessions}회</TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedStudent(student)}
                            data-testid={`button-counsel-${student.id}`}
                          >
                            상담기록
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>{student.name} 상담 기록 추가</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <p className="text-sm text-gray-600 mb-2">진로목표: {student.careerGoal}</p>
                              <p className="text-sm text-gray-600">보유기술: {student.skills.join(", ")}</p>
                            </div>
                            <div>
                              <label className="text-sm font-medium">상담 내용</label>
                              <Textarea
                                placeholder="오늘 상담한 내용을 입력하세요..."
                                value={counselingNote}
                                onChange={(e) => setCounselingNote(e.target.value)}
                                data-testid="textarea-counseling-note"
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium">후속 조치</label>
                              <Textarea
                                placeholder="다음 상담이나 후속 조치사항을 입력하세요..."
                                value={followUpNote}
                                onChange={(e) => setFollowUpNote(e.target.value)}
                                data-testid="textarea-followup-note"
                              />
                            </div>
                            <Button 
                              onClick={handleAddCounselingNote}
                              disabled={addCounselingNoteMutation.isPending || !counselingNote.trim()}
                              className="w-full"
                              data-testid="button-save-counseling"
                            >
                              {addCounselingNoteMutation.isPending ? "저장 중..." : "저장"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {filteredStudents.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                검색 조건에 맞는 학생이 없습니다.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}