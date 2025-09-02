import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Heart, Eye, MessageCircle, Share, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import Navigation from "@/components/navigation";
import { apiRequest } from "@/lib/queryClient";
import type { SuccessStory, SuccessStoryComment } from "@shared/schema";

interface StorySection {
  title: string;
  content: string;
  icon: string;
}

export default function SuccessStoryDetail() {
  const [, params] = useRoute("/success-stories/:id");
  const [newComment, setNewComment] = useState("");
  const queryClient = useQueryClient();

  const { data: story, isLoading } = useQuery<SuccessStory>({
    queryKey: [`/api/success-stories/${params?.id}`],
    enabled: !!params?.id,
  });

  const { data: comments } = useQuery<SuccessStoryComment[]>({
    queryKey: [`/api/success-stories/${params?.id}/comments`],
    enabled: !!params?.id,
  });

  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest(`/api/success-stories/${params?.id}/comments`, "POST", {
        content, 
        authorId: "anonymous" // TODO: 실제 사용자 ID로 변경
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`/api/success-stories/${params?.id}/comments`],
      });
      setNewComment("");
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navigation />
        <div className="container mx-auto px-4 py-8 text-center">
          <h2 className="text-2xl font-bold mb-4">스토리를 찾을 수 없습니다</h2>
          <Link href="/success-stories">
            <Button>목록으로 돌아가기</Button>
          </Link>
        </div>
      </div>
    );
  }

  const sections: StorySection[] = [
    { title: "자기소개", content: story.introduction || "", icon: "👋" },
    { title: "학교생활", content: story.schoolLife || "", icon: "🏫" },
    { title: "공부한 것들", content: story.studyExperience || "", icon: "📚" },
    { title: "취업 도전기", content: story.careerChallenge || "", icon: "💼" },
    { title: "현재 하는 일", content: story.currentWork || "", icon: "⚡" },
    { title: "미래 비전", content: story.futureVision || "", icon: "🚀" },
  ];

  const tags = story.tags as string[] || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="mb-6">
          <Link href="/success-stories">
            <Button variant="ghost" className="mb-4" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              목록으로 돌아가기
            </Button>
          </Link>
        </div>

        {/* 프로필 헤더 */}
        <Card className="mb-8 overflow-hidden">
          <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative p-8">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <Avatar className="w-24 h-24 border-4 border-white shadow-lg">
                  <AvatarImage src={story.profileImage || ""} alt={story.name || ""} />
                  <AvatarFallback className="text-2xl bg-white text-blue-600">
                    {story.name?.charAt(0) || "?"}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-story-title">
                    {story.title}
                  </h1>
                  <div className="text-lg mb-2">
                    <span className="font-semibold">{story.name}</span> • {story.graduationYear}년 졸업 • {story.major}
                  </div>
                  <div className="text-blue-100">
                    {story.currentCompany} • {story.currentPosition}
                  </div>
                </div>

                {/* 통계 */}
                <div className="flex gap-4 text-center">
                  <div>
                    <div className="flex items-center gap-1 text-white/90">
                      <Eye className="w-4 h-4" />
                      <span data-testid="text-view-count">{story.viewCount}</span>
                    </div>
                    <div className="text-xs text-white/70">조회수</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-white/90">
                      <Heart className="w-4 h-4" />
                      <span data-testid="text-like-count">{story.likeCount}</span>
                    </div>
                    <div className="text-xs text-white/70">좋아요</div>
                  </div>
                </div>
              </div>

              {/* 요약 */}
              {story.summary && (
                <div className="mt-4 p-4 bg-white/10 rounded-lg backdrop-blur-sm">
                  <p className="text-white/90 leading-relaxed" data-testid="text-summary">
                    {story.summary}
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 메인 콘텐츠 */}
          <div className="lg:col-span-2 space-y-6">
            {sections.map((section, index) => (
              section.content && (
                <Card key={index} className="overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl">{section.icon}</span>
                      <h2 className="text-xl font-semibold text-gray-800">
                        {section.title}
                      </h2>
                    </div>
                    <div className="prose prose-gray max-w-none">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {section.content}
                      </p>
                    </div>
                  </div>
                </Card>
              )
            ))}

            {/* 댓글 섹션 */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  댓글 ({comments?.length || 0}개)
                </h3>

                {/* 댓글 작성 */}
                <div className="mb-6">
                  <Textarea
                    placeholder="이 성공 스토리에 대한 소감을 남겨주세요..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="mb-2"
                    data-testid="textarea-comment"
                  />
                  <Button
                    onClick={() => addCommentMutation.mutate(newComment)}
                    disabled={!newComment.trim() || addCommentMutation.isPending}
                    data-testid="button-submit-comment"
                  >
                    {addCommentMutation.isPending ? "등록 중..." : "댓글 등록"}
                  </Button>
                </div>

                <Separator className="mb-4" />

                {/* 댓글 목록 */}
                <div className="space-y-4">
                  {comments?.map((comment) => (
                    <div key={comment.id} className="flex gap-3" data-testid={`comment-${comment.id}`}>
                      <Avatar className="w-8 h-8">
                        <AvatarFallback>익</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-sm text-gray-700">{comment.content}</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  {(!comments || comments.length === 0) && (
                    <p className="text-gray-500 text-center py-4">
                      아직 댓글이 없습니다. 첫 번째 댓글을 남겨보세요!
                    </p>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* 사이드바 */}
          <div className="space-y-6">
            {/* 태그 */}
            {tags.length > 0 && (
              <Card>
                <div className="p-6">
                  <h3 className="text-lg font-semibold mb-3">태그</h3>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" data-testid={`tag-${index}`}>
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            {/* 공유하기 */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-3">공유하기</h3>
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: story.title,
                        text: story.summary || undefined,
                        url: window.location.href,
                      });
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      alert("링크가 클립보드에 복사되었습니다!");
                    }
                  }}
                  data-testid="button-share"
                >
                  <Share className="w-4 h-4 mr-2" />
                  스토리 공유하기
                </Button>
              </div>
            </Card>

            {/* 관련 정보 */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-3">졸업생 정보</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">졸업년도:</span>
                    <span>{story.graduationYear}년</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">전공:</span>
                    <span>{story.major}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">현재 회사:</span>
                    <span>{story.currentCompany}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">현재 직책:</span>
                    <span>{story.currentPosition}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}