import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { insertUserSchema, insertUserProfileSchema, insertPostSchema, insertCounselingRequestSchema } from "@shared/schema";
import { z } from "zod";

// Extend Express Request type to include user
declare module "express-serve-static-core" {
  interface Request {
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

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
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

  // Job posting routes
  app.get("/api/jobs", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const jobs = await storage.getJobPostings(limit, offset);
      res.json({ jobs });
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

  const httpServer = createServer(app);
  return httpServer;
}
