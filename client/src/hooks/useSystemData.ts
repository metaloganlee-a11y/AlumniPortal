import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

// 공통 데이터 훅들 - 중복 제거 및 효율적인 데이터 관리

// 성공 스토리 관리
export function useSuccessStories(params?: { limit?: number; featured?: boolean }) {
  return useQuery({
    queryKey: ["/api/success-stories", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params?.limit) searchParams.set("limit", params.limit.toString());
      if (params?.featured !== undefined) searchParams.set("featured", params.featured.toString());
      
      const url = `/api/success-stories${searchParams.toString() ? `?${searchParams}` : ""}`;
      return apiRequest(url);
    }
  });
}

export function useSuccessStory(id: string) {
  return useQuery({
    queryKey: ["/api/success-stories", id],
    queryFn: () => apiRequest(`/api/success-stories/${id}`),
    enabled: !!id
  });
}

// 채용공고 관리
export function useJobPostings(params?: { limit?: number; search?: string; category?: string }) {
  return useQuery({
    queryKey: ["/api/jobs", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params?.limit) searchParams.set("limit", params.limit.toString());
      if (params?.search) searchParams.set("search", params.search);
      if (params?.category) searchParams.set("category", params.category);
      
      const url = `/api/jobs${searchParams.toString() ? `?${searchParams}` : ""}`;
      return apiRequest(url);
    }
  });
}

export function useJobPosting(id: string) {
  return useQuery({
    queryKey: ["/api/jobs", id],
    queryFn: () => apiRequest(`/api/jobs/${id}`),
    enabled: !!id
  });
}

// 지원 현황 관리
export function useApplications() {
  return useQuery({
    queryKey: ["/api/applications"],
    queryFn: () => apiRequest("/api/applications")
  });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (applicationData: any) => apiRequest("/api/applications", {
      method: "POST",
      body: JSON.stringify(applicationData)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
    }
  });
}

// 사용자 정보 관리
export function useCurrentUser() {
  return useQuery({
    queryKey: ["/api/users/me"],
    queryFn: () => apiRequest("/api/users/me")
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: ["/api/users", id],
    queryFn: () => apiRequest(`/api/users/${id}`),
    enabled: !!id
  });
}

// 시스템 통계
export function useSystemStats() {
  return useQuery({
    queryKey: ["/api/stats"],
    queryFn: () => apiRequest("/api/stats"),
    staleTime: 5 * 60 * 1000, // 5분간 캐시
    refetchInterval: 10 * 60 * 1000 // 10분마다 자동 갱신
  });
}

// 진로상담 관리
export function useCounselingRequests() {
  return useQuery({
    queryKey: ["/api/counseling"],
    queryFn: () => apiRequest("/api/counseling")
  });
}

export function useCreateCounselingRequest() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (requestData: any) => apiRequest("/api/counseling", {
      method: "POST",
      body: JSON.stringify(requestData)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/counseling"] });
    }
  });
}

// 교육 프로그램 관리
export function useEducationPrograms(params?: { limit?: number }) {
  return useQuery({
    queryKey: ["/api/education-programs", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params?.limit) searchParams.set("limit", params.limit.toString());
      
      const url = `/api/education-programs${searchParams.toString() ? `?${searchParams}` : ""}`;
      return apiRequest(url);
    }
  });
}

// 북마크 관리
export function useBookmarks() {
  return useQuery({
    queryKey: ["/api/bookmarks"],
    queryFn: () => apiRequest("/api/bookmarks")
  });
}

export function useToggleBookmark() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (bookmarkData: {
      contentType: string;
      contentId: string;
      contentTitle: string;
      contentUrl?: string;
    }) => apiRequest("/api/bookmarks/toggle", {
      method: "POST",
      body: JSON.stringify(bookmarkData)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
    }
  });
}

// 알림 관리
export function useNotifications() {
  return useQuery({
    queryKey: ["/api/notifications"],
    queryFn: () => apiRequest("/api/notifications")
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (notificationId: string) => apiRequest(`/api/notifications/${notificationId}/read`, {
      method: "PUT"
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    }
  });
}

// 메시지 관리
export function useConversations() {
  return useQuery({
    queryKey: ["/api/messages/conversations"],
    queryFn: () => apiRequest("/api/messages/conversations")
  });
}

export function useMessages(otherUserId: string) {
  return useQuery({
    queryKey: ["/api/messages", otherUserId],
    queryFn: () => apiRequest(`/api/messages/${otherUserId}`),
    enabled: !!otherUserId
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (messageData: {
      receiverId: string;
      content: string;
      type?: string;
    }) => apiRequest("/api/messages", {
      method: "POST",
      body: JSON.stringify(messageData)
    }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", variables.receiverId] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/conversations"] });
    }
  });
}

// 개발 전용 로그인
export function useDevLogin() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (userType: string) => apiRequest("/api/auth/dev-login", {
      method: "POST",
      body: JSON.stringify({ userType })
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
    }
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => apiRequest("/api/auth/logout", {
      method: "POST"
    }),
    onSuccess: () => {
      queryClient.clear(); // 모든 캐시 삭제
    }
  });
}