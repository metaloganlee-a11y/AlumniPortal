import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { insertUserSchema, insertUserProfileSchema, insertPostSchema, insertCounselingRequestSchema, insertJobApplicationSchema } from "@shared/schema";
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
    return res.status(401).json({ error: "Authentication required" });
  }
  req.user = req.session.user;
  next();
};

// Role-based access control
const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: any) => {
    if (!req.user || !roles.includes(req.user.userType)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(session(sessionConfig));

  // ===== SUCCESS STORIES API =====
  app.get("/api/success-stories", asyncHandler(async (req, res) => {
    const { page, limit, offset } = require('./services/dataService').DataService.getPaginationParams(req);
    const isFeatured = req.query.featured === 'true' ? true : req.query.featured === 'false' ? false : undefined;
    
    const stories = await require('./services/dataService').DataService.getSuccessStoriesWithAuthor({ limit, offset, isFeatured });
    res.json(apiResponse.success(stories));
  }));

  app.get("/api/success-stories/:id", asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // 특정 메인 스토리들을 위한 하드코딩된 데이터 (초기 데모용)
    const mainStories = {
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
      },
        {
          id: "lee-junho-mekatech-2016",
          title: "창업을 통한 꿈의 실현",
          authorName: "이준호",
          authorImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=300",
          graduationYear: "2016년",
          department: "기계과",
          currentPosition: "대표이사",
          currentCompany: "(주)메카텍",
          introduction: "안녕하세요, 전주공업고등학교 기계과 2016년 졸업생 이준호입니다. 현재 테크스타트업 (주)메카텍의 대표이사로 일하고 있습니다.",
          schoolLife: "학교에서는 기계설계와 자동화 시스템을 공부했습니다. 특히 창의적인 문제해결 능력을 기를 수 있었던 프로젝트 수업이 인상 깊었습니다.",
          studyExperience: "기계공학 기초와 3D 설계, 로봇공학 등을 학습했으며, 졸업 후에는 스타트업 생태계와 경영학을 추가로 공부했습니다.",
          careerChallenge: "대기업에서 2년간 근무한 후 창업을 결심했습니다. 초기 자금 조달과 팀 구성, 기술 개발 등 많은 어려움이 있었습니다.",
          currentWork: "현재는 산업용 로봇과 자동화 솔루션을 개발하는 회사를 운영하고 있으며, 중소기업의 스마트팩토리 구축을 지원하고 있습니다.",
          futureVision: "앞으로는 글로벌 시장으로 사업을 확장하고, 후배들에게 창업 멘토링을 제공하며 지역 경제 발전에 기여하고 싶습니다.",
          tags: ["창업", "스타트업", "로봇공학", "스마트팩토리", "자동화솔루션"],
          createdAt: "2025-08-05",
          views: 1450,
          likes: 112,
          comments: 35
        }
      ];
      
      const mainStory = mainStories.find(story => story.id === id);
      if (mainStory) {
        return res.json(mainStory);
      }
      
      // If not found in main stories, check database
      const story = await storage.getSuccessStory(id);
      if (!story) {
        return res.status(404).json({ error: "Success story not found" });
      }
      
      // Increment view count
      await storage.incrementSuccessStoryViews(id);
      res.json(story);
    } catch (error) {
      console.error('Error fetching success story:', error);
      res.status(500).json({ error: "Failed to fetch success story" });
    }
  });

  app.get("/api/success-stories/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const comments = await storage.getSuccessStoryComments(id);
      res.json(comments);
    } catch (error) {
      console.error('Error fetching comments:', error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.post("/api/success-stories/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const { content, authorId } = req.body;
      
      if (!content || !authorId) {
        return res.status(400).json({ error: "Content and authorId are required" });
      }
      
      const comment = await storage.createSuccessStoryComment({
        id: `comment-${Date.now()}`,
        storyId: id,
        authorId,
        content,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      res.status(201).json(comment);
    } catch (error) {
      console.error('Error creating comment:', error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  // Development only - Test login endpoint
  if (process.env.NODE_ENV === 'development') {
    app.post("/api/auth/dev-login", async (req, res) => {
      try {
        const { userType = 'student' } = req.body;
        
        // Create or get test user
        let user = await storage.getUserByKakaoId('dev-test-user');
        
        if (!user) {
          // Try to find existing user by email first to avoid duplicate key error
          try {
            const existingUser = await storage.getUserByEmail('test@jeonju-tech.kr');
            if (existingUser) {
              user = existingUser;
              // Update kakaoId if needed
              await storage.updateUser(user.id, { kakaoId: 'dev-test-user' });
            }
          } catch (error) {
            // User doesn't exist by email, continue to create new one
          }
          
          if (!user) {
            const userData = {
              kakaoId: 'dev-test-user',
              email: 'test@jeonju-tech.kr',
              name: '테스트 사용자',
              profileImage: null,
              userType: userType as any,
              status: "active" as const,
              isDetailProfileCompleted: true,
            };
            
            user = await storage.createUser(userData);
          }
          
          // Check if profile exists
          let profile;
          try {
            profile = await storage.getUserProfile(user.id);
          } catch (error) {
            profile = null;
          }
          
          if (!profile) {
            const profileData = {
              userId: user.id,
              studentId: '2024001',
              graduationYear: userType === 'graduate' ? 2020 : undefined,
              major: '컴퓨터공학과',
              currentStatus: userType === 'graduate' ? 'employed' : 'studying',
              address: '전북 전주시',
              currentCompany: userType === 'graduate' ? '테크기업' : undefined,
              currentPosition: userType === 'graduate' ? '개발자' : undefined,
              bio: '전주공고 출신 개발자입니다.',
              skills: ['JavaScript', 'React', 'Node.js'],
              interests: ['웹개발', '앱개발'],
              goals: '풀스택 개발자가 되고 싶습니다.',
            };
            
            await storage.createUserProfile(profileData);
          }
        }

        // Store user in session
        req.session.user = user;
        
        res.json({ 
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            profileImage: user.profileImage,
            userType: user.userType,
            isDetailProfileCompleted: user.isDetailProfileCompleted,
          }
        });
      } catch (error) {
        console.error("Dev login error:", error);
        res.status(500).json({ error: "Dev login failed" });
      }
    });
  }

  // Test login endpoint - 특정 테스트 계정 지원
  app.post("/api/auth/test-login", async (req, res) => {
    try {
      const { username, password, userType } = req.body;
      
      // 특정 테스트 계정 검증
      const testAccounts = {
        'student': { username: 'student', password: 'student', type: 'student', name: '김재학', email: 'student@jeonju-tech.kr' },
        'graduate': { username: 'graduate', password: 'graduate', type: 'graduate', name: '이졸업', email: 'graduate@jeonju-tech.kr' },
        'teacher': { username: 'teacher', password: 'teacher', type: 'teacher', name: '박교사', email: 'teacher@jeonju-tech.kr' },
        'company': { username: 'company', password: 'company', type: 'company', name: '㈜테크기업', email: 'company@jeonju-tech.kr' },
        'admin': { username: 'admin', password: 'admin', type: 'admin', name: '관리자', email: 'admin@jeonju-tech.kr' }
      };

      const account = testAccounts[userType as keyof typeof testAccounts] || testAccounts[username as keyof typeof testAccounts];
      
      if (!account || account.username !== username || account.password !== password) {
        return res.status(401).json({ error: 'Invalid test credentials' });
      }
      
      const userData = {
        kakaoId: `test-${account.type}-user`,
        email: account.email,
        name: account.name,
        profileImage: null,
        userType: account.type as any,
        status: "active" as const,
        isDetailProfileCompleted: true,
      };
      
      let user = await storage.getUserByKakaoId(userData.kakaoId);
      
      if (!user) {
        // Try to find existing user by email first
        try {
          const existingUser = await storage.getUserByEmail(account.email);
          if (existingUser) {
            user = existingUser;
            // Update kakaoId if needed
            await storage.updateUser(user.id, { kakaoId: userData.kakaoId });
          }
        } catch (error) {
          // User doesn't exist by email, continue to create new one
        }
        
        if (!user) {
          user = await storage.createUser(userData);
        }
        
        // Check if profile exists
        let profile;
        try {
          profile = await storage.getUserProfile(user.id);
        } catch (error) {
          profile = null;
        }
        
        if (!profile) {
          const profileData = {
            userId: user.id,
            studentId: account.type === 'student' ? '2024001' : (account.type === 'graduate' ? '2020001' : undefined),
            graduationYear: account.type === 'graduate' ? 2020 : undefined,
            major: account.type !== 'company' ? '컴퓨터공학과' : undefined,
            currentStatus: account.type === 'graduate' ? 'employed' : (account.type === 'student' ? 'studying' : (account.type === 'teacher' ? 'teaching' : (account.type === 'company' ? 'hiring' : 'admin'))),
            address: '전북 전주시',
            currentCompany: account.type === 'graduate' ? '테크기업' : (account.type === 'teacher' ? '전주공업고등학교' : (account.type === 'company' ? account.name : undefined)),
            currentPosition: account.type === 'graduate' ? '개발자' : (account.type === 'teacher' ? '교사' : (account.type === 'company' ? '인사담당자' : (account.type === 'admin' ? '관리자' : undefined))),
            bio: `${account.name} - 드림브릿지 테스트 계정입니다.`,
            skills: ['JavaScript', 'React', 'Node.js'],
            interests: ['웹개발', '앱개발'],
            goals: '전주공고 동문 네트워크를 통한 성장',
          };
          
          await storage.createUserProfile(profileData);
        }
      }
      
      req.session.user = user;
      
      res.json({ 
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          profileImage: user.profileImage,
          userType: user.userType,
          isDetailProfileCompleted: user.isDetailProfileCompleted,
        }
      });
    } catch (error) {
      console.error('Test login error:', error);
      res.status(500).json({ error: 'Test login failed' });
    }
  });

  // Simple login endpoint for development
  app.post("/api/auth/simple-login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      // Simple test credentials
      if (username === 'test' && password === 'test') {
        // Create or get test user
        let user = await storage.getUserByKakaoId('simple-test-user');
        
        if (!user) {
          const userData = {
            kakaoId: 'simple-test-user',
            email: 'test@jeonju-tech.kr',
            name: '테스트 관리자',
            profileImage: null,
            userType: 'admin' as const,
            status: "active" as const,
            isDetailProfileCompleted: true,
          };
          
          user = await storage.createUser(userData);
          
          // Create test profile
          const profileData = {
            userId: user.id,
            studentId: 'ADMIN001',
            major: '관리자',
            currentStatus: 'employed',
            address: '전북 전주시',
            bio: '시스템 관리자 계정입니다.',
            skills: ['시스템관리', '데이터분석'],
            interests: ['교육', '기술'],
            goals: '학생들의 성공적인 취업을 돕겠습니다.',
          };
          
          await storage.createUserProfile(profileData);
        }

        // Store user in session
        req.session.user = user;
        
        res.json({ 
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            profileImage: user.profileImage,
            userType: user.userType,
            isDetailProfileCompleted: user.isDetailProfileCompleted,
          }
        });
      } else {
        return res.status(401).json({ error: "잘못된 사용자명 또는 비밀번호입니다." });
      }
    } catch (error) {
      console.error("Simple login error:", error);
      res.status(500).json({ error: "로그인 실패" });
    }
  });

  // Auth routes
  app.post("/api/auth/kakao-login", async (req, res) => {
    try {
      const { accessToken, userInfo } = req.body;
      
      // In a real implementation, you would verify the access token with Kakao API
      // For now, we'll simulate the login process
      
      if (!userInfo || !userInfo.id) {
        return res.status(400).json({ error: "Invalid Kakao user info" });
      }

      // Check if user exists
      let user = await storage.getUserByKakaoId(userInfo.id.toString());
      
      if (!user) {
        // Try to find existing user by email first to avoid duplicate key error
        const email = userInfo.kakao_account?.email || null;
        if (email) {
          try {
            const existingUser = await storage.getUserByEmail(email);
            if (existingUser) {
              user = existingUser;
              // Update kakaoId if needed
              await storage.updateUser(user.id, { kakaoId: userInfo.id.toString() });
            }
          } catch (error) {
            // User doesn't exist by email, continue to create new one
          }
        }
        
        if (!user) {
          // Create new user
          const userData = {
            kakaoId: userInfo.id.toString(),
            email: email,
            name: userInfo.properties?.nickname || `사용자${userInfo.id}`,
            profileImage: userInfo.properties?.profile_image || null,
            userType: "student" as const,
            status: "active" as const,
            isDetailProfileCompleted: false,
          };
          
          user = await storage.createUser(userData);
        }
      }

      // Store user in session
      req.session.user = user;
      
      res.json({ 
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          profileImage: user.profileImage,
          userType: user.userType,
          isDetailProfileCompleted: user.isDetailProfileCompleted,
        }
      });
    } catch (error) {
      console.error("Kakao login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
      // 세션이 없거나 사용자가 없으면 null 반환 (401 에러 대신)
      if (!req.session || !req.session.user) {
        return res.json({ user: null, profile: null });
      }

      const user = await storage.getUser(req.session.user.id);
      if (!user) {
        // 세션에는 있지만 DB에서 사용자를 찾을 수 없으면 세션 정리
        req.session.user = null;
        return res.json({ user: null, profile: null });
      }
      
      const profile = await storage.getUserProfile(user.id);
      
      res.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          profileImage: user.profileImage,
          userType: user.userType,
          isDetailProfileCompleted: user.isDetailProfileCompleted,
          createdAt: user.createdAt,
        },
        profile,
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Failed to get user info" });
    }
  });

  // Profile routes
  app.post("/api/profile/complete", requireAuth, async (req, res) => {
    try {
      const profileData = insertUserProfileSchema.parse({
        ...req.body,
        userId: req.user.id,
      });

      const profile = await storage.createUserProfile(profileData);
      await storage.updateUser(req.user.id, { isDetailProfileCompleted: true });

      res.json({ profile });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid profile data", details: error.errors });
      }
      console.error("Profile completion error:", error);
      res.status(500).json({ error: "Failed to complete profile" });
    }
  });

  app.put("/api/profile", requireAuth, async (req, res) => {
    try {
      const profileData = req.body;
      delete profileData.id;
      delete profileData.userId;
      delete profileData.createdAt;

      const profile = await storage.updateUserProfile(req.user.id, profileData);
      res.json({ profile });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Job Applications endpoints
  app.post("/api/applications", async (req, res) => {
    try {
      const application = await storage.createJobApplication(req.body);
      res.json(application);
    } catch (error) {
      console.error("Error creating application:", error);
      res.status(500).json({ error: "Failed to create application" });
    }
  });

  app.get("/api/applications/my", async (req, res) => {
    try {
      // In a real implementation, get userId from authenticated session
      const userId = req.query.userId as string || "sample-user-id";
      const applications = await storage.getUserJobApplications(userId);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching user applications:", error);
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.get("/api/applications/:id", async (req, res) => {
    try {
      const application = await storage.getJobApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }
      res.json(application);
    } catch (error) {
      console.error("Error fetching application:", error);
      res.status(500).json({ error: "Failed to fetch application" });
    }
  });

  app.put("/api/applications/:id/status", async (req, res) => {
    try {
      const { status, notes } = req.body;
      const application = await storage.updateJobApplicationStatus(req.params.id, status, notes);
      res.json(application);
    } catch (error) {
      console.error("Error updating application status:", error);
      res.status(500).json({ error: "Failed to update application status" });
    }
  });

  // Job posting routes - 통합 채용정보 API
  app.get("/api/jobs", async (req, res) => {
    try {
      const {
        q: keyword = '',
        location = 'all',
        experience = 'all',
        employmentType = 'all',
        sort = 'latest',
        page = '1',
        limit: limitStr = '20'
      } = req.query as Record<string, string>;

      const limit = parseInt(limitStr) || 20;
      const currentPage = parseInt(page) || 1;

      // 외부 포털에서 채용정보 가져오기
      const externalJobs = await jobService.getAllJobs({
        keyword,
        location,
        experience,
        employmentType,
        limit
      });

      // 내부 DB에서도 채용정보 가져오기
      const offset = (currentPage - 1) * Math.max(1, Math.floor(limit / 2));
      const internalJobs = await storage.getJobPostings(Math.max(1, Math.floor(limit / 2)), offset);

      // 내부 DB 채용정보를 외부 포털 형식에 맞게 변환
      const formattedInternalJobs = internalJobs.map(job => ({
        ...job,
        source: 'internal',
        externalUrl: undefined,
        isBookmarked: false,
        isNew: false,
        views: Math.floor(Math.random() * 500) + 50,
        applications: Math.floor(Math.random() * 30) + 5,
        skills: job.skills || [],
        benefits: job.benefits || [],
        requirements: job.requirements || [],
        companyLogo: '🏢',
        postedDate: job.createdAt || new Date().toISOString()
      }));

      // 외부 + 내부 채용정보 결합
      let allJobs = [...externalJobs, ...formattedInternalJobs];

      // 정렬
      switch (sort) {
        case 'salary':
          allJobs.sort((a, b) => {
            const salaryA = (a as any).salary ? parseInt((a as any).salary.replace(/[^0-9]/g, '')) : 0;
            const salaryB = (b as any).salary ? parseInt((b as any).salary.replace(/[^0-9]/g, '')) : 0;
            return salaryB - salaryA;
          });
          break;
        case 'views':
          allJobs.sort((a, b) => (b.views || 0) - (a.views || 0));
          break;
        case 'applications':
          allJobs.sort((a, b) => (b.applications || 0) - (a.applications || 0));
          break;
        case 'deadline':
          allJobs.sort((a, b) => {
            const deadlineA = (a as any).deadline || '9999-12-31';
            const deadlineB = (b as any).deadline || '9999-12-31';
            return new Date(deadlineA).getTime() - new Date(deadlineB).getTime();
          });
          break;
        default: // latest
          allJobs.sort((a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime());
      }

      // 페이지네이션
      const startIndex = (currentPage - 1) * limit;
      const paginatedJobs = allJobs.slice(startIndex, startIndex + limit);

      res.json({ 
        jobs: paginatedJobs,
        total: allJobs.length,
        page: currentPage,
        limit,
        totalPages: Math.ceil(allJobs.length / limit)
      });
    } catch (error) {
      console.error("Get jobs error:", error);
      res.status(500).json({ error: "Failed to get jobs" });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJobPosting(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      res.json({ job });
    } catch (error) {
      console.error("Get job error:", error);
      res.status(500).json({ error: "Failed to get job" });
    }
  });

  app.post("/api/jobs", requireAuth, requireRole(["company", "admin"]), async (req, res) => {
    try {
      const jobData = req.body;
      const job = await storage.createJobPosting(jobData);
      res.json({ job });
    } catch (error) {
      console.error("Create job error:", error);
      res.status(500).json({ error: "Failed to create job" });
    }
  });

  // 실시간 채용정보 업데이트 API
  app.get("/api/jobs/refresh", async (req, res) => {
    try {
      const { source } = req.query;
      let jobs = [];
      
      switch (source) {
        case 'jobkorea':
          jobs = await jobService.getJobKoreaJobs('', 5);
          break;
        case 'wanted':
          jobs = await jobService.getWantedJobs('', 5);
          break;
        case 'saramin':
          jobs = await jobService.getSaraminJobs('', 5);
          break;
        case 'incruit':
          jobs = await jobService.getIncruitJobs('', 5);
          break;
        default:
          jobs = await jobService.getAllJobs({ limit: 10 });
      }
      
      res.json({ jobs, lastUpdated: new Date().toISOString() });
    } catch (error) {
      console.error("Refresh jobs error:", error);
      res.status(500).json({ error: "Failed to refresh jobs" });
    }
  });

  // Community/Posts routes
  app.get("/api/posts", async (req, res) => {
    try {
      const category = req.query.category as string;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const posts = await storage.getPosts(category, limit, offset);
      res.json({ posts });
    } catch (error) {
      console.error("Get posts error:", error);
      res.status(500).json({ error: "Failed to get posts" });
    }
  });

  app.get("/api/posts/:id", async (req, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json({ post });
    } catch (error) {
      console.error("Get post error:", error);
      res.status(500).json({ error: "Failed to get post" });
    }
  });

  app.post("/api/posts", requireAuth, async (req, res) => {
    try {
      const postData = insertPostSchema.parse({
        ...req.body,
        authorId: req.user.id,
      });

      const post = await storage.createPost(postData);
      res.json({ post });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid post data", details: error.errors });
      }
      console.error("Create post error:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  // Counseling routes
  app.get("/api/counseling", requireAuth, async (req, res) => {
    try {
      let requests;
      if (req.user.userType === "teacher") {
        requests = await storage.getCounselingRequests(undefined, req.user.id);
      } else {
        requests = await storage.getCounselingRequests(req.user.id);
      }
      res.json({ requests });
    } catch (error) {
      console.error("Get counseling requests error:", error);
      res.status(500).json({ error: "Failed to get counseling requests" });
    }
  });

  app.post("/api/counseling", requireAuth, requireRole(["student", "graduate"]), async (req, res) => {
    try {
      const requestData = insertCounselingRequestSchema.parse({
        ...req.body,
        studentId: req.user.id,
      });

      const request = await storage.createCounselingRequest(requestData);
      res.json({ request });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      console.error("Create counseling request error:", error);
      res.status(500).json({ error: "Failed to create counseling request" });
    }
  });

  // Education programs routes
  app.get("/api/education-programs", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const programs = await storage.getEducationPrograms(limit, offset);
      res.json({ programs });
    } catch (error) {
      console.error("Get education programs error:", error);
      res.status(500).json({ error: "Failed to get education programs" });
    }
  });

  // Statistics routes (for dashboard)
  app.get("/api/stats", requireAuth, requireRole(["teacher", "admin"]), async (req, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json({ stats });
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ error: "Failed to get stats" });
    }
  });

  // Company routes
  app.get("/api/companies/my", requireAuth, requireRole(["company"]), async (req, res) => {
    try {
      const companies = await storage.getCompaniesByUserId(req.user.id);
      res.json({ companies });
    } catch (error) {
      console.error("Get my companies error:", error);
      res.status(500).json({ error: "Failed to get companies" });
    }
  });

  app.post("/api/companies", requireAuth, requireRole(["company", "admin"]), async (req, res) => {
    try {
      const companyData = {
        ...req.body,
        userId: req.user.userType === "company" ? req.user.id : undefined,
      };
      
      const company = await storage.createCompany(companyData);
      res.json({ company });
    } catch (error) {
      console.error("Create company error:", error);
      res.status(500).json({ error: "Failed to create company" });
    }
  });

  // Graduate Registration routes
  app.post("/api/graduates", async (req, res) => {
    try {
      const graduateData = req.body;
      const registration = await storage.createGraduateRegistration(graduateData);
      res.json({ success: true, registration });
    } catch (error) {
      console.error("Create graduate registration error:", error);
      res.status(500).json({ error: "졸업생 등록에 실패했습니다." });
    }
  });

  app.get("/api/graduates", requireAuth, requireRole(["admin", "teacher"]), async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const registrations = await storage.getGraduateRegistrations(limit, offset);
      res.json({ registrations });
    } catch (error) {
      console.error("Get graduate registrations error:", error);
      res.status(500).json({ error: "졸업생 등록 목록을 가져올 수 없습니다." });
    }
  });

  // Company Registration routes
  app.post("/api/company-registrations", async (req, res) => {
    try {
      const companyData = req.body;
      const registration = await storage.createCompanyRegistration(companyData);
      res.json({ success: true, registration });
    } catch (error) {
      console.error("Create company registration error:", error);
      res.status(500).json({ error: "회사 등록에 실패했습니다." });
    }
  });

  app.get("/api/company-registrations", requireAuth, requireRole(["admin", "teacher"]), async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const registrations = await storage.getCompanyRegistrations(limit, offset);
      res.json({ registrations });
    } catch (error) {
      console.error("Get company registrations error:", error);
      res.status(500).json({ error: "회사 등록 목록을 가져올 수 없습니다." });
    }
  });

  // Success Stories API
  app.get("/api/success-stories", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const isFeatured = req.query.featured === "true" ? true : 
                       req.query.featured === "false" ? false : undefined;
      
      const stories = await storage.getSuccessStories(limit, offset, isFeatured);
      res.json(stories);
    } catch (error) {
      console.error("Error fetching success stories:", error);
      res.status(500).json({ error: "Failed to fetch success stories" });
    }
  });

  app.get("/api/success-stories/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const story = await storage.getSuccessStory(id);
      
      if (!story) {
        return res.status(404).json({ error: "Success story not found" });
      }

      // 조회수 증가
      await storage.incrementSuccessStoryView(id);
      
      res.json(story);
    } catch (error) {
      console.error("Error fetching success story:", error);
      res.status(500).json({ error: "Failed to fetch success story" });
    }
  });

  app.post("/api/success-stories", async (req, res) => {
    try {
      const story = await storage.createSuccessStory(req.body);
      res.status(201).json(story);
    } catch (error) {
      console.error("Error creating success story:", error);
      res.status(500).json({ error: "Failed to create success story" });
    }
  });

  app.put("/api/success-stories/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const story = await storage.updateSuccessStory(id, req.body);
      
      if (!story) {
        return res.status(404).json({ error: "Success story not found" });
      }
      
      res.json(story);
    } catch (error) {
      console.error("Error updating success story:", error);
      res.status(500).json({ error: "Failed to update success story" });
    }
  });

  app.delete("/api/success-stories/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteSuccessStory(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting success story:", error);
      res.status(500).json({ error: "Failed to delete success story" });
    }
  });

  // Success Story Comments API
  app.get("/api/success-stories/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const comments = await storage.getSuccessStoryComments(id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.post("/api/success-stories/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const commentData = {
        ...req.body,
        storyId: id,
      };
      const comment = await storage.createSuccessStoryComment(commentData);
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  const httpServer = createServer(app);
  // Bookmark routes
  app.post('/api/bookmarks', requireAuth, async (req, res) => {
    try {
      const { contentType, contentId, contentTitle, contentUrl } = req.body;
      const userId = req.session.user!.id;

      // Check if already bookmarked
      const isBookmarked = await storage.isBookmarked(userId, contentType, contentId);
      if (isBookmarked) {
        return res.status(400).json({ error: 'Already bookmarked' });
      }

      const bookmark = await storage.createBookmark({
        userId,
        contentType,
        contentId,
        contentTitle: contentTitle || null,
        contentUrl: contentUrl || null,
      });

      // Create notification for bookmark
      await storage.createNotification({
        userId,
        type: 'bookmark',
        title: '북마크 추가',
        message: `${contentTitle || '항목'}이 북마크에 추가되었습니다.`,
        contentType: contentType,
        contentId: contentId,
      });

      res.json(bookmark);
    } catch (error) {
      console.error('Create bookmark error:', error);
      res.status(500).json({ error: 'Failed to create bookmark' });
    }
  });

  app.delete('/api/bookmarks/:id', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteBookmark(id);
      res.json({ message: 'Bookmark deleted' });
    } catch (error) {
      console.error('Delete bookmark error:', error);
      res.status(500).json({ error: 'Failed to delete bookmark' });
    }
  });

  app.get('/api/bookmarks', requireAuth, async (req, res) => {
    try {
      const userId = req.session.user!.id;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const bookmarks = await storage.getUserBookmarks(userId, limit, offset);
      res.json(bookmarks);
    } catch (error) {
      console.error('Get bookmarks error:', error);
      res.status(500).json({ error: 'Failed to get bookmarks' });
    }
  });

  app.get('/api/bookmarks/check/:contentType/:contentId', requireAuth, async (req, res) => {
    try {
      const { contentType, contentId } = req.params;
      const userId = req.session.user!.id;

      const isBookmarked = await storage.isBookmarked(userId, contentType, contentId);
      res.json({ isBookmarked });
    } catch (error) {
      console.error('Check bookmark error:', error);
      res.status(500).json({ error: 'Failed to check bookmark status' });
    }
  });

  // Notification routes
  app.get('/api/notifications', requireAuth, async (req, res) => {
    try {
      const userId = req.session.user!.id;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const notifications = await storage.getUserNotifications(userId, limit, offset);
      res.json(notifications);
    } catch (error) {
      console.error('Get notifications error:', error);
      res.status(500).json({ error: 'Failed to get notifications' });
    }
  });

  app.put('/api/notifications/:id/read', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.markNotificationAsRead(id);
      res.json({ message: 'Notification marked as read' });
    } catch (error) {
      console.error('Mark notification as read error:', error);
      res.status(500).json({ error: 'Failed to mark notification as read' });
    }
  });

  app.put('/api/notifications/read-all', requireAuth, async (req, res) => {
    try {
      const userId = req.session.user!.id;
      await storage.markAllNotificationsAsRead(userId);
      res.json({ message: 'All notifications marked as read' });
    } catch (error) {
      console.error('Mark all notifications as read error:', error);
      res.status(500).json({ error: 'Failed to mark all notifications as read' });
    }
  });

  app.get('/api/notifications/unread-count', requireAuth, async (req, res) => {
    try {
      const userId = req.session.user!.id;
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (error) {
      console.error('Get unread notification count error:', error);
      res.status(500).json({ error: 'Failed to get unread notification count' });
    }
  });

  // Message routes
  app.post('/api/messages', requireAuth, async (req, res) => {
    try {
      const { receiverId, content, subject, messageType } = req.body;
      const senderId = req.session.user!.id;

      const message = await storage.createMessage({
        senderId,
        receiverId,
        content,
        subject: subject || null,
        messageType: messageType || 'direct',
      });

      // Create notification for receiver
      await storage.createNotification({
        userId: receiverId,
        type: 'message',
        title: '새 메시지',
        message: `${req.session.user!.name}님이 메시지를 보냈습니다.`,
        contentType: 'message',
        contentId: message.id,
      });

      res.json(message);
    } catch (error) {
      console.error('Create message error:', error);
      res.status(500).json({ error: 'Failed to create message' });
    }
  });

  app.get('/api/messages', requireAuth, async (req, res) => {
    try {
      const userId = req.session.user!.id;
      const { senderId, receiverId } = req.query;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const messages = await storage.getMessages(
        senderId as string,
        receiverId as string || userId,
        limit,
        offset
      );
      res.json(messages);
    } catch (error) {
      console.error('Get messages error:', error);
      res.status(500).json({ error: 'Failed to get messages' });
    }
  });

  app.get('/api/messages/conversation/:userId', requireAuth, async (req, res) => {
    try {
      const currentUserId = req.session.user!.id;
      const { userId } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const messages = await storage.getConversation(currentUserId, userId, limit, offset);
      res.json(messages);
    } catch (error) {
      console.error('Get conversation error:', error);
      res.status(500).json({ error: 'Failed to get conversation' });
    }
  });

  app.put('/api/messages/:id/read', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.markMessageAsRead(id);
      res.json({ message: 'Message marked as read' });
    } catch (error) {
      console.error('Mark message as read error:', error);
      res.status(500).json({ error: 'Failed to mark message as read' });
    }
  });

  app.get('/api/messages/unread-count', requireAuth, async (req, res) => {
    try {
      const userId = req.session.user!.id;
      const count = await storage.getUnreadMessageCount(userId);
      res.json({ count });
    } catch (error) {
      console.error('Get unread message count error:', error);
      res.status(500).json({ error: 'Failed to get unread message count' });
    }
  });

  // AI Notification System - 오전 10시, 오후 5시 정기 알림
  app.post('/api/admin/send-ai-notifications', requireAuth, async (req, res) => {
    try {
      // Admin 권한 체크
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { notificationType, targetUserTypes, title, content } = req.body;

      // 실제 사용자 목록 가져오기
      const allUsers = await storage.getAllUsers();
      const filteredUsers = allUsers.filter((user: any) => 
        targetUserTypes.includes(user.userType)
      );
      
      // 모든 대상 사용자에게 알림 전송
      const notifications = [];

      for (const user of filteredUsers) {
        try {
          // 사용자가 실제 존재하는지 확인
          const existingUser = await storage.getUser(user.id);
          if (!existingUser) {
            console.warn(`User ${user.id} not found, skipping notification`);
            continue;
          }

          const notification = await storage.createNotification({
            userId: user.id,
            type: 'ai_recommendation',
            title: title || 'AI 맞춤 추천',
            message: content || '새로운 취업 기회와 교육 프로그램을 확인해보세요!',
            contentType: 'system',
            contentId: 'ai-recommendation',
          });
          notifications.push(notification);
        } catch (error) {
          console.error(`Failed to create notification for user ${user.id}:`, error);
          // 개별 사용자 실패는 전체 프로세스를 중단하지 않음
          continue;
        }
      }

      res.json({ 
        message: `${notifications.length}개의 알림을 전송했습니다.`,
        sentCount: notifications.length,
        targetCount: filteredUsers.length
      });
    } catch (error) {
      console.error('Send AI notifications error:', error);
      res.status(500).json({ error: 'Failed to send AI notifications' });
    }
  });

  // Admin Management APIs - 전체 데이터 관리 시스템

  // Get system overview
  app.get('/api/admin/overview', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const overview = await storage.getSystemOverview();
      res.json(overview);
    } catch (error) {
      console.error('Get admin overview error:', error);
      res.status(500).json({ error: 'Failed to get overview' });
    }
  });

  // User management APIs
  app.get('/api/admin/users', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { userType, limit = 50, offset = 0 } = req.query;
      const filter = userType ? { userType: userType as string } : undefined;
      const users = await storage.getAllUsers(filter, parseInt(limit as string), parseInt(offset as string));
      
      res.json({ users });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Failed to get users' });
    }
  });

  // Get users by type for management
  app.get('/api/admin/users/type/:userType', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { userType } = req.params;
      const { limit = 50, offset = 0 } = req.query;
      const users = await storage.getUsersByTypeAdmin(userType, parseInt(limit as string), parseInt(offset as string));
      
      res.json({ users });
    } catch (error) {
      console.error('Get users by type error:', error);
      res.status(500).json({ error: 'Failed to get users by type' });
    }
  });

  // Update user (admin only)
  app.put('/api/admin/users/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { id } = req.params;
      const updatedUser = await storage.updateUser(id, req.body);
      res.json({ user: updatedUser });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ error: 'Failed to update user' });
    }
  });

  // Create user (admin only)
  app.post('/api/admin/users', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const newUser = await storage.createUserAdmin(req.body);
      res.json({ user: newUser });
    } catch (error) {
      console.error('Create user error:', error);
      res.status(500).json({ error: 'Failed to create user' });
    }
  });

  app.delete('/api/admin/users/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      await storage.deleteUserAdmin(req.params.id);
      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ error: 'Failed to delete user' });
    }
  });

  // Company management APIs
  app.get('/api/admin/companies', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { limit = 50, offset = 0 } = req.query;
      const companies = await storage.getAllCompanies(parseInt(limit as string), parseInt(offset as string));
      
      res.json({ companies });
    } catch (error) {
      console.error('Get companies error:', error);
      res.status(500).json({ error: 'Failed to get companies' });
    }
  });

  app.delete('/api/admin/companies/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      await storage.deleteCompany(req.params.id);
      res.json({ message: 'Company deleted successfully' });
    } catch (error) {
      console.error('Delete company error:', error);
      res.status(500).json({ error: 'Failed to delete company' });
    }
  });

  // Job postings management APIs
  app.get('/api/admin/job-postings', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { status, limit = 50, offset = 0 } = req.query;
      const filter = status ? { status: status as string } : undefined;
      const jobPostings = await storage.getAllJobPostings(filter, parseInt(limit as string), parseInt(offset as string));
      
      res.json({ jobPostings });
    } catch (error) {
      console.error('Get job postings error:', error);
      res.status(500).json({ error: 'Failed to get job postings' });
    }
  });

  // Update job posting (admin only)
  app.put('/api/admin/job-postings/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { id } = req.params;
      const updatedJob = await storage.updateJobPosting(id, req.body);
      res.json({ jobPosting: updatedJob });
    } catch (error) {
      console.error('Update job posting error:', error);
      res.status(500).json({ error: 'Failed to update job posting' });
    }
  });

  // Create job posting (admin only)
  app.post('/api/admin/job-postings', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const newJob = await storage.createJobPostingAdmin(req.body);
      res.json({ jobPosting: newJob });
    } catch (error) {
      console.error('Create job posting error:', error);
      res.status(500).json({ error: 'Failed to create job posting' });
    }
  });

  app.delete('/api/admin/job-postings/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      await storage.deleteJobPosting(req.params.id);
      res.json({ message: 'Job posting deleted successfully' });
    } catch (error) {
      console.error('Delete job posting error:', error);
      res.status(500).json({ error: 'Failed to delete job posting' });
    }
  });

  // Posts management APIs
  app.get('/api/admin/posts', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { limit = 50, offset = 0 } = req.query;
      const posts = await storage.getAllPosts(parseInt(limit as string), parseInt(offset as string));
      
      res.json({ posts });
    } catch (error) {
      console.error('Get posts error:', error);
      res.status(500).json({ error: 'Failed to get posts' });
    }
  });

  // Update post (admin only)
  app.put('/api/admin/posts/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { id } = req.params;
      const updatedPost = await storage.updatePost(id, req.body);
      res.json({ post: updatedPost });
    } catch (error) {
      console.error('Update post error:', error);
      res.status(500).json({ error: 'Failed to update post' });
    }
  });

  // Create post (admin only)
  app.post('/api/admin/posts', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const newPost = await storage.createPostAdmin(req.body);
      res.json({ post: newPost });
    } catch (error) {
      console.error('Create post error:', error);
      res.status(500).json({ error: 'Failed to create post' });
    }
  });

  app.delete('/api/admin/posts/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      await storage.deletePost(req.params.id);
      res.json({ message: 'Post deleted successfully' });
    } catch (error) {
      console.error('Delete post error:', error);
      res.status(500).json({ error: 'Failed to delete post' });
    }
  });

  // Success stories management APIs
  app.get('/api/admin/success-stories', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { limit = 50, offset = 0 } = req.query;
      const successStories = await storage.getAllSuccessStories(parseInt(limit as string), parseInt(offset as string));
      
      res.json({ successStories });
    } catch (error) {
      console.error('Get success stories error:', error);
      res.status(500).json({ error: 'Failed to get success stories' });
    }
  });

  // Update success story (admin only)
  app.put('/api/admin/success-stories/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { id } = req.params;
      const updatedStory = await storage.updateSuccessStoryAdmin(id, req.body);
      res.json({ successStory: updatedStory });
    } catch (error) {
      console.error('Update success story error:', error);
      res.status(500).json({ error: 'Failed to update success story' });
    }
  });

  // Create success story (admin only)
  app.post('/api/admin/success-stories', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const newStory = await storage.createSuccessStoryAdmin(req.body);
      res.json({ successStory: newStory });
    } catch (error) {
      console.error('Create success story error:', error);
      res.status(500).json({ error: 'Failed to create success story' });
    }
  });

  app.delete('/api/admin/success-stories/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      await storage.deleteSuccessStoryAdmin(req.params.id);
      res.json({ message: 'Success story deleted successfully' });
    } catch (error) {
      console.error('Delete success story error:', error);
      res.status(500).json({ error: 'Failed to delete success story' });
    }
  });

  // Notifications management APIs
  app.get('/api/admin/all-notifications', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { limit = 100, offset = 0 } = req.query;
      const notifications = await storage.getAllNotifications(parseInt(limit as string), parseInt(offset as string));
      
      res.json({ notifications });
    } catch (error) {
      console.error('Get all notifications error:', error);
      res.status(500).json({ error: 'Failed to get notifications' });
    }
  });

  app.delete('/api/admin/notifications/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      await storage.deleteNotification(req.params.id);
      res.json({ message: 'Notification deleted successfully' });
    } catch (error) {
      console.error('Delete notification error:', error);
      res.status(500).json({ error: 'Failed to delete notification' });
    }
  });

  // Messages management APIs
  app.get('/api/admin/all-messages', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { limit = 100, offset = 0 } = req.query;
      const messages = await storage.getAllMessages(parseInt(limit as string), parseInt(offset as string));
      
      res.json({ messages });
    } catch (error) {
      console.error('Get all messages error:', error);
      res.status(500).json({ error: 'Failed to get messages' });
    }
  });

  app.delete('/api/admin/messages/:id', requireAuth, async (req, res) => {
    try {
      if (req.session.user!.userType !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      await storage.deleteMessage(req.params.id);
      res.json({ message: 'Message deleted successfully' });
    } catch (error) {
      console.error('Delete message error:', error);
      res.status(500).json({ error: 'Failed to delete message' });
    }
  });

  // User profile and networking APIs
  app.get('/api/users/:userId', requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ user });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Failed to get user' });
    }
  });

  app.get('/api/users/:userId/stats', requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
      const stats = {
        postsCount: 0,
        connectionsCount: 0,
        profileViews: 0,
        achievementsCount: 0
      };
      res.json({ stats });
    } catch (error) {
      console.error('Get user stats error:', error);
      res.status(500).json({ error: 'Failed to get user stats' });
    }
  });

  app.get('/api/users/:userId/posts', requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
      const posts = await storage.getPostsByAuthor(userId);
      res.json({ posts });
    } catch (error) {
      console.error('Get user posts error:', error);
      res.status(500).json({ error: 'Failed to get user posts' });
    }
  });

  app.get('/api/users/:userId/connections', requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
      const connections = [];
      res.json({ connections });
    } catch (error) {
      console.error('Get user connections error:', error);
      res.status(500).json({ error: 'Failed to get user connections' });
    }
  });

  app.post('/api/users/:userId/follow', requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
      const followerId = req.session.user!.id;
      // Implement follow logic here
      res.json({ message: 'User followed successfully' });
    } catch (error) {
      console.error('Follow user error:', error);
      res.status(500).json({ error: 'Failed to follow user' });
    }
  });

  app.post('/api/users/:userId/unfollow', requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
      const followerId = req.session.user!.id;
      // Implement unfollow logic here
      res.json({ message: 'User unfollowed successfully' });
    } catch (error) {
      console.error('Unfollow user error:', error);
      res.status(500).json({ error: 'Failed to unfollow user' });
    }
  });

  // Network discovery APIs
  app.get('/api/network/discover', requireAuth, async (req, res) => {
    try {
      const users = await storage.getAllUsers({}, 50, 0);
      res.json({ users });
    } catch (error) {
      console.error('Get discover users error:', error);
      res.status(500).json({ error: 'Failed to get discover users' });
    }
  });

  app.get('/api/network/connections', requireAuth, async (req, res) => {
    try {
      const connections = [];
      res.json({ connections });
    } catch (error) {
      console.error('Get connections error:', error);
      res.status(500).json({ error: 'Failed to get connections' });
    }
  });

  app.get('/api/network/requests', requireAuth, async (req, res) => {
    try {
      const requests = [];
      res.json({ requests });
    } catch (error) {
      console.error('Get connection requests error:', error);
      res.status(500).json({ error: 'Failed to get connection requests' });
    }
  });

  app.get('/api/network/stats', requireAuth, async (req, res) => {
    try {
      const stats = {
        totalConnections: 0,
        pendingRequests: 0,
        mutualConnections: 0,
        profileViews: 0,
        networkGrowthRate: 0
      };
      res.json({ stats });
    } catch (error) {
      console.error('Get network stats error:', error);
      res.status(500).json({ error: 'Failed to get network stats' });
    }
  });

  // Notification Templates Management API
  app.get('/api/admin/notification-templates', (req, res) => {
    const templates = [
      {
        id: '1',
        title: '🌅 오늘의 취업 정보',
        content: '새로운 채용 기회와 맞춤 교육 프로그램을 확인해보세요!',
        type: 'morning_recommendation',
        targetUserTypes: ['student', 'graduate'],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 15
      },
      {
        id: '2',
        title: '🌆 오늘의 요약',
        content: '오늘 업데이트된 채용 정보와 학습 자료를 정리해드립니다.',
        type: 'evening_summary',
        targetUserTypes: ['student', 'graduate'],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 8
      },
      {
        id: '3',
        title: '🚨 긴급 채용 정보',
        content: '마감 임박! 놓치면 안 될 채용 기회를 확인하세요.',
        type: 'urgent_job_alert',
        targetUserTypes: ['graduate'],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 3
      },
      {
        id: '4',
        title: '📚 교육 프로그램 안내',
        content: '새로운 무료 교육과정과 자격증 취득 기회를 놓치지 마세요!',
        type: 'education_update',
        targetUserTypes: ['student'],
        isActive: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 12
      }
    ];
    res.json(templates);
  });

  app.post('/api/admin/notification-templates', (req, res) => {
    const { title, content, type, targetUserTypes, isActive } = req.body;
    
    const newTemplate = {
      id: Date.now().toString(),
      title,
      content,
      type,
      targetUserTypes,
      isActive: isActive !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageCount: 0
    };
    
    res.json({ 
      success: true, 
      message: '알림 템플릿이 생성되었습니다.',
      template: newTemplate 
    });
  });

  app.put('/api/admin/notification-templates/:id', (req, res) => {
    const { id } = req.params;
    const { title, content, type, targetUserTypes, isActive } = req.body;
    
    const updatedTemplate = {
      id,
      title,
      content,
      type,
      targetUserTypes,
      isActive,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageCount: Math.floor(Math.random() * 20)
    };
    
    res.json({ 
      success: true, 
      message: '알림 템플릿이 수정되었습니다.',
      template: updatedTemplate 
    });
  });

  app.delete('/api/admin/notification-templates/:id', (req, res) => {
    const { id } = req.params;
    res.json({ 
      success: true, 
      message: '알림 템플릿이 삭제되었습니다.' 
    });
  });

  app.post('/api/admin/send-notification/:templateId', (req, res) => {
    const { templateId } = req.params;
    
    // 실제로는 여기서 알림을 발송하는 로직이 들어갑니다
    const sentCount = Math.floor(Math.random() * 100) + 50;
    
    res.json({ 
      success: true, 
      message: `${sentCount}명에게 알림이 발송되었습니다.`,
      sentCount
    });
  });

  // Job Application API endpoints
  app.post('/api/applications', requireAuth, requireRole(['student', 'graduate']), async (req, res) => {
    try {
      const applicationData = insertJobApplicationSchema.parse({
        ...req.body,
        userId: req.session.user!.id,
      });
      
      const application = await storage.createJobApplication(applicationData);
      
      // Create notification for user
      await storage.createNotification({
        userId: req.session.user!.id,
        type: 'application',
        title: '지원서 제출 완료',
        message: '지원서가 성공적으로 제출되었습니다.',
        contentType: 'job_application',
        contentId: application.id,
      });
      
      res.json(application);
    } catch (error) {
      console.error('Create application error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid application data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to create application' });
    }
  });

  app.get('/api/applications/my', requireAuth, requireRole(['student', 'graduate']), async (req, res) => {
    try {
      const userId = req.session.user!.id;
      const applications = await storage.getUserJobApplications(userId);
      res.json(applications);
    } catch (error) {
      console.error('Get user applications error:', error);
      res.status(500).json({ error: 'Failed to get applications' });
    }
  });

  app.get('/api/applications/:id', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const application = await storage.getJobApplication(id);
      
      if (!application) {
        return res.status(404).json({ error: 'Application not found' });
      }
      
      // Check access permissions
      const userType = req.session.user!.userType;
      const userId = req.session.user!.id;
      
      if (userType === 'company') {
        // Company can only view applications for their job postings
        const jobPosting = await storage.getJobPosting(application.jobPostingId);
        if (!jobPosting || jobPosting.companyId !== userId) {
          return res.status(403).json({ error: 'Access denied' });
        }
      } else if (application.userId !== userId && !['admin', 'teacher'].includes(userType)) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      res.json(application);
    } catch (error) {
      console.error('Get application error:', error);
      res.status(500).json({ error: 'Failed to get application' });
    }
  });

  app.put('/api/applications/:id/status', requireAuth, requireRole(['company', 'admin']), async (req, res) => {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;
      
      const updatedApplication = await storage.updateJobApplicationStatus(id, status, notes);
      
      // Create notification for applicant
      await storage.createNotification({
        userId: updatedApplication.userId,
        type: 'application_update',
        title: '지원 상태 업데이트',
        message: `지원하신 채용의 상태가 "${status}"(으)로 변경되었습니다.`,
        contentType: 'job_application',
        contentId: id,
      });
      
      res.json(updatedApplication);
    } catch (error) {
      console.error('Update application status error:', error);
      res.status(500).json({ error: 'Failed to update application status' });
    }
  });

  app.get('/api/jobs/:jobId/applications', requireAuth, requireRole(['company', 'admin']), async (req, res) => {
    try {
      const { jobId } = req.params;
      const applications = await storage.getJobPostingApplications(jobId);
      res.json(applications);
    } catch (error) {
      console.error('Get job applications error:', error);
      res.status(500).json({ error: 'Failed to get job applications' });
    }
  });

  return httpServer;
}
