import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Building, MapPin, Clock, Eye, FileText, MessageSquare } from "lucide-react";
import { Link } from "wouter";
import Navigation from "@/components/navigation";
import type { JobApplication } from "@shared/schema";

interface ApplicationWithJob extends JobApplication {
  jobTitle?: string;
  companyName?: string;
  location?: string;
}

function getStatusColor(status: string) {
  switch (status) {
    case "applied":
      return "bg-blue-500";
    case "reviewing":
      return "bg-yellow-500";
    case "shortlisted":
      return "bg-purple-500";
    case "interview_scheduled":
      return "bg-orange-500";
    case "interview_completed":
      return "bg-indigo-500";
    case "offer_extended":
      return "bg-green-500";
    case "accepted":
      return "bg-emerald-500";
    case "rejected":
      return "bg-red-500";
    case "withdrawn":
      return "bg-gray-500";
    default:
      return "bg-gray-500";
  }
}

function getStatusText(status: string) {
  switch (status) {
    case "applied":
      return "지원 완료";
    case "reviewing":
      return "검토 중";
    case "shortlisted":
      return "서류 통과";
    case "interview_scheduled":
      return "면접 예정";
    case "interview_completed":
      return "면접 완료";
    case "offer_extended":
      return "최종 합격";
    case "accepted":
      return "입사 확정";
    case "rejected":
      return "불합격";
    case "withdrawn":
      return "지원 취소";
    default:
      return status;
  }
}

