import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { DataService } from "./services/dataService";
import { 
  insertUserSchema, 
  insertUserProfileSchema, 
  insertPostSchema, 
  insertCounselingRequestSchema, 
  insertJobApplicationSchema,
  insertResumeSchema,
  insertResumeReviewRequestSchema,
  insertResumeReviewCommentSchema,
  insertResumeAiReviewSchema
} from "@shared/schema";
import { z } from "zod";
import { jobService } from "./services/jobService";

// Unified API response helper
const apiResponse = {
  success: (data: any, message?: string) => ({ success: true, data, message }),
  error: (message: string, details?: any) => ({ success: false, error: message, details }),
  paginated: (data: any[], total: number, page: number, limit: number) => ({
    success: true,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  })
};

// Validation middleware
const validateBody = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: any) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json(apiResponse.error("Validation failed", error.errors));
      }
      next(error);
    }
  };
};

// Async error handler
const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Extend Express Request and Session types
declare module "express-serve-static-core" {
  interface Request {
    user?: any;
  }
}

declare module "express-session" {
  interface SessionData {
    user?: any;
  }
}

// Session configuration
const sessionConfig = {
  secret: process.env.SESSION_SECRET || "your-secret-key-change-this",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
};

// Auth middleware
const requireAuth = (req: Request, res: Response, next: any) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json(apiResponse.error("Authentication required"));
  }
  req.user = req.session.user;
  next();
};

