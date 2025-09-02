import { 
  users, 
  userProfiles,
  companies,
  jobPostings,
  jobApplications,
  posts,
  counselingRequests,
  educationPrograms,
  successStories,
  successStoryComments,
  bookmarks,
  notifications,
  messages,
  certificateTemplates, 
  certificates, 
  certificateVerifications,
  resumes,
  resumeReviewRequests,
  resumeReviewComments,
  resumeAiReviews,
  type User, 
  type InsertUser,
  type UserProfile,
  type InsertUserProfile,
  type Company,
  type InsertCompany,
  type JobPosting,
  type InsertJobPosting,
  type JobApplication,
  type InsertJobApplication,
  type Post,
  type InsertPost,
  type CounselingRequest,
  type InsertCounselingRequest,
  type SuccessStory,
  type InsertSuccessStory,
  type SuccessStoryComment,
  type InsertSuccessStoryComment,
  type Bookmark,
  type InsertBookmark,
  type Notification,
  type InsertNotification,
  type Message,
  type InsertMessage,
  type CertificateTemplate,
  type InsertCertificateTemplate,
  type Certificate,
  type InsertCertificate,
  type CertificateVerification,
  type InsertCertificateVerification,
  type Resume,
  type InsertResume,
  type ResumeReviewRequest,
  type InsertResumeReviewRequest,
  type ResumeReviewComment,
  type InsertResumeReviewComment,
  type ResumeAiReview,
  type InsertResumeAiReview,
  aiRecommendations,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, sql, and, or } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByKakaoId(kakaoId: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  
  // User profile operations
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile | undefined>;
  
  // Company operations
  getCompany(id: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  getCompaniesByUserId(userId: string): Promise<Company[]>;
  
  // Job postings
  getJobPostings(limit?: number, offset?: number): Promise<JobPosting[]>;
  getJobPosting(id: string): Promise<JobPosting | undefined>;
  createJobPosting(jobPosting: InsertJobPosting): Promise<JobPosting>;
  getJobPostingsByCompany(companyId: string): Promise<JobPosting[]>;
  
  // Job applications
  createJobApplication(application: InsertJobApplication): Promise<JobApplication>;
  getJobApplication(id: string): Promise<JobApplication | undefined>;
  getUserJobApplications(userId: string): Promise<JobApplication[]>;
  getJobPostingApplications(jobPostingId: string): Promise<JobApplication[]>;
  updateJobApplicationStatus(id: string, status: string, notes?: string): Promise<JobApplication>;
  
  // Posts/Community
  getPosts(category?: string, limit?: number, offset?: number): Promise<Post[]>;
  getPost(id: string): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, post: Partial<InsertPost>): Promise<Post | undefined>;
  
  // Counseling
  getCounselingRequests(userId?: string, teacherId?: string): Promise<CounselingRequest[]>;
  createCounselingRequest(request: InsertCounselingRequest): Promise<CounselingRequest>;
  updateCounselingRequest(id: string, request: Partial<InsertCounselingRequest>): Promise<CounselingRequest | undefined>;
  
  // Education Programs
  getEducationPrograms(limit?: number, offset?: number): Promise<any[]>;
  
  // Graduate Registration  
  createGraduateRegistration(data: any): Promise<any>;
  getGraduateRegistrations(limit?: number, offset?: number): Promise<any[]>;
  
  // Company Registration
  createCompanyRegistration(data: any): Promise<any>;
  getCompanyRegistrations(limit?: number, offset?: number): Promise<any[]>;
  
  // Success Stories
  getSuccessStories(limit?: number, offset?: number, isFeatured?: boolean): Promise<SuccessStory[]>;
  getSuccessStory(id: string): Promise<SuccessStory | undefined>;
  createSuccessStory(story: InsertSuccessStory): Promise<SuccessStory>;
  updateSuccessStory(id: string, story: Partial<InsertSuccessStory>): Promise<SuccessStory | undefined>;
  deleteSuccessStory(id: string): Promise<void>;
  incrementSuccessStoryView(id: string): Promise<void>;
  getSuccessStoryComments(storyId: string): Promise<SuccessStoryComment[]>;
  createSuccessStoryComment(comment: InsertSuccessStoryComment): Promise<SuccessStoryComment>;
  
  // Statistics
  getSystemStats(): Promise<{
    totalUsers: number;
    totalStudents: number;
    totalGraduates: number;
    totalCompanies: number;
    totalJobs: number;
    activeJobs: number;
  }>;

  // Bookmarks
  createBookmark(bookmark: InsertBookmark): Promise<Bookmark>;
  deleteBookmark(id: string): Promise<void>;
  getUserBookmarks(userId: string, limit?: number, offset?: number): Promise<Bookmark[]>;
  isBookmarked(userId: string, resourceType: string, resourceId: string): Promise<boolean>;

  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string, limit?: number, offset?: number): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  getUnreadNotificationCount(userId: string): Promise<number>;

  // Messages
  createMessage(message: InsertMessage): Promise<Message>;
  getMessages(senderId?: string, receiverId?: string, limit?: number, offset?: number): Promise<Message[]>;
  getConversation(user1Id: string, user2Id: string, limit?: number, offset?: number): Promise<Message[]>;
  markMessageAsRead(id: string): Promise<void>;
  getUnreadMessageCount(userId: string): Promise<number>;

  // Certificate Templates
  getCertificateTemplates(limit?: number, offset?: number): Promise<CertificateTemplate[]>;
  getCertificateTemplate(id: string): Promise<CertificateTemplate | undefined>;
  createCertificateTemplate(template: InsertCertificateTemplate): Promise<CertificateTemplate>;
  updateCertificateTemplate(id: string, template: Partial<InsertCertificateTemplate>): Promise<CertificateTemplate | undefined>;
  deleteCertificateTemplate(id: string): Promise<void>;

  // Certificates
  getCertificates(recipientId?: string, limit?: number, offset?: number): Promise<Certificate[]>;
  getCertificate(id: string): Promise<Certificate | undefined>;
  getCertificateByNumber(certificateNumber: string): Promise<Certificate | undefined>;
  getCertificateByVerificationCode(verificationCode: string): Promise<Certificate | undefined>;
  createCertificate(certificate: InsertCertificate): Promise<Certificate>;
  updateCertificate(id: string, certificate: Partial<InsertCertificate>): Promise<Certificate | undefined>;
  revokeCertificate(id: string): Promise<void>;

  // Certificate Verification
  createCertificateVerification(verification: InsertCertificateVerification): Promise<CertificateVerification>;
  getCertificateVerifications(certificateId: string): Promise<CertificateVerification[]>;

  // Resume operations
  getResumes(userId?: string, limit?: number, offset?: number): Promise<Resume[]>;
  getResume(id: string): Promise<Resume | undefined>;
  createResume(resume: InsertResume): Promise<Resume>;
  updateResume(id: string, resume: Partial<InsertResume>): Promise<Resume | undefined>;
  deleteResume(id: string): Promise<void>;

  // Resume review request operations
  getResumeReviewRequests(filters?: { studentId?: string, teacherId?: string, status?: string }): Promise<ResumeReviewRequest[]>;
  getResumeReviewRequest(id: string): Promise<ResumeReviewRequest | undefined>;
  createResumeReviewRequest(request: InsertResumeReviewRequest): Promise<ResumeReviewRequest>;
  updateResumeReviewRequest(id: string, request: Partial<InsertResumeReviewRequest>): Promise<ResumeReviewRequest | undefined>;
  assignTeacherToRequest(requestId: string, teacherId: string): Promise<ResumeReviewRequest | undefined>;

  // Resume review comment operations
  getResumeReviewComments(requestId: string): Promise<ResumeReviewComment[]>;
  createResumeReviewComment(comment: InsertResumeReviewComment): Promise<ResumeReviewComment>;
  updateResumeReviewComment(id: string, comment: Partial<InsertResumeReviewComment>): Promise<ResumeReviewComment | undefined>;

  // Resume AI review operations
  getResumeAiReviews(resumeId?: string, userId?: string): Promise<ResumeAiReview[]>;
  getResumeAiReview(id: string): Promise<ResumeAiReview | undefined>;
  createResumeAiReview(review: InsertResumeAiReview): Promise<ResumeAiReview>;

  // AI recommendation operations
  getAiRecommendations(filters: { userId: string; type?: string }, limit?: number, offset?: number): Promise<any[]>;
  getAiRecommendation(id: string): Promise<any>;
  createAiRecommendation(data: { userId: string; type: string; recommendations: string; reasoning: string; confidence: number; basedOnResumeId?: string }): Promise<any>;
  updateAiRecommendation(id: string, data: { userFeedback?: string }): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByKakaoId(kakaoId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.kakaoId, kakaoId));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({ ...user, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  // User profile operations
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db.insert(userProfiles).values(profile).returning();
    return newProfile;
  }

  async updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile | undefined> {
    const [updatedProfile] = await db
      .update(userProfiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updatedProfile;
  }

  // Company operations
  async getCompany(id: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company;
  }

  async createCompany(company: InsertCompany): Promise<Company> {
    const [newCompany] = await db.insert(companies).values(company).returning();
    return newCompany;
  }

  async getCompaniesByUserId(userId: string): Promise<Company[]> {
    return await db.select().from(companies).where(eq(companies.userId, userId));
  }

  // Job postings
  async getJobPostings(limit: number = 20, offset: number = 0): Promise<JobPosting[]> {
    return await db
      .select()
      .from(jobPostings)
      .orderBy(desc(jobPostings.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getJobPosting(id: string): Promise<JobPosting | undefined> {
    const [jobPosting] = await db.select().from(jobPostings).where(eq(jobPostings.id, id));
    return jobPosting;
  }

  async createJobPosting(jobPosting: InsertJobPosting): Promise<JobPosting> {
    const [newJobPosting] = await db.insert(jobPostings).values(jobPosting).returning();
    return newJobPosting;
  }

  async getJobPostingsByCompany(companyId: string): Promise<JobPosting[]> {
    return await db.select().from(jobPostings).where(eq(jobPostings.companyId, companyId));
  }

  // Posts/Community
  async getPosts(category?: string, limit: number = 20, offset: number = 0): Promise<Post[]> {
    const query = db
      .select()
      .from(posts)
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    if (category) {
      return await query.where(eq(posts.category, category));
    }
    return await query;
  }

  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async updatePost(id: string, post: Partial<InsertPost>): Promise<Post | undefined> {
    const [updatedPost] = await db
      .update(posts)
      .set({ ...post, updatedAt: new Date() })
      .where(eq(posts.id, id))
      .returning();
    return updatedPost;
  }

  // Counseling
  async getCounselingRequests(userId?: string, teacherId?: string): Promise<CounselingRequest[]> {
    let query = db.select().from(counselingRequests).orderBy(desc(counselingRequests.createdAt));
    
    if (userId) {
      query = query.where(eq(counselingRequests.studentId, userId)) as any;
    } else if (teacherId) {
      query = query.where(eq(counselingRequests.teacherId, teacherId)) as any;
    }
    
    return await query;
  }

  async createCounselingRequest(request: InsertCounselingRequest): Promise<CounselingRequest> {
    const [newRequest] = await db.insert(counselingRequests).values(request).returning();
    return newRequest;
  }

  async updateCounselingRequest(id: string, request: Partial<InsertCounselingRequest>): Promise<CounselingRequest | undefined> {
    const [updatedRequest] = await db
      .update(counselingRequests)
      .set({ ...request, updatedAt: new Date() })
      .where(eq(counselingRequests.id, id))
      .returning();
    return updatedRequest;
  }

  // Education Programs
  async getEducationPrograms(limit: number = 20, offset: number = 0): Promise<any[]> {
    return await db
      .select()
      .from(educationPrograms)
      .where(eq(educationPrograms.isActive, true))
      .orderBy(desc(educationPrograms.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Statistics
  async getSystemStats(): Promise<{
    totalUsers: number;
    totalStudents: number;
    totalGraduates: number;
    totalCompanies: number;
    totalJobs: number;
    activeJobs: number;
  }> {
    const [userStats] = await db
      .select({ 
        total: count(),
        students: count(sql`CASE WHEN user_type = 'student' THEN 1 END`),
        graduates: count(sql`CASE WHEN user_type = 'graduate' THEN 1 END`)
      })
      .from(users);

    const [companyStats] = await db.select({ total: count() }).from(companies);
    const [jobStats] = await db
      .select({ 
        total: count(),
        active: count(sql`CASE WHEN status = 'active' THEN 1 END`)
      })
      .from(jobPostings);

    return {
      totalUsers: userStats.total,
      totalStudents: userStats.students,
      totalGraduates: userStats.graduates,
      totalCompanies: companyStats.total,
      totalJobs: jobStats.total,
      activeJobs: jobStats.active
    };
  }

  // Graduate Registration
  async createGraduateRegistration(data: any): Promise<any> {
    // TODO: Implement with actual database table when ready
    const registrationData = {
      id: `grad-${Date.now()}`,
      ...data,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // For now, just log and return - replace with actual DB insert
    console.log('Graduate registration created:', registrationData);
    return registrationData;
  }

  async getGraduateRegistrations(limit: number = 50, offset: number = 0): Promise<any[]> {
    // Return mock data for now
    return [
      {
        id: 'grad-1',
        name: '김철수',
        email: 'kim@example.com',
        phone: '010-1234-5678',
        graduationYear: '2020',
        department: '전자과',
        currentCompany: '삼성전자',
        currentPosition: '개발자',
        status: 'approved',
        createdAt: new Date('2024-09-01')
      }
    ];
  }

  // Company Registration  
  async createCompanyRegistration(data: any): Promise<any> {
    // TODO: Implement with actual database table when ready
    const registrationData = {
      id: `comp-${Date.now()}`,
      ...data,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // For now, just log and return - replace with actual DB insert
    console.log('Company registration created:', registrationData);
    return registrationData;
  }

  async getCompanyRegistrations(limit: number = 50, offset: number = 0): Promise<any[]> {
    // Return mock data for now
    return [
      {
        id: 'comp-1',
        name: '테크스타트업',
        industry: 'IT/소프트웨어',
        contactEmail: 'hr@techstartup.com',
        contactPhone: '02-1234-5678',
        contactPerson: '이영희',
        address: '서울시 강남구',
        status: 'approved',
        createdAt: new Date('2024-09-05')
      }
    ];
  }

  // Success Story operations
  async getSuccessStories(limit: number = 20, offset: number = 0, isFeatured?: boolean): Promise<SuccessStory[]> {
    let query = db.select().from(successStories)
      .orderBy(desc(successStories.createdAt))
      .limit(limit)
      .offset(offset);
      
    if (isFeatured !== undefined) {
      return await db.select().from(successStories)
        .where(eq(successStories.isFeatured, isFeatured))
        .orderBy(desc(successStories.createdAt))
        .limit(limit)
        .offset(offset);
    }
    
    return await db.select().from(successStories)
      .orderBy(desc(successStories.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getSuccessStory(id: string): Promise<SuccessStory | undefined> {
    const [story] = await db.select().from(successStories).where(eq(successStories.id, id));
    return story;
  }

  async createSuccessStory(story: InsertSuccessStory): Promise<SuccessStory> {
    const [newStory] = await db.insert(successStories).values(story).returning();
    return newStory;
  }

  async updateSuccessStory(id: string, story: Partial<InsertSuccessStory>): Promise<SuccessStory | undefined> {
    const [updatedStory] = await db
      .update(successStories)
      .set({ ...story, updatedAt: new Date() })
      .where(eq(successStories.id, id))
      .returning();
    return updatedStory;
  }

  async incrementSuccessStoryView(id: string): Promise<void> {
    await db
      .update(successStories)
      .set({ viewCount: sql`${successStories.viewCount} + 1` })
      .where(eq(successStories.id, id));
  }

  async getSuccessStoryComments(storyId: string): Promise<SuccessStoryComment[]> {
    return await db.select()
      .from(successStoryComments)
      .where(eq(successStoryComments.storyId, storyId))
      .orderBy(successStoryComments.createdAt);
  }

  async createSuccessStoryComment(comment: InsertSuccessStoryComment): Promise<SuccessStoryComment> {
    const [newComment] = await db.insert(successStoryComments).values(comment).returning();
    return newComment;
  }

  // Bookmark operations
  async createBookmark(bookmark: InsertBookmark): Promise<Bookmark> {
    const [newBookmark] = await db.insert(bookmarks).values(bookmark).returning();
    return newBookmark;
  }

  async deleteBookmark(id: string): Promise<void> {
    await db.delete(bookmarks).where(eq(bookmarks.id, id));
  }

  async getUserBookmarks(userId: string, limit: number = 20, offset: number = 0): Promise<Bookmark[]> {
    return await db.select()
      .from(bookmarks)
      .where(eq(bookmarks.userId, userId))
      .orderBy(desc(bookmarks.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async isBookmarked(userId: string, contentType: string, contentId: string): Promise<boolean> {
    const [bookmark] = await db.select({ id: bookmarks.id })
      .from(bookmarks)
      .where(
        and(
          eq(bookmarks.userId, userId),
          eq(bookmarks.contentType, contentType),
          eq(bookmarks.contentId, contentId)
        )
      );
    return !!bookmark;
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async getUserNotifications(userId: string, limit: number = 20, offset: number = 0): Promise<Notification[]> {
    return await db.select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.isRead, false)
        )
      );
    return result[0]?.count || 0;
  }

  // Message operations
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async getMessages(senderId?: string, receiverId?: string, limit: number = 20, offset: number = 0): Promise<Message[]> {
    if (senderId && receiverId) {
      return await db.select().from(messages)
        .where(
          or(
            and(eq(messages.senderId, senderId), eq(messages.receiverId, receiverId)),
            and(eq(messages.senderId, receiverId), eq(messages.receiverId, senderId))
          )
        )
        .orderBy(desc(messages.createdAt))
        .limit(limit)
        .offset(offset);
    } else if (senderId) {
      return await db.select().from(messages)
        .where(eq(messages.senderId, senderId))
        .orderBy(desc(messages.createdAt))
        .limit(limit)
        .offset(offset);
    } else if (receiverId) {
      return await db.select().from(messages)
        .where(eq(messages.receiverId, receiverId))
        .orderBy(desc(messages.createdAt))
        .limit(limit)
        .offset(offset);
    }

    return await db.select().from(messages)
      .orderBy(desc(messages.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getConversation(user1Id: string, user2Id: string, limit: number = 50, offset: number = 0): Promise<Message[]> {
    return await db.select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, user1Id), eq(messages.receiverId, user2Id)),
          and(eq(messages.senderId, user2Id), eq(messages.receiverId, user1Id))
        )
      )
      .orderBy(messages.createdAt)
      .limit(limit)
      .offset(offset);
  }

  async markMessageAsRead(id: string): Promise<void> {
    await db.update(messages)
      .set({ isRead: true })
      .where(eq(messages.id, id));
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(messages)
      .where(
        and(
          eq(messages.receiverId, userId),
          eq(messages.isRead, false)
        )
      );
    return result[0]?.count || 0;
  }

  // Admin-only comprehensive management methods
  
  // Get all users with filters and pagination
  async getAllUsers(filter?: { userType?: string }, limit: number = 50, offset: number = 0): Promise<User[]> {
    let query = db.select().from(users)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);
    
    if (filter?.userType) {
      // Apply userType filter if provided
      const filteredUsers = await db.select().from(users);
      return filteredUsers
        .filter(user => user.userType === filter.userType)
        .slice(offset, offset + limit);
    }
    
    return await query;
  }

  // Get users by type for management
  async getUsersByTypeAdmin(userType: string, limit: number = 50, offset: number = 0): Promise<User[]> {
    return await db.select().from(users)
      .where(eq(users.userType, userType as any))
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Create user (admin only)
  async createUserAdmin(userData: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(userData).returning();
    return newUser;
  }

  // Delete user (admin only) 
  async deleteUserAdmin(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  // Get user by type for admin
  async getUsersByTypes(userTypes: string[]): Promise<User[]> {
    const usersData = await db.select().from(users);
    return usersData.filter(user => userTypes.includes(user.userType));
  }

  // Get all companies with management data
  async getAllCompanies(limit: number = 50, offset: number = 0): Promise<Company[]> {
    return await db.select().from(companies)
      .orderBy(desc(companies.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Delete company (admin only)
  async deleteCompany(id: string): Promise<void> {
    await db.delete(companies).where(eq(companies.id, id));
  }

  // Get all job postings with filters
  async getAllJobPostings(filter?: { status?: string }, limit: number = 50, offset: number = 0): Promise<JobPosting[]> {
    let allJobs = await db.select().from(jobPostings)
      .orderBy(desc(jobPostings.createdAt));
    
    if (filter?.status) {
      allJobs = allJobs.filter(job => job.status === filter.status);
    }
    
    return allJobs.slice(offset, offset + limit);
  }

  // Update job posting (admin only)
  async updateJobPosting(id: string, jobData: Partial<InsertJobPosting>): Promise<JobPosting | undefined> {
    const [updatedJob] = await db
      .update(jobPostings)
      .set({ ...jobData, updatedAt: new Date() })
      .where(eq(jobPostings.id, id))
      .returning();
    return updatedJob;
  }

  // Create job posting (admin only)
  async createJobPostingAdmin(jobData: InsertJobPosting): Promise<JobPosting> {
    const [newJob] = await db.insert(jobPostings).values(jobData).returning();
    return newJob;
  }

  // Get posts by author
  async getPostsByAuthor(authorId: string, limit: number = 50, offset: number = 0): Promise<Post[]> {
    return await db.select().from(posts)
      .where(eq(posts.authorId, authorId))
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Delete job posting (admin only)
  async deleteJobPosting(id: string): Promise<void> {
    await db.delete(jobPostings).where(eq(jobPostings.id, id));
  }

  // Get all posts with management data
  async getAllPosts(limit: number = 50, offset: number = 0): Promise<Post[]> {
    return await db.select().from(posts)
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Delete post (admin only)
  async deletePost(id: string): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
  }


  // Update post (admin only)
  async updatePost(id: string, postData: Partial<InsertPost>): Promise<Post | undefined> {
    const [updatedPost] = await db
      .update(posts)
      .set({ ...postData, updatedAt: new Date() })
      .where(eq(posts.id, id))
      .returning();
    return updatedPost;
  }

  // Create post (admin only)
  async createPostAdmin(postData: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(postData).returning();
    return newPost;
  }

  // Get all success stories for admin
  async getAllSuccessStories(limit: number = 50, offset: number = 0): Promise<SuccessStory[]> {
    return await db.select().from(successStories)
      .orderBy(desc(successStories.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Update success story (admin only)
  async updateSuccessStoryAdmin(id: string, storyData: Partial<InsertSuccessStory>): Promise<SuccessStory | undefined> {
    const [updatedStory] = await db
      .update(successStories)
      .set({ ...storyData, updatedAt: new Date() })
      .where(eq(successStories.id, id))
      .returning();
    return updatedStory;
  }

  // Create success story (admin only)
  async createSuccessStoryAdmin(storyData: InsertSuccessStory): Promise<SuccessStory> {
    const [newStory] = await db.insert(successStories).values(storyData).returning();
    return newStory;
  }

  // Delete success story
  async deleteSuccessStory(id: string): Promise<void> {
    await db.delete(successStories).where(eq(successStories.id, id));
  }

  // Delete success story (admin only) - alias for consistency
  async deleteSuccessStoryAdmin(id: string): Promise<void> {
    await this.deleteSuccessStory(id);
  }


  // Get all notifications for admin management
  async getAllNotifications(limit: number = 100, offset: number = 0): Promise<Notification[]> {
    return await db.select().from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Delete notification (admin only)
  async deleteNotification(id: string): Promise<void> {
    await db.delete(notifications).where(eq(notifications.id, id));
  }

  // Get all messages for admin management
  async getAllMessages(limit: number = 100, offset: number = 0): Promise<Message[]> {
    return await db.select().from(messages)
      .orderBy(desc(messages.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Delete message (admin only)
  async deleteMessage(id: string): Promise<void> {
    await db.delete(messages).where(eq(messages.id, id));
  }

  // Get comprehensive system overview
  async getSystemOverview(): Promise<{
    stats: any;
    recentActivity: any[];
    systemAlerts: any[];
    topUsers: any[];
  }> {
    const stats = await this.getSystemStats();
    
    // Recent activity
    const recentPosts = await db.select({
      id: posts.id,
      title: posts.title,
      createdAt: sql<Date>`COALESCE(${posts.createdAt}, NOW())`,
      type: sql<string>`'post'`
    }).from(posts).orderBy(desc(posts.createdAt)).limit(5);

    const recentJobs = await db.select({
      id: jobPostings.id,
      title: jobPostings.title,
      createdAt: sql<Date>`COALESCE(${jobPostings.createdAt}, NOW())`,
      type: sql<string>`'job'`
    }).from(jobPostings).orderBy(desc(jobPostings.createdAt)).limit(5);

    const recentActivity = [...recentPosts, ...recentJobs]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);

    // System alerts (sample data)
    const systemAlerts = [
      {
        id: 'alert-1',
        type: 'warning',
        message: '데이터베이스 연결 지연 감지',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
      },
      {
        id: 'alert-2',
        type: 'info',
        message: '일일 백업 완료',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000)
      }
    ];

    // Top active users
    const topUsers = await db.select({
      id: users.id,
      name: users.name,
      userType: users.userType,
      email: users.email
    }).from(users).limit(10);

    return {
      stats,
      recentActivity,
      systemAlerts,
      topUsers
    };
  }

  // Job application operations
  async createJobApplication(application: InsertJobApplication): Promise<JobApplication> {
    const [newApplication] = await db
      .insert(jobApplications)
      .values(application)
      .returning();
    return newApplication;
  }

  async getJobApplication(id: string): Promise<JobApplication | undefined> {
    const [application] = await db
      .select()
      .from(jobApplications)
      .where(eq(jobApplications.id, id));
    return application;
  }

  async getUserJobApplications(userId: string): Promise<JobApplication[]> {
    return await db
      .select()
      .from(jobApplications)
      .where(eq(jobApplications.userId, userId))
      .orderBy(desc(jobApplications.appliedAt));
  }

  async getJobPostingApplications(jobPostingId: string): Promise<JobApplication[]> {
    return await db
      .select()
      .from(jobApplications)
      .where(eq(jobApplications.jobPostingId, jobPostingId))
      .orderBy(desc(jobApplications.appliedAt));
  }

  async updateJobApplicationStatus(id: string, status: string, notes?: string): Promise<JobApplication> {
    const updateData: any = {
      status,
      lastStatusChangeAt: new Date(),
      updatedAt: new Date(),
    };
    
    if (notes) {
      updateData.employerNotes = notes;
    }

    const [updatedApplication] = await db
      .update(jobApplications)
      .set(updateData)
      .where(eq(jobApplications.id, id))
      .returning();
    
    return updatedApplication;
  }

  // Certificate Template operations
  async getCertificateTemplates(limit: number = 100, offset: number = 0): Promise<CertificateTemplate[]> {
    return await db
      .select()
      .from(certificateTemplates)
      .where(eq(certificateTemplates.isActive, true))
      .orderBy(desc(certificateTemplates.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getCertificateTemplate(id: string): Promise<CertificateTemplate | undefined> {
    const [template] = await db
      .select()
      .from(certificateTemplates)
      .where(eq(certificateTemplates.id, id));
    return template;
  }

  async createCertificateTemplate(template: InsertCertificateTemplate): Promise<CertificateTemplate> {
    const [newTemplate] = await db
      .insert(certificateTemplates)
      .values(template)
      .returning();
    return newTemplate;
  }

  async updateCertificateTemplate(id: string, template: Partial<InsertCertificateTemplate>): Promise<CertificateTemplate | undefined> {
    const [updatedTemplate] = await db
      .update(certificateTemplates)
      .set({ ...template, updatedAt: new Date() })
      .where(eq(certificateTemplates.id, id))
      .returning();
    return updatedTemplate;
  }

  async deleteCertificateTemplate(id: string): Promise<void> {
    await db
      .update(certificateTemplates)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(certificateTemplates.id, id));
  }

  // Certificate operations
  async getCertificates(recipientId?: string, limit: number = 100, offset: number = 0): Promise<Certificate[]> {
    const query = db.select().from(certificates);
    
    if (recipientId) {
      query.where(eq(certificates.recipientId, recipientId));
    }
    
    return await query
      .orderBy(desc(certificates.issueDate))
      .limit(limit)
      .offset(offset);
  }

  async getCertificate(id: string): Promise<Certificate | undefined> {
    const [certificate] = await db
      .select()
      .from(certificates)
      .where(eq(certificates.id, id));
    return certificate;
  }

  async getCertificateByNumber(certificateNumber: string): Promise<Certificate | undefined> {
    const [certificate] = await db
      .select()
      .from(certificates)
      .where(eq(certificates.certificateNumber, certificateNumber));
    return certificate;
  }

  async getCertificateByVerificationCode(verificationCode: string): Promise<Certificate | undefined> {
    const [certificate] = await db
      .select()
      .from(certificates)
      .where(eq(certificates.verificationCode, verificationCode));
    return certificate;
  }

  async createCertificate(certificate: InsertCertificate): Promise<Certificate> {
    const [newCertificate] = await db
      .insert(certificates)
      .values(certificate)
      .returning();
    return newCertificate;
  }

  async updateCertificate(id: string, certificate: Partial<InsertCertificate>): Promise<Certificate | undefined> {
    const [updatedCertificate] = await db
      .update(certificates)
      .set({ ...certificate, updatedAt: new Date() })
      .where(eq(certificates.id, id))
      .returning();
    return updatedCertificate;
  }

  async revokeCertificate(id: string): Promise<void> {
    await db
      .update(certificates)
      .set({ status: 'revoked', updatedAt: new Date() })
      .where(eq(certificates.id, id));
  }

  // Certificate Verification operations
  async createCertificateVerification(verification: InsertCertificateVerification): Promise<CertificateVerification> {
    const [newVerification] = await db
      .insert(certificateVerifications)
      .values(verification)
      .returning();
    return newVerification;
  }

  async getCertificateVerifications(certificateId: string): Promise<CertificateVerification[]> {
    return await db
      .select()
      .from(certificateVerifications)
      .where(eq(certificateVerifications.certificateId, certificateId))
      .orderBy(desc(certificateVerifications.verifiedAt));
  }

  // Resume operations
  async getResumes(userId?: string, limit: number = 100, offset: number = 0): Promise<Resume[]> {
    const query = db.select().from(resumes);
    
    if (userId) {
      query.where(eq(resumes.userId, userId));
    }
    
    return await query
      .orderBy(desc(resumes.updatedAt))
      .limit(limit)
      .offset(offset);
  }

  async getResume(id: string): Promise<Resume | undefined> {
    const [resume] = await db
      .select()
      .from(resumes)
      .where(eq(resumes.id, id));
    return resume;
  }

  async createResume(resume: InsertResume): Promise<Resume> {
    const [newResume] = await db
      .insert(resumes)
      .values(resume)
      .returning();
    return newResume;
  }

  async updateResume(id: string, resume: Partial<InsertResume>): Promise<Resume | undefined> {
    const [updatedResume] = await db
      .update(resumes)
      .set({ ...resume, updatedAt: new Date() })
      .where(eq(resumes.id, id))
      .returning();
    return updatedResume;
  }

  async deleteResume(id: string): Promise<void> {
    await db.delete(resumes).where(eq(resumes.id, id));
  }

  // Resume review request operations
  async getResumeReviewRequests(filters?: { studentId?: string, teacherId?: string, status?: string }): Promise<ResumeReviewRequest[]> {
    let query = db.select().from(resumeReviewRequests);
    
    const conditions = [];
    if (filters?.studentId) {
      conditions.push(eq(resumeReviewRequests.studentId, filters.studentId));
    }
    if (filters?.teacherId) {
      conditions.push(eq(resumeReviewRequests.teacherId, filters.teacherId));
    }
    if (filters?.status) {
      conditions.push(eq(resumeReviewRequests.status, filters.status));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(resumeReviewRequests.createdAt));
  }

  async getResumeReviewRequest(id: string): Promise<ResumeReviewRequest | undefined> {
    const [request] = await db
      .select()
      .from(resumeReviewRequests)
      .where(eq(resumeReviewRequests.id, id));
    return request;
  }

  async createResumeReviewRequest(request: InsertResumeReviewRequest): Promise<ResumeReviewRequest> {
    const [newRequest] = await db
      .insert(resumeReviewRequests)
      .values(request)
      .returning();
    return newRequest;
  }

  async updateResumeReviewRequest(id: string, request: Partial<InsertResumeReviewRequest>): Promise<ResumeReviewRequest | undefined> {
    const [updatedRequest] = await db
      .update(resumeReviewRequests)
      .set({ ...request, updatedAt: new Date() })
      .where(eq(resumeReviewRequests.id, id))
      .returning();
    return updatedRequest;
  }

  async assignTeacherToRequest(requestId: string, teacherId: string): Promise<ResumeReviewRequest | undefined> {
    const [updatedRequest] = await db
      .update(resumeReviewRequests)
      .set({ 
        teacherId, 
        status: 'assigned',
        updatedAt: new Date() 
      })
      .where(eq(resumeReviewRequests.id, requestId))
      .returning();
    return updatedRequest;
  }

  // Resume review comment operations
  async getResumeReviewComments(requestId: string): Promise<ResumeReviewComment[]> {
    return await db
      .select()
      .from(resumeReviewComments)
      .where(eq(resumeReviewComments.requestId, requestId))
      .orderBy(resumeReviewComments.createdAt);
  }

  async createResumeReviewComment(comment: InsertResumeReviewComment): Promise<ResumeReviewComment> {
    const [newComment] = await db
      .insert(resumeReviewComments)
      .values(comment)
      .returning();
    return newComment;
  }

  async updateResumeReviewComment(id: string, comment: Partial<InsertResumeReviewComment>): Promise<ResumeReviewComment | undefined> {
    const [updatedComment] = await db
      .update(resumeReviewComments)
      .set({ ...comment, updatedAt: new Date() })
      .where(eq(resumeReviewComments.id, id))
      .returning();
    return updatedComment;
  }

  // Resume AI review operations
  async getResumeAiReviews(resumeId?: string, userId?: string): Promise<ResumeAiReview[]> {
    let query = db.select().from(resumeAiReviews);
    
    const conditions = [];
    if (resumeId) {
      conditions.push(eq(resumeAiReviews.resumeId, resumeId));
    }
    if (userId) {
      conditions.push(eq(resumeAiReviews.userId, userId));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(resumeAiReviews.createdAt));
  }

  async getResumeAiReview(id: string): Promise<ResumeAiReview | undefined> {
    const [review] = await db
      .select()
      .from(resumeAiReviews)
      .where(eq(resumeAiReviews.id, id));
    return review;
  }

  async createResumeAiReview(review: InsertResumeAiReview): Promise<ResumeAiReview> {
    const [newReview] = await db
      .insert(resumeAiReviews)
      .values(review)
      .returning();
    return newReview;
  }

  // ===== AI Recommendations =====
  async getAiRecommendations(filters: { userId: string; type?: string }, limit: number = 10, offset: number = 0) {
    let query = db.select().from(aiRecommendations).where(eq(aiRecommendations.userId, filters.userId));
    
    if (filters.type) {
      query = query.where(eq(aiRecommendations.type, filters.type));
    }
    
    return await query.orderBy(desc(aiRecommendations.createdAt)).limit(limit).offset(offset);
  }

  async getAiRecommendation(id: string) {
    const [recommendation] = await db.select().from(aiRecommendations).where(eq(aiRecommendations.id, id));
    return recommendation;
  }

  async createAiRecommendation(data: {
    userId: string;
    type: string;
    recommendations: string;
    reasoning: string;
    confidence: number;
    basedOnResumeId?: string;
  }) {
    const [recommendation] = await db.insert(aiRecommendations).values({
      userId: data.userId,
      type: data.type,
      recommendations: data.recommendations,
      reasoning: data.reasoning,
      confidence: data.confidence.toString(),
      basedOnResumeId: data.basedOnResumeId,
    }).returning();
    return recommendation;
  }

  async updateAiRecommendation(id: string, data: { userFeedback?: string }) {
    const [recommendation] = await db.update(aiRecommendations)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(aiRecommendations.id, id))
      .returning();
    return recommendation;
  }
}

export const storage = new DatabaseStorage();