function ApplicationCard({ application }: { application: ApplicationWithJob }) {
  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={`application-card-${application.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{application.jobTitle || "채용 공고"}</CardTitle>
            <CardDescription className="mt-1">
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <Building className="w-4 h-4" />
                  {application.companyName || "회사명"}
                </span>
                {application.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {application.location}
                  </span>
                )}
              </div>
            </CardDescription>
          </div>
          <Badge 
            className={`${getStatusColor(application.status)} text-white`}
            data-testid={`status-badge-${application.status}`}
          >
            {getStatusText(application.status)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              지원일: {new Date(application.appliedAt).toLocaleDateString("ko-KR")}
            </span>
            {application.lastStatusChangeAt && (
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                최근 업데이트: {new Date(application.lastStatusChangeAt).toLocaleDateString("ko-KR")}
              </span>
            )}
          </div>
          
          {application.interviewDate && (
            <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center gap-2 text-orange-800">
                <Calendar className="w-4 h-4" />
                <span className="font-medium">면접 일정</span>
              </div>
              <div className="text-sm text-orange-700 mt-1">
                {new Date(application.interviewDate).toLocaleString("ko-KR")}
              </div>
              {application.interviewLocation && (
                <div className="text-sm text-orange-600 mt-1">
                  장소: {application.interviewLocation}
                </div>
              )}
            </div>
          )}

          {application.offerDetails && (
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center gap-2 text-green-800">
                <FileText className="w-4 h-4" />
                <span className="font-medium">합격 안내</span>
              </div>
              <div className="text-sm text-green-700 mt-1">
                합격을 축하드립니다! 상세 내용을 확인해주세요.
              </div>
            </div>
          )}

          {application.rejectionReason && (
            <div className="p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="text-sm text-red-700">
                <strong>불합격 사유:</strong> {application.rejectionReason}
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              asChild
              data-testid={`button-view-application-${application.id}`}
            >
              <Link href={`/applications/${application.id}`}>
                <Eye className="w-4 h-4 mr-1" />
                상세보기
              </Link>
            </Button>
            
            {application.employerNotes && (
              <Button
                variant="outline"
                size="sm"
                data-testid={`button-view-notes-${application.id}`}
              >
                <MessageSquare className="w-4 h-4 mr-1" />
                기업 피드백
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MyApplicationsPage() {
  const [activeTab, setActiveTab] = useState("all");

  const { data: applications, isLoading } = useQuery({
    queryKey: ["/api/applications/my"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-6">
          <div className="text-center">로딩 중...</div>
        </div>
      </div>
    );
  }

  const mockApplications: ApplicationWithJob[] = applications || [
    {
      id: "1",
      userId: "user1",
      jobPostingId: "job1",
      jobTitle: "프론트엔드 개발자",
      companyName: "테크스타트업",
      location: "서울시 강남구",
      status: "interview_scheduled",
      appliedAt: new Date("2024-01-15T09:00:00Z"),
      lastStatusChangeAt: new Date("2024-01-20T14:30:00Z"),
      interviewDate: new Date("2024-01-25T14:00:00Z"),
      interviewLocation: "회사 본사 3층 회의실",
      coverLetter: "안녕하세요. 프론트엔드 개발자 지원자입니다...",
      notes: "React, TypeScript 경험이 풍부합니다.",
      resumeId: "resume1",
      updatedAt: new Date(),
      statusHistory: [],
      attachments: [],
      rating: null,
      feedback: null,
      employerNotes: null,
      interviewNotes: null,
      offerDetails: null,
      rejectionReason: null,
    },
    {
      id: "2",
      userId: "user1",
      jobPostingId: "job2",
      jobTitle: "백엔드 개발자",
      companyName: "대기업",
      location: "서울시 서초구",
      status: "offer_extended",
      appliedAt: new Date("2024-01-10T10:00:00Z"),
      lastStatusChangeAt: new Date("2024-01-22T11:00:00Z"),
      coverLetter: "백엔드 개발 경험을 바탕으로...",
      notes: "Node.js, PostgreSQL 경험 보유",
      resumeId: "resume1",
      updatedAt: new Date(),
      statusHistory: [],
      attachments: [],
      rating: null,
      feedback: null,
      employerNotes: "매우 우수한 지원자입니다. 최종 합격!",
      interviewNotes: null,
      offerDetails: { salary: 45000000, position: "주니어 백엔드 개발자" },
      rejectionReason: null,
      interviewDate: null,
      interviewLocation: null,
    },
    {
      id: "3",
      userId: "user1",
      jobPostingId: "job3",
      jobTitle: "풀스택 개발자",
      companyName: "스타트업",
      location: "부산시 해운대구",
      status: "rejected",
      appliedAt: new Date("2024-01-08T15:00:00Z"),
      lastStatusChangeAt: new Date("2024-01-18T16:00:00Z"),
      coverLetter: "풀스택 개발자로 지원합니다...",
      notes: "다양한 기술 스택 경험",
      resumeId: "resume1",
      updatedAt: new Date(),
      statusHistory: [],
      attachments: [],
      rating: null,
      feedback: null,
      employerNotes: null,
      interviewNotes: null,
      offerDetails: null,
      rejectionReason: "경력 요구사항에 부족함",
      interviewDate: null,
      interviewLocation: null,
    },
  ];

  // Filter applications based on active tab
  const filteredApplications = mockApplications.filter(app => {
    switch (activeTab) {
      case "pending":
        return ["applied", "reviewing", "shortlisted", "interview_scheduled", "interview_completed"].includes(app.status);
      case "completed":
        return ["accepted", "rejected", "withdrawn"].includes(app.status);
      case "interviews":
        return ["interview_scheduled", "interview_completed"].includes(app.status);
      default:
        return true;
    }
  });

  const statusCounts = {
    all: mockApplications.length,
    pending: mockApplications.filter(app => 
      ["applied", "reviewing", "shortlisted", "interview_scheduled", "interview_completed"].includes(app.status)
    ).length,
    completed: mockApplications.filter(app => 
      ["accepted", "rejected", "withdrawn"].includes(app.status)
    ).length,
    interviews: mockApplications.filter(app => 
      ["interview_scheduled", "interview_completed"].includes(app.status)
    ).length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">내 지원 현황</h1>
          <p className="text-muted-foreground">
            지원한 채용 공고의 현황을 확인하고 관리할 수 있습니다.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" data-testid="tab-all">
              전체 ({statusCounts.all})
            </TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending">
              진행 중 ({statusCounts.pending})
            </TabsTrigger>
            <TabsTrigger value="interviews" data-testid="tab-interviews">
              면접 ({statusCounts.interviews})
            </TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">
              완료 ({statusCounts.completed})
            </TabsTrigger>
          </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredApplications.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">지원 내역이 없습니다</h3>
                <p className="text-muted-foreground text-center mb-4">
                  관심 있는 채용 공고에 지원해보세요.
                </p>
                <Button asChild data-testid="button-browse-jobs">
                  <Link href="/jobs">채용 정보 보기</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredApplications.map((application) => (
                <ApplicationCard key={application.id} application={application} />
              ))}
            </div>
          )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}