// Role-based access control
const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: any) => {
    if (!req.user || !roles.includes(req.user.userType)) {
      return res.status(403).json(apiResponse.error("Insufficient permissions"));
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(session(sessionConfig));

  // ===== 성공 스토리 API =====
  app.get("/api/success-stories", asyncHandler(async (req, res) => {
    const { page, limit, offset } = DataService.getPaginationParams(req);
    const isFeatured = req.query.featured === 'true' ? true : req.query.featured === 'false' ? false : undefined;
    
    const stories = await DataService.getSuccessStoriesWithAuthor({ limit, offset, isFeatured });
    res.json(apiResponse.success(stories));
  }));

  app.get("/api/success-stories/:id", asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // 메인 데모 스토리들 (초기 데이터)
    const demoStories: Record<string, any> = {
      "kim-minsu-hyundai-2018": {
        id: "kim-minsu-hyundai-2018",
        title: "현대자동차에서의 도전과 성장",
        name: "김민수",
        profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=300",
        graduationYear: 2018,
        major: "기계과",
        currentPosition: "생산기술팀 팀장",
        currentCompany: "현대자동차",
        introduction: "안녕하세요, 전주공업고등학교 기계과 2018년 졸업생 김민수입니다. 현재 현대자동차에서 생산기술팀 팀장으로 근무하고 있습니다.",
        schoolLife: "학교에서는 기계설계와 제조 기술을 중점적으로 공부했습니다. 특히 실습 위주의 교육이 현재 업무에 큰 도움이 되고 있습니다.",
        studyExperience: "CAD 설계, CNC 가공, 품질관리 등 다양한 분야를 학습했으며, 졸업 후에도 지속적으로 기술 트렌드를 따라가며 공부하고 있습니다.",
        careerChallenge: "졸업 후 현대자동차 생산직으로 시작해서 현재 팀장 직책까지 올라오기까지 많은 도전과 노력이 있었습니다.",
        currentWork: "현재는 자동차 생산라인의 효율성 개선과 신기술 도입을 담당하고 있으며, 팀원들과 함께 품질 향상을 위해 노력하고 있습니다.",
        futureVision: "앞으로도 자동차 산업의 발전에 기여하고, 후배들에게 실무 경험을 전수하며 함께 성장해 나가고 싶습니다.",
        tags: ["현대자동차", "기계설계", "생산기술", "품질관리", "팀리더십"],
        viewCount: 1250,
        likeCount: 89,
        status: "published",
        isFeatured: true,
        createdAt: new Date("2025-08-10")
      },
      "park-jiyoung-lg-2019": {
        id: "park-jiyoung-lg-2019",
        title: "LG전자에서 품질관리 전문가로 성장하기",
        name: "박지영",
        profileImage: "/attached_assets/generated_images/LG전자_여성_엔지니어_전문사진_5ada5584.png",
        graduationYear: 2019,
        major: "전자과",
        currentPosition: "품질관리 선임연구원",
        currentCompany: "LG전자",
        introduction: "안녕하세요, 전주공업고등학교 전자과 2019년 졸업생 박지영입니다. 현재 LG전자에서 품질관리 선임연구원으로 일하고 있습니다.",
        schoolLife: "학교에서는 전자회로 설계와 마이크로프로세서 제어 등을 배웠습니다. 실습을 통해 이론과 실무를 연결하는 능력을 기를 수 있었습니다.",
        studyExperience: "전자공학 기초부터 시작해서 PCB 설계, 임베디드 시스템까지 폭넓게 학습했으며, 졸업 후에는 품질관리 분야 전문성을 쌓아왔습니다.",
        careerChallenge: "LG전자 입사 후 품질관리 부서에서 시작해서 현재까지 다양한 제품의 품질 개선 프로젝트를 담당해왔습니다.",
        currentWork: "현재는 스마트폰과 가전제품의 품질 테스트 및 개선 업무를 담당하고 있으며, 새로운 품질 관리 시스템 도입을 추진하고 있습니다.",
        futureVision: "앞으로는 AI와 IoT 기술을 활용한 스마트 품질관리 시스템 개발에 참여하고, 후배들에게 실무 경험을 전수하고 싶습니다.",
        tags: ["LG전자", "품질관리", "전자공학", "스마트폰", "가전제품"],
        viewCount: 980,
        likeCount: 76,
        status: "published",
        isFeatured: true,
        createdAt: new Date("2025-08-08")
      }
    };
    
    // 데모 스토리 확인 후 데이터베이스에서 찾기
    if (demoStories[id]) {
      return res.json(apiResponse.success(demoStories[id]));
    }
    
    const story = await storage.getSuccessStory(id);
    if (!story) {
      return res.status(404).json(apiResponse.error("Success story not found"));
    }
    
    await storage.incrementSuccessStoryView(id);
    res.json(apiResponse.success(story));
  }));

  app.get("/api/success-stories/:id/comments", asyncHandler(async (req, res) => {
    const { id } = req.params;
    const comments = await storage.getSuccessStoryComments(id);
    res.json(apiResponse.success(comments));
  }));

  app.post("/api/success-stories/:id/comments", requireAuth, validateBody(z.object({
    content: z.string().min(1).max(1000),
    authorId: z.string()
  })), asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { content, authorId } = req.body;
    
    const comment = await storage.createSuccessStoryComment({
      storyId: id,
      authorId,
      content
    });
    
    res.status(201).json(apiResponse.success(comment, "댓글이 작성되었습니다."));
  }));

  // ===== 채용공고 API =====
  app.get("/api/jobs", asyncHandler(async (req, res) => {
    const { page, limit, offset } = DataService.getPaginationParams(req);
    const { search, category, status } = DataService.getFilterParams(req);
    
    const jobs = await DataService.getJobPostingsWithCompany({ limit, offset });
    res.json(apiResponse.success(jobs));
  }));

  app.get("/api/jobs/:id", asyncHandler(async (req, res) => {
    const { id } = req.params;
    const job = await storage.getJobPosting(id);
    if (!job) {
      return res.status(404).json(apiResponse.error("Job posting not found"));
    }
    
    // 회사 정보도 함께 가져오기
    const company = job.companyId ? await storage.getCompany(job.companyId) : null;
    res.json(apiResponse.success({ ...job, company }));
  }));

  app.post("/api/jobs", requireAuth, requireRole(['company', 'admin']), validateBody(insertJobApplicationSchema), asyncHandler(async (req, res) => {
    const jobData = req.body;
    const job = await storage.createJobPosting(jobData);
    DataService.clearStatsCache();
    res.status(201).json(apiResponse.success(job, "채용공고가 등록되었습니다."));
  }));

  // ===== 지원 현황 API =====
  app.get("/api/applications", requireAuth, asyncHandler(async (req, res) => {
    const { page, limit, offset } = DataService.getPaginationParams(req);
    const userId = req.user.id;
    
    const applications = await storage.getUserJobApplications(userId);
    res.json(apiResponse.success(applications));
  }));

  app.post("/api/applications", requireAuth, validateBody(insertJobApplicationSchema), asyncHandler(async (req, res) => {
    const applicationData = {
      ...req.body,
      userId: req.user.id
    };
    
    const application = await storage.createJobApplication(applicationData);
    res.status(201).json(apiResponse.success(application, "지원이 완료되었습니다."));
  }));

  // ===== 사용자 관리 API =====
  app.get("/api/users/me", asyncHandler(async (req, res) => {
    if (!req.session?.user) {
      return res.json(apiResponse.success({ user: null, profile: null }));
    }
    
    try {
      const user = await storage.getUser(req.session.user.id);
      const profile = user ? await storage.getUserProfile(user.id) : null;
      
      res.json(apiResponse.success({ user, profile }));
    } catch (dbError) {
      // 데이터베이스 연결 실패 시 세션 정보로 임시 사용자 생성
      console.log('Database connection failed in /api/users/me, using session data:', dbError);
      
      // 세션에서 사용자 타입 정보 추출
      const userType = req.session.user.userType || 'student';
      
      // 테스트 사용자 데이터 (dev-login과 동일한 구조)
      const testUserData = {
        student: { name: '재학생 테스트', email: 'student@jeonju-tech.kr' },
        graduate: { name: '졸업생 테스트', email: 'graduate@jeonju-tech.kr' },
        teacher: { name: '교사 테스트', email: 'teacher@jeonju-tech.kr' },
        company: { name: '기업 테스트', email: 'company@jeonju-tech.kr' },
        admin: { name: '관리자 테스트', email: 'admin@jeonju-tech.kr' }
      };
      
      const userData = testUserData[userType as keyof typeof testUserData] || testUserData.student;
      
      const tempUser = {
        id: req.session.user.id,
        kakaoId: `dev-${userType}-user`,
        email: userData.email,
        name: userData.name,
        profileImage: null,
        userType: userType,
        status: "active",
        isDetailProfileCompleted: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const tempProfile = {
        id: `profile-${req.session.user.id}`,
        userId: req.session.user.id,
        studentId: `${userType.toUpperCase()}001`,
        graduationYear: userType === 'graduate' ? 2020 : null,
        major: userType === 'student' ? '컴퓨터공학과' : userType === 'graduate' ? '전자공학과' : userType + '학과',
        currentStatus: userType === 'student' ? 'studying' : userType === 'graduate' ? 'employed' : userType === 'teacher' ? 'teaching' : userType === 'company' ? 'recruiting' : 'managing',
        phone: null,
        address: null,
        bio: null,
        skills: null,
        interests: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      res.json(apiResponse.success({ user: tempUser, profile: tempProfile }));
    }
  }));

  app.get("/api/users/:id", asyncHandler(async (req, res) => {
    const { id } = req.params;
    const user = await storage.getUser(id);
    if (!user) {
      return res.status(404).json(apiResponse.error("User not found"));
    }
    
    const profile = await storage.getUserProfile(id);
    res.json(apiResponse.success({ user, profile }));
  }));

  app.post("/api/users", validateBody(insertUserSchema), asyncHandler(async (req, res) => {
    const userData = req.body;
    const user = await DataService.createUserWithProfile(userData);
    res.status(201).json(apiResponse.success(user, "사용자가 생성되었습니다."));
  }));

  // ===== 시스템 통계 API =====
  app.get("/api/stats", asyncHandler(async (req, res) => {
    const stats = await DataService.getSystemStats();
    res.json(apiResponse.success(stats));
  }));

  // ===== 진로상담 API =====
  app.get("/api/counseling", requireAuth, asyncHandler(async (req, res) => {
    const userId = req.user.userType === 'teacher' ? undefined : req.user.id;
    const teacherId = req.user.userType === 'teacher' ? req.user.id : undefined;
    
    const requests = await storage.getCounselingRequests(userId, teacherId);
    res.json(apiResponse.success(requests));
  }));

  app.post("/api/counseling", requireAuth, validateBody(insertCounselingRequestSchema), asyncHandler(async (req, res) => {
    const requestData = {
      ...req.body,
      studentId: req.user.id
    };
    
    const request = await storage.createCounselingRequest(requestData);
    res.status(201).json(apiResponse.success(request, "상담 요청이 등록되었습니다."));
  }));

  // ===== 교육 프로그램 API =====
  app.get("/api/education-programs", asyncHandler(async (req, res) => {
    const { page, limit, offset } = DataService.getPaginationParams(req);
    const programs = await storage.getEducationPrograms(limit, offset);
    res.json(apiResponse.success(programs));
  }));

  // ===== 북마크 API =====
  app.get("/api/bookmarks", requireAuth, asyncHandler(async (req, res) => {
    const { page, limit, offset } = DataService.getPaginationParams(req);
    const bookmarks = await storage.getUserBookmarks(req.user.id, limit, offset);
    res.json(apiResponse.success(bookmarks));
  }));

  app.post("/api/bookmarks/toggle", requireAuth, validateBody(z.object({
    contentType: z.string(),
    contentId: z.string(),
    contentTitle: z.string(),
    contentUrl: z.string().optional()
  })), asyncHandler(async (req, res) => {
    const { contentType, contentId, contentTitle, contentUrl } = req.body;
    const result = await DataService.toggleBookmark(req.user.id, contentType, contentId, contentTitle, contentUrl);
    res.json(apiResponse.success(result));
  }));

  // ===== 알림 API =====
  app.get("/api/notifications", requireAuth, asyncHandler(async (req, res) => {
    const { page, limit, offset } = DataService.getPaginationParams(req);
    const notifications = await storage.getUserNotifications(req.user.id, limit, offset);
    res.json(apiResponse.success(notifications));
  }));

  app.put("/api/notifications/:id/read", requireAuth, asyncHandler(async (req, res) => {
    const { id } = req.params;
    await storage.markNotificationAsRead(id);
    res.json(apiResponse.success({}, "알림을 읽음으로 표시했습니다."));
  }));

  // ===== 메시지 API =====
  app.get("/api/messages/conversations", requireAuth, asyncHandler(async (req, res) => {
    const conversations = await DataService.getConversationList(req.user.id);
    res.json(apiResponse.success(conversations));
  }));

  app.get("/api/messages/:otherUserId", requireAuth, asyncHandler(async (req, res) => {
    const { otherUserId } = req.params;
    const { page, limit, offset } = DataService.getPaginationParams(req);
    
    const messages = await storage.getConversation(req.user.id, otherUserId, limit, offset);
    res.json(apiResponse.success(messages));
  }));

  app.post("/api/messages", requireAuth, validateBody(z.object({
    receiverId: z.string(),
    content: z.string().min(1).max(1000),
    type: z.string().optional()
  })), asyncHandler(async (req, res) => {
    const messageData = {
      ...req.body,
      senderId: req.user.id
    };
    
    const message = await storage.createMessage(messageData);
    res.status(201).json(apiResponse.success(message, "메시지가 전송되었습니다."));
  }));

  // ===== 개발 전용 테스트 로그인 =====
  if (process.env.NODE_ENV === 'development') {
    // 통합 로그인 API (기존 dev-login과 test-login 통합)
    app.post("/api/auth/dev-login", asyncHandler(async (req, res) => {
      const { userType = 'student', username, password } = req.body;
      
      // 사용자 타입별 테스트 사용자 정보
      const testUserData = {
        student: {
          kakaoId: 'dev-student-user',
          email: 'student@jeonju-tech.kr',
          name: '재학생 테스트',
          userType: 'student' as const,
          studentId: '2024001',
          graduationYear: undefined,
          major: '컴퓨터공학과',
          currentStatus: 'studying'
        },
        graduate: {
          kakaoId: 'dev-graduate-user',
          email: 'graduate@jeonju-tech.kr',
          name: '졸업생 테스트',
          userType: 'graduate' as const,
          studentId: '2020001',
          graduationYear: 2020,
          major: '전자공학과',
          currentStatus: 'employed'
        },
        teacher: {
          kakaoId: 'dev-teacher-user',
          email: 'teacher@jeonju-tech.kr',
          name: '교사 테스트',
          userType: 'teacher' as const,
          studentId: 'T001',
          graduationYear: undefined,
          major: '교육학과',
          currentStatus: 'teaching'
        },
        company: {
          kakaoId: 'dev-company-user',
          email: 'company@jeonju-tech.kr',
          name: '기업 테스트',
          userType: 'company' as const,
          studentId: 'C001',
          graduationYear: undefined,
          major: '경영학과',
          currentStatus: 'recruiting'
        },
        admin: {
          kakaoId: 'dev-admin-user',
          email: 'admin@jeonju-tech.kr',
          name: '관리자 테스트',
          userType: 'admin' as const,
          studentId: 'A001',
          graduationYear: undefined,
          major: '행정학과',
          currentStatus: 'managing'
        }
      };

      const userData = testUserData[userType as keyof typeof testUserData] || testUserData.student;
      
      // 테스트 사용자 생성/조회 (데이터베이스 연결 오류 시 임시 사용자 생성)
      let user = null;
      
      try {
        user = await storage.getUserByKakaoId(userData.kakaoId);
        
        if (!user) {
          try {
            const existingUser = await storage.getUserByEmail(userData.email);
            if (existingUser) {
              user = existingUser;
              await storage.updateUser(user.id, { 
                kakaoId: userData.kakaoId,
                userType: userData.userType,
                name: userData.name
              });
            }
          } catch (error) {
            // 계속 진행
          }
          
          if (!user) {
            user = await storage.createUser({
              kakaoId: userData.kakaoId,
              email: userData.email,
              name: userData.name,
              profileImage: null,
              userType: userData.userType,
              status: "active",
              isDetailProfileCompleted: true,
            });
          }
          
          // 프로필 생성
          try {
            const profile = await storage.getUserProfile(user.id);
            if (!profile) {
              await storage.createUserProfile({
                userId: user.id,
                studentId: userData.studentId,
                graduationYear: userData.graduationYear,
                major: userData.major,
                currentStatus: userData.currentStatus,
              });
            }
          } catch (error) {
            // 프로필 생성 에러는 무시
          }
        }
      } catch (dbError) {
        // 데이터베이스 연결 실패 시 임시 사용자 데이터 사용
        console.log('Database connection failed, using temporary test user data:', dbError);
        user = {
          id: `dev-${userType}-${Date.now()}`,
          kakaoId: userData.kakaoId,
          email: userData.email,
          name: userData.name,
          profileImage: null,
          userType: userData.userType,
          status: "active",
          isDetailProfileCompleted: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }
      
      // 세션에 사용자 정보 저장
      if (user) {
        req.session!.user = { id: user.id, userType: user.userType };
        
        res.json(apiResponse.success({ 
          user,
          message: `${userData.name}로 로그인되었습니다.`
        }));
      } else {
        throw new Error('테스트 사용자 생성 실패');
      }
    }));

    // 테스트 로그인 API (호환성 유지)
    app.post("/api/auth/test-login", asyncHandler(async (req, res) => {
      const { username, password, userType } = req.body;
      
      // 아이디/비밀번호 검증
      const validCredentials = {
        student: { username: 'student', password: 'student' },
        graduate: { username: 'graduate', password: 'graduate' },
        teacher: { username: 'teacher', password: 'teacher' },
        company: { username: 'company', password: 'company' },
        admin: { username: 'admin', password: 'admin' }
      };

      const accountType = userType || Object.keys(validCredentials).find(type => 
        validCredentials[type as keyof typeof validCredentials].username === username &&
        validCredentials[type as keyof typeof validCredentials].password === password
      ) || 'student';

      if (username && password && validCredentials[accountType as keyof typeof validCredentials]) {
        const valid = validCredentials[accountType as keyof typeof validCredentials];
        if (username !== valid.username || password !== valid.password) {
          return res.status(401).json(apiResponse.error("Invalid credentials"));
        }
      }

      // dev-login API 재사용
      return await asyncHandler(async (req, res) => {
        const { userType = accountType } = req.body;
        
        // dev-login 로직 재사용
        const testUserData = {
          student: {
            kakaoId: 'dev-student-user',
            email: 'student@jeonju-tech.kr',
            name: '재학생 테스트',
            userType: 'student' as const,
            studentId: '2024001',
            graduationYear: undefined,
            major: '컴퓨터공학과',
            currentStatus: 'studying'
          },
          graduate: {
            kakaoId: 'dev-graduate-user',
            email: 'graduate@jeonju-tech.kr',
            name: '졸업생 테스트',
            userType: 'graduate' as const,
            studentId: '2020001',
            graduationYear: 2020,
            major: '전자공학과',
            currentStatus: 'employed'
          },
          teacher: {
            kakaoId: 'dev-teacher-user',
            email: 'teacher@jeonju-tech.kr',
            name: '교사 테스트',
            userType: 'teacher' as const,
            studentId: 'T001',
            graduationYear: undefined,
            major: '교육학과',
            currentStatus: 'teaching'
          },
          company: {
            kakaoId: 'dev-company-user',
            email: 'company@jeonju-tech.kr',
            name: '기업 테스트',
            userType: 'company' as const,
            studentId: 'C001',
            graduationYear: undefined,
            major: '경영학과',
            currentStatus: 'recruiting'
          },
          admin: {
            kakaoId: 'dev-admin-user',
            email: 'admin@jeonju-tech.kr',
            name: '관리자 테스트',
            userType: 'admin' as const,
            studentId: 'A001',
            graduationYear: undefined,
            major: '행정학과',
            currentStatus: 'managing'
          }
        };

        const userData = testUserData[userType as keyof typeof testUserData] || testUserData.student;
        
        // 테스트 사용자 생성/조회
        let user = await storage.getUserByKakaoId(userData.kakaoId);
        
        if (!user) {
          try {
            const existingUser = await storage.getUserByEmail(userData.email);
            if (existingUser) {
              user = existingUser;
              await storage.updateUser(user.id, { 
                kakaoId: userData.kakaoId,
                userType: userData.userType,
                name: userData.name
              });
            }
          } catch (error) {
            // 계속 진행
          }
          
          if (!user) {
            user = await storage.createUser({
              kakaoId: userData.kakaoId,
              email: userData.email,
              name: userData.name,
              profileImage: null,
              userType: userData.userType,
              status: "active",
              isDetailProfileCompleted: true,
            });
          }
          
          // 프로필 생성
          try {
            const profile = await storage.getUserProfile(user.id);
            if (!profile) {
              await storage.createUserProfile({
                userId: user.id,
                studentId: userData.studentId,
                graduationYear: userData.graduationYear,
                major: userData.major,
                currentStatus: userData.currentStatus,
              });
            }
          } catch (error) {
            // 프로필 생성 에러는 무시
          }
        }
        
        // 세션에 사용자 정보 저장
        req.session!.user = { id: user.id, userType: user.userType };
        
        res.json(apiResponse.success({ 
          user,
          message: `${userData.name}로 로그인되었습니다.`
        }));
      })(req, res);
    }));

    // 2단계 카카오 로그인 완료 API
    app.post("/api/auth/kakao-complete", asyncHandler(async (req, res) => {
      const { kakaoUserInfo, userType } = req.body;
      
      if (!kakaoUserInfo || !userType) {
        return res.status(400).json(apiResponse.error("카카오 정보와 사용자 타입이 필요합니다."));
      }

      // 사용자 타입별 기본 정보 설정
      const defaultUserData = {
        student: {
          major: '컴퓨터공학과',
          currentStatus: 'studying',
          studentId: `S${Date.now().toString().slice(-6)}`
        },
        graduate: {
          major: '전자공학과',
          currentStatus: 'job_seeking',
          graduationYear: new Date().getFullYear() - Math.floor(Math.random() * 5 + 1),
          studentId: `G${Date.now().toString().slice(-6)}`
        },
        teacher: {
          major: '교육학과',
          currentStatus: 'teaching',
          studentId: `T${Date.now().toString().slice(-6)}`
        },
        company: {
          major: '경영학과',
          currentStatus: 'recruiting',
          studentId: `C${Date.now().toString().slice(-6)}`
        },
        admin: {
          major: '행정학과',
          currentStatus: 'managing',
          studentId: `A${Date.now().toString().slice(-6)}`
        }
      };

      const userData = defaultUserData[userType as keyof typeof defaultUserData] || defaultUserData.student;
      
      // 카카오 ID 기반으로 사용자 조회/생성
      const kakaoId = `kakao-${kakaoUserInfo.id}`;
      let user = await storage.getUserByKakaoId(kakaoId);
      
      if (!user) {
        // 새 사용자 생성
        user = await storage.createUser({
          kakaoId: kakaoId,
          email: kakaoUserInfo.kakao_account?.email || `user${kakaoUserInfo.id}@dreambridge.com`,
          name: kakaoUserInfo.properties?.nickname || '드림브릿지 사용자',
          profileImage: kakaoUserInfo.properties?.profile_image || null,
          userType: userType,
          status: "active",
          isDetailProfileCompleted: false,
        });
        
        // 기본 프로필 생성
        try {
          await storage.createUserProfile({
            userId: user.id,
            studentId: userData.studentId,
            graduationYear: (userData as any).graduationYear,
            major: userData.major,
            currentStatus: userData.currentStatus,
          });
        } catch (error) {
          console.error('프로필 생성 에러:', error);
        }
      } else {
        // 기존 사용자 업데이트 (사용자 타입이 다를 수 있음)
        await storage.updateUser(user.id, { 
          userType: userType,
          name: kakaoUserInfo.properties?.nickname || user.name,
          profileImage: kakaoUserInfo.properties?.profile_image || user.profileImage
        });
        
        user = await storage.getUser(user.id);
        if (!user) {
          return res.status(500).json(apiResponse.error("사용자 업데이트 후 조회 실패"));
        }
      }
      
      // 세션에 사용자 정보 저장
      req.session!.user = { id: user.id, userType: user.userType };
      
      res.json(apiResponse.success({ 
        user,
        message: `${user.name}님, ${userType === 'student' ? '재학생' : userType === 'graduate' ? '졸업생' : userType === 'teacher' ? '교사' : userType === 'company' ? '기업' : '관리자'} 계정으로 로그인되었습니다.`
      }));
    }));

    // 통합 로그아웃 API
    app.post("/api/auth/logout", asyncHandler(async (req, res) => {
      // 세션 완전 파기
      if (req.session) {
        req.session.destroy((err) => {
          if (err) {
            console.error('Session destruction error:', err);
            return res.status(500).json(apiResponse.error("로그아웃 실패"));
          }
          
          // 쿠키도 명시적으로 삭제
          res.clearCookie('connect.sid', {
            path: '/',
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production'
          });
          
          res.json(apiResponse.success({}, "모든 세션이 종료되었습니다."));
        });
      } else {
        res.json(apiResponse.success({}, "이미 로그아웃되었습니다."));
      }
    }));
  }

  // ===== 수료증 관리 API =====
  
  // 수료증 템플릿 목록 조회
  app.get("/api/certificate-templates", requireAuth, asyncHandler(async (req, res) => {
    const { page, limit, offset } = DataService.getPaginationParams(req);
    const templates = await storage.getCertificateTemplates(limit, offset);
    res.json(apiResponse.success(templates));
  }));

  // 수료증 템플릿 상세 조회
  app.get("/api/certificate-templates/:id", requireAuth, asyncHandler(async (req, res) => {
    const { id } = req.params;
    const template = await storage.getCertificateTemplate(id);
    
    if (!template) {
      return res.status(404).json(apiResponse.error("Template not found"));
    }
    
    res.json(apiResponse.success(template));
  }));

  // 수료증 템플릿 생성 (관리자 전용)
  app.post("/api/certificate-templates", requireAuth, requireRole(['admin']), asyncHandler(async (req, res) => {
    const templateData = {
      ...req.body,
      createdBy: req.user!.id,
    };
    
    const template = await storage.createCertificateTemplate(templateData);
    res.status(201).json(apiResponse.success(template, "템플릿이 생성되었습니다."));
  }));

  // 수료증 템플릿 수정 (관리자 전용)
  app.put("/api/certificate-templates/:id", requireAuth, requireRole(['admin']), asyncHandler(async (req, res) => {
    const { id } = req.params;
    const template = await storage.updateCertificateTemplate(id, req.body);
    
    if (!template) {
      return res.status(404).json(apiResponse.error("Template not found"));
    }
    
    res.json(apiResponse.success(template, "템플릿이 수정되었습니다."));
  }));

  // 수료증 템플릿 삭제 (관리자 전용)
  app.delete("/api/certificate-templates/:id", requireAuth, requireRole(['admin']), asyncHandler(async (req, res) => {
    const { id } = req.params;
    await storage.deleteCertificateTemplate(id);
    res.json(apiResponse.success({}, "템플릿이 삭제되었습니다."));
  }));

  // 수료증 목록 조회
  app.get("/api/certificates", requireAuth, asyncHandler(async (req, res) => {
    const { page, limit, offset } = DataService.getPaginationParams(req);
    const recipientId = req.query.recipientId as string;
    
    // 일반 사용자는 자신의 수료증만 조회 가능
    const targetRecipientId = req.user!.userType === 'admin' ? recipientId : req.user!.id;
    
    const certificates = await storage.getCertificates(targetRecipientId, limit, offset);
    res.json(apiResponse.success(certificates));
  }));

  // 수료증 상세 조회
  app.get("/api/certificates/:id", requireAuth, asyncHandler(async (req, res) => {
    const { id } = req.params;
    const certificate = await storage.getCertificate(id);
    
    if (!certificate) {
      return res.status(404).json(apiResponse.error("Certificate not found"));
    }

    // 권한 확인: 본인 수료증이거나 관리자만 조회 가능
    if (certificate.recipientId !== req.user!.id && req.user!.userType !== 'admin') {
      return res.status(403).json(apiResponse.error("Access denied"));
    }
    
    res.json(apiResponse.success(certificate));
  }));

  // 수료증 발급 (관리자 전용)
  app.post("/api/certificates", requireAuth, requireRole(['admin']), asyncHandler(async (req, res) => {
    // 수료증 번호 및 검증 코드 생성
    const certificateNumber = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    const verificationCode = Math.random().toString(36).substr(2, 12).toUpperCase();
    
    const certificateData = {
      ...req.body,
      certificateNumber,
      verificationCode,
      issuedBy: req.user!.id,
      issueDate: new Date().toISOString().split('T')[0], // YYYY-MM-DD 형식
    };
    
    const certificate = await storage.createCertificate(certificateData);
    res.status(201).json(apiResponse.success(certificate, "수료증이 발급되었습니다."));
  }));

  // 수료증 수정 (관리자 전용)
  app.put("/api/certificates/:id", requireAuth, requireRole(['admin']), asyncHandler(async (req, res) => {
    const { id } = req.params;
    const certificate = await storage.updateCertificate(id, req.body);
    
    if (!certificate) {
      return res.status(404).json(apiResponse.error("Certificate not found"));
    }
    
    res.json(apiResponse.success(certificate, "수료증이 수정되었습니다."));
  }));

  // 수료증 폐기 (관리자 전용)
  app.post("/api/certificates/:id/revoke", requireAuth, requireRole(['admin']), asyncHandler(async (req, res) => {
    const { id } = req.params;
    await storage.revokeCertificate(id);
    res.json(apiResponse.success({}, "수료증이 폐기되었습니다."));
  }));

  // 공개 수료증 검증 API (인증 불필요)
  app.get("/api/verify-certificate/:code", asyncHandler(async (req, res) => {
    const { code } = req.params;
    const certificate = await storage.getCertificateByVerificationCode(code);
    
    if (!certificate) {
      return res.status(404).json(apiResponse.error("Certificate not found or invalid verification code"));
    }

    // 검증 로그 기록
    const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
    const userAgent = req.get('User-Agent') || 'unknown';
    
    await storage.createCertificateVerification({
      certificateId: certificate.id,
      verifierIp: clientIp,
      verifierUserAgent: userAgent,
    });
    
    // 민감한 정보 제외하고 응답
    const publicCertificateInfo = {
      id: certificate.id,
      certificateNumber: certificate.certificateNumber,
      recipientName: certificate.recipientName,
      title: certificate.title,
      description: certificate.description,
      issueDate: certificate.issueDate,
      expirationDate: certificate.expirationDate,
      status: certificate.status,
      type: certificate.type,
    };
    
    res.json(apiResponse.success(publicCertificateInfo, "수료증이 확인되었습니다."));
  }));

  // 수료증 검증 이력 조회 (관리자 전용)
  app.get("/api/certificates/:id/verifications", requireAuth, requireRole(['admin']), asyncHandler(async (req, res) => {
    const { id } = req.params;
    const verifications = await storage.getCertificateVerifications(id);
    res.json(apiResponse.success(verifications));
  }));

  // ===== 에러 핸들링 미들웨어 =====
  app.use((error: any, req: Request, res: Response, next: any) => {
    console.error('API Error:', error);
    res.status(500).json(apiResponse.error("Internal server error", process.env.NODE_ENV === 'development' ? error.message : undefined));
  });

  // Resume management endpoints
  // Get resumes for a user
  app.get('/api/resumes', asyncHandler(async (req: Request, res: Response) => {
    const { userId, limit = 10, offset = 0 } = req.query;
    const resumes = await storage.getResumes(
      userId as string, 
      parseInt(limit as string), 
      parseInt(offset as string)
    );
    res.json(apiResponse.success(resumes));
  }));

  // Get specific resume
  app.get('/api/resumes/:id', asyncHandler(async (req: Request, res: Response) => {
    const resume = await storage.getResume(req.params.id);
    if (!resume) {
      return res.status(404).json(apiResponse.error("Resume not found"));
    }
    res.json(apiResponse.success(resume));
  }));

  // Create new resume
  app.post('/api/resumes', validateBody(insertResumeSchema), asyncHandler(async (req: Request, res: Response) => {
    const resume = await storage.createResume(req.body);
    res.status(201).json(apiResponse.success(resume, "Resume created successfully"));
  }));

  // Update resume
  app.patch('/api/resumes/:id', asyncHandler(async (req: Request, res: Response) => {
    const resume = await storage.updateResume(req.params.id, req.body);
    if (!resume) {
      return res.status(404).json(apiResponse.error("Resume not found"));
    }
    res.json(apiResponse.success(resume, "Resume updated successfully"));
  }));

  // Delete resume
  app.delete('/api/resumes/:id', asyncHandler(async (req: Request, res: Response) => {
    await storage.deleteResume(req.params.id);
    res.json(apiResponse.success(null, "Resume deleted successfully"));
  }));

  // Resume review request endpoints
  // Get review requests (with filters)
  app.get('/api/resume-reviews', asyncHandler(async (req: Request, res: Response) => {
    const { studentId, teacherId, status } = req.query;
    const requests = await storage.getResumeReviewRequests({
      studentId: studentId as string,
      teacherId: teacherId as string,
      status: status as string
    });
    res.json(apiResponse.success(requests));
  }));

  // Get specific review request
  app.get('/api/resume-reviews/:id', asyncHandler(async (req: Request, res: Response) => {
    const request = await storage.getResumeReviewRequest(req.params.id);
    if (!request) {
      return res.status(404).json(apiResponse.error("Review request not found"));
    }
    res.json(apiResponse.success(request));
  }));

  // Create review request
  app.post('/api/resume-reviews', validateBody(insertResumeReviewRequestSchema), asyncHandler(async (req: Request, res: Response) => {
    const request = await storage.createResumeReviewRequest(req.body);
    res.status(201).json(apiResponse.success(request, "Review request created successfully"));
  }));

  // Update review request
  app.patch('/api/resume-reviews/:id', asyncHandler(async (req: Request, res: Response) => {
    const request = await storage.updateResumeReviewRequest(req.params.id, req.body);
    if (!request) {
      return res.status(404).json(apiResponse.error("Review request not found"));
    }
    res.json(apiResponse.success(request, "Review request updated successfully"));
  }));

  // Assign teacher to review request
  app.post('/api/resume-reviews/:id/assign', asyncHandler(async (req: Request, res: Response) => {
    const { teacherId } = req.body;
    if (!teacherId) {
      return res.status(400).json(apiResponse.error("Teacher ID is required"));
    }
    
    const request = await storage.assignTeacherToRequest(req.params.id, teacherId);
    if (!request) {
      return res.status(404).json(apiResponse.error("Review request not found"));
    }
    res.json(apiResponse.success(request, "Teacher assigned successfully"));
  }));

  // Resume review comments endpoints
  // Get comments for a review request
  app.get('/api/resume-reviews/:requestId/comments', asyncHandler(async (req: Request, res: Response) => {
    const comments = await storage.getResumeReviewComments(req.params.requestId);
    res.json(apiResponse.success(comments));
  }));

  // Add comment to review request
  app.post('/api/resume-reviews/:requestId/comments', validateBody(insertResumeReviewCommentSchema), asyncHandler(async (req: Request, res: Response) => {
    const commentData = {
      ...req.body,
      requestId: req.params.requestId
    };
    const comment = await storage.createResumeReviewComment(commentData);
    res.status(201).json(apiResponse.success(comment, "Comment added successfully"));
  }));

  // Update comment
  app.patch('/api/resume-review-comments/:id', asyncHandler(async (req: Request, res: Response) => {
    const comment = await storage.updateResumeReviewComment(req.params.id, req.body);
    if (!comment) {
      return res.status(404).json(apiResponse.error("Comment not found"));
    }
    res.json(apiResponse.success(comment, "Comment updated successfully"));
  }));

  // Resume AI review endpoints
  // Get AI reviews for a resume or user
  app.get('/api/resume-ai-reviews', asyncHandler(async (req: Request, res: Response) => {
    const { resumeId, userId } = req.query;
    const reviews = await storage.getResumeAiReviews(
      resumeId as string, 
      userId as string
    );
    res.json(apiResponse.success(reviews));
  }));

  // Get specific AI review
  app.get('/api/resume-ai-reviews/:id', asyncHandler(async (req: Request, res: Response) => {
    const review = await storage.getResumeAiReview(req.params.id);
    if (!review) {
      return res.status(404).json(apiResponse.error("AI review not found"));
    }
    res.json(apiResponse.success(review));
  }));

  // Create AI review
  app.post('/api/resume-ai-reviews', validateBody(insertResumeAiReviewSchema), asyncHandler(async (req: Request, res: Response) => {
    const review = await storage.createResumeAiReview(req.body);
    res.status(201).json(apiResponse.success(review, "AI review created successfully"));
  }));

  // Get available teachers for resume review assignment
  app.get('/api/teachers', asyncHandler(async (req: Request, res: Response) => {
    // This endpoint will get users with teacher role
    // For now, we'll use a simple query to get users with userType 'teacher'
    // You might want to enhance this with proper teacher filtering later
    try {
      // Get all users and filter for teachers
      const allUsers = await storage.getAllUsers({ userType: 'teacher' });
      res.json(apiResponse.success(allUsers));
    } catch (error) {
      console.error('Error fetching teachers:', error);
      res.status(500).json(apiResponse.error('교사 목록 조회 실패'));
    }
  }));

  // ===== AI 추천 서비스 API =====
  
  // AI 추천 목록 조회
  app.get("/api/ai-recommendations", requireAuth, asyncHandler(async (req, res) => {
    const { page, limit, offset } = DataService.getPaginationParams(req);
    const { type } = req.query;
    
    const filters: any = { userId: req.user.id };
    if (type) filters.type = type as string;
    
    const recommendations = await storage.getAiRecommendations(filters, limit, offset);
    res.json(apiResponse.success(recommendations));
  }));

  // AI 추천 생성 요청
  app.post("/api/ai-recommendations", requireAuth, validateBody(z.object({
    type: z.enum(["job", "education", "career_path"]),
    resumeId: z.string().optional()
  })), asyncHandler(async (req, res) => {
    const { type, resumeId } = req.body;
    const userId = req.user.id;

    // 사용자 정보 및 이력서 정보 가져오기
    const user = await storage.getUser(userId);
    const profile = await storage.getUserProfile(userId);
    let resume = null;
    if (resumeId) {
      resume = await storage.getResume(resumeId);
    }

    // Mock AI 추천 생성 (실제로는 AI 서비스 호출)
    const generateMockRecommendations = (type: string) => {
      switch (type) {
        case 'job':
          return [
            {
              id: `job-${Date.now()}-1`,
              title: "프론트엔드 개발자",
              company: "테크 스타트업",
              location: "서울 강남구",
              salary: "3,200만원 ~ 4,500만원",
              experience: "신입 ~ 3년",
              skills: ["React", "TypeScript", "JavaScript", "CSS"],
              matchScore: 92,
              description: "사용자 경험 중심의 웹 애플리케이션을 개발합니다.",
              applicationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
              id: `job-${Date.now()}-2`,
              title: "풀스택 개발자",
              company: "스마트 솔루션",
              location: "경기 성남시",
              salary: "3,500만원 ~ 5,000만원",
              experience: "1년 ~ 5년",
              skills: ["Node.js", "React", "PostgreSQL", "AWS"],
              matchScore: 87,
              description: "웹과 모바일 애플리케이션의 전체 스택을 담당합니다.",
              applicationDeadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString()
            }
          ];
        case 'education':
          return [
            {
              id: `edu-${Date.now()}-1`,
              title: "실무 중심 React 개발 과정",
              institution: "드림 코딩 아카데미",
              duration: "3개월",
              level: "초급-중급",
              skills: ["React", "Redux", "TypeScript", "Next.js"],
              matchScore: 95,
              description: "실제 프로젝트를 통해 배우는 React 심화 과정",
              cost: "180만원"
            },
            {
              id: `edu-${Date.now()}-2`,
              title: "AWS 클라우드 실무 과정",
              institution: "클라우드 교육원",
              duration: "2개월",
              level: "중급",
              skills: ["AWS", "Docker", "Kubernetes", "DevOps"],
              matchScore: 83,
              description: "클라우드 인프라 구축 및 운영 실무",
              cost: "220만원"
            }
          ];
        case 'career_path':
          return [
            {
              id: `career-${Date.now()}-1`,
              title: "프론트엔드 개발 전문가",
              field: "웹 개발",
              growthPotential: 85,
              averageSalary: "4,200만원",
              requiredSkills: ["React", "Vue.js", "TypeScript", "UI/UX"],
              timeline: "2-3년",
              matchScore: 90,
              description: "사용자 인터페이스 개발의 전문가로 성장하는 경로"
            },
            {
              id: `career-${Date.now()}-2`,
              title: "풀스택 개발자",
              field: "전체 스택 개발",
              growthPotential: 92,
              averageSalary: "5,000만원",
              requiredSkills: ["React", "Node.js", "Database", "AWS"],
              timeline: "3-4년",
              matchScore: 88,
              description: "프론트엔드와 백엔드를 모두 다루는 개발자"
            }
          ];
        default:
          return [];
      }
    };

    const recommendations = generateMockRecommendations(type);
    const reasoning = `${user?.name || '사용자'}님의 프로필과 ${profile?.major || '전공'}을 분석하여 ${type === 'job' ? '채용 정보' : type === 'education' ? '교육 과정' : '진로 경로'}를 추천합니다.`;

    const aiRecommendation = await storage.createAiRecommendation({
      userId,
      type,
      recommendations: JSON.stringify(recommendations),
      reasoning,
      confidence: 0.85 + Math.random() * 0.15, // 0.85 ~ 1.0
      basedOnResumeId: resumeId
    });

    // 응답 데이터 구성
    const responseData = {
      ...aiRecommendation,
      recommendations: JSON.parse(aiRecommendation.recommendations as string)
    };

    res.status(201).json(apiResponse.success(responseData, "AI 추천이 생성되었습니다."));
  }));

  // AI 추천 피드백 제공
  app.post("/api/ai-recommendations/:id/feedback", requireAuth, validateBody(z.object({
    feedback: z.enum(["helpful", "not_helpful", "irrelevant"])
  })), asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { feedback } = req.body;

    const recommendation = await storage.getAiRecommendation(id);
    if (!recommendation) {
      return res.status(404).json(apiResponse.error("추천을 찾을 수 없습니다."));
    }

    if (recommendation.userId !== req.user.id) {
      return res.status(403).json(apiResponse.error("권한이 없습니다."));
    }

    await storage.updateAiRecommendation(id, { userFeedback: feedback });
    res.json(apiResponse.success({}, "피드백이 저장되었습니다."));
  }));

  const httpServer = createServer(app);
  return httpServer;
}