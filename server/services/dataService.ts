import { storage } from "../storage";

export class DataService {
  // 시스템 통계 캐시
  private static statsCache: any = null;
  private static statsCacheTime = 0;
  private static CACHE_DURATION = 5 * 60 * 1000; // 5분

  static async getSystemStats(useCache = true) {
    const now = Date.now();
    if (useCache && this.statsCache && (now - this.statsCacheTime) < this.CACHE_DURATION) {
      return this.statsCache;
    }

    const stats = await storage.getSystemStats();
    this.statsCache = stats;
    this.statsCacheTime = now;
    return stats;
  }

  static clearStatsCache() {
    this.statsCache = null;
    this.statsCacheTime = 0;
  }

  // 사용자 통합 관리
  static async createUserWithProfile(userData: any, profileData?: any) {
    const user = await storage.createUser(userData);
    
    if (profileData) {
      await storage.createUserProfile({
        ...profileData,
        userId: user.id
      });
    }
    
    this.clearStatsCache();
    return user;
  }

  // 페이지네이션 헬퍼
  static getPaginationParams(req: any) {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const offset = (page - 1) * limit;
    return { page, limit, offset };
  }

  // 필터 파라미터 헬퍼
  static getFilterParams(req: any) {
    const { search, category, status, type, sort = 'desc' } = req.query;
    return { search, category, status, type, sort };
  }

  // 채용공고 통합 서비스
  static async getJobPostingsWithCompany(params: any = {}) {
    const { limit = 20, offset = 0 } = params;
    const jobs = await storage.getJobPostings(limit, offset);
    
    // 회사 정보도 함께 가져오기
    const jobsWithCompany = await Promise.all(
      jobs.map(async (job) => {
        if (job.companyId) {
          const company = await storage.getCompany(job.companyId);
          return { ...job, company };
        }
        return job;
      })
    );
    
    return jobsWithCompany;
  }

  // 성공 스토리 통합 서비스
  static async getSuccessStoriesWithAuthor(params: any = {}) {
    const { limit = 20, offset = 0, isFeatured } = params;
    const stories = await storage.getSuccessStories(limit, offset, isFeatured);
    
    // 작성자 정보도 함께 가져오기
    const storiesWithAuthor = await Promise.all(
      stories.map(async (story) => {
        const user = await storage.getUser(story.authorId);
        const profile = user ? await storage.getUserProfile(user.id) : null;
        return { 
          ...story, 
          author: user,
          authorProfile: profile
        };
      })
    );
    
    return storiesWithAuthor;
  }

  // 북마크 토글 서비스
  static async toggleBookmark(userId: string, contentType: string, contentId: string, contentTitle: string, contentUrl?: string) {
    const isBookmarked = await storage.isBookmarked(userId, contentType, contentId);
    
    if (isBookmarked) {
      // 기존 북마크를 찾아서 삭제
      const bookmarks = await storage.getUserBookmarks(userId);
      const bookmark = bookmarks.find(b => b.contentType === contentType && b.contentId === contentId);
      if (bookmark) {
        await storage.deleteBookmark(bookmark.id);
        return { action: 'removed', bookmark };
      }
    } else {
      const newBookmark = await storage.createBookmark({
        userId,
        contentType,
        contentId,
        contentTitle,
        contentUrl
      });
      return { action: 'added', bookmark: newBookmark };
    }
  }

  // 알림 생성 헬퍼
  static async createNotification(userId: string, title: string, message: string, type: string, contentType?: string, contentId?: string) {
    return await storage.createNotification({
      userId,
      title,
      message,
      type,
      contentType,
      contentId
    });
  }

  // 대화형 메시지 서비스
  static async getConversationList(userId: string) {
    const sentMessages = await storage.getMessages(userId, undefined, 50);
    const receivedMessages = await storage.getMessages(undefined, userId, 50);
    
    // 대화 목록 생성
    const conversations = new Map();
    
    [...sentMessages, ...receivedMessages].forEach(message => {
      const otherUserId = message.senderId === userId ? message.receiverId : message.senderId;
      if (!conversations.has(otherUserId) || 
          (message.createdAt && conversations.get(otherUserId)?.createdAt && 
           conversations.get(otherUserId).createdAt! < message.createdAt)) {
        conversations.set(otherUserId, message);
      }
    });
    
    const conversationList = Array.from(conversations.values());
    
    // 상대방 정보 추가
    const conversationsWithUser = await Promise.all(
      conversationList.map(async (message) => {
        const otherUserId = message.senderId === userId ? message.receiverId : message.senderId;
        const otherUser = await storage.getUser(otherUserId);
        return {
          ...message,
          otherUser
        };
      })
    );
    
    return conversationsWithUser.sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    });
  }
}