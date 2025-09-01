import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { insertUserSchema, insertUserProfileSchema, insertPostSchema, insertCounselingRequestSchema } from "@shared/schema";
import { z } from "zod";
import { jobService } from "./services/jobService";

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
        // Create new user
        const userData = {
          kakaoId: userInfo.id.toString(),
          email: userInfo.kakao_account?.email || null,
          name: userInfo.properties?.nickname || `사용자${userInfo.id}`,
          profileImage: userInfo.properties?.profile_image || null,
          userType: "student" as const,
          status: "active" as const,
          isDetailProfileCompleted: false,
        };
        
        user = await storage.createUser(userData);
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
  return httpServer;
}
