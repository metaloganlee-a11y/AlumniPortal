import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";
import { 
  pgTable, 
  text, 
  varchar, 
  timestamp, 
  integer, 
  boolean, 
  jsonb,
  decimal,
  date,
  pgEnum
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userTypeEnum = pgEnum("user_type", ["student", "graduate", "teacher", "company", "admin"]);
export const userStatusEnum = pgEnum("user_status", ["active", "inactive", "pending", "suspended"]);
export const postStatusEnum = pgEnum("post_status", ["draft", "published", "archived", "deleted"]);
export const counselingStatusEnum = pgEnum("counseling_status", ["requested", "scheduled", "completed", "cancelled"]);
export const jobStatusEnum = pgEnum("job_status", ["active", "inactive", "filled", "expired"]);
export const certificateStatusEnum = pgEnum("certificate_status", ["issued", "revoked", "expired"]);
export const certificateTypeEnum = pgEnum("certificate_type", ["course_completion", "event_attendance", "skill_certification", "achievement", "custom"]);

// 사용자 및 인증
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  kakaoId: varchar("kakao_id").unique(),
  email: varchar("email").unique(),
  name: varchar("name"),
  profileImage: varchar("profile_image"),
  phone: varchar("phone"),
  userType: userTypeEnum("user_type").notNull().default("student"),
  status: userStatusEnum("status").notNull().default("active"),
  isDetailProfileCompleted: boolean("is_detail_profile_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  // 학생/졸업생 정보
  studentId: varchar("student_id"),
  graduationYear: integer("graduation_year"),
  major: varchar("major"),
  currentStatus: varchar("current_status"), // "재학중", "졸업", "취업", "진학" 등
  // 개인 정보
  address: text("address"),
  birthDate: date("birth_date"),
  gender: varchar("gender", { length: 10 }),
  // 경력 정보
  currentCompany: varchar("current_company"),
  currentPosition: varchar("current_position"),
  workExperience: jsonb("work_experience"), // 경력 사항들
  skills: jsonb("skills"), // 보유 기술
  certifications: jsonb("certifications"), // 자격증
  // 추가 정보
  bio: text("bio"),
  interests: jsonb("interests"),
  goals: text("goals"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 학교 및 교사 정보
export const schools = pgTable("schools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  address: text("address"),
  phone: varchar("phone"),
  principalName: varchar("principal_name"),
  establishedYear: integer("established_year"),
  website: varchar("website"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const teachers = pgTable("teachers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  schoolId: varchar("school_id").references(() => schools.id),
  employeeId: varchar("employee_id"),
  department: varchar("department"),
  position: varchar("position"),
  specialization: varchar("specialization"),
  officeLocation: varchar("office_location"),
  officeHours: varchar("office_hours"),
  createdAt: timestamp("created_at").defaultNow(),
});

// 기업 정보
export const companies = pgTable("companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  name: varchar("name").notNull(),
  businessNumber: varchar("business_number"),
  industry: varchar("industry"),
  employeeCount: integer("employee_count"),
  establishedYear: integer("established_year"),
  address: text("address"),
  website: varchar("website"),
  description: text("description"),
  logoUrl: varchar("logo_url"),
  isVerified: boolean("is_verified").default(false),
  isGlobal: boolean("is_global").default(false), // 해외기업 여부
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 채용 정보
export const jobPostings = pgTable("job_postings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").references(() => companies.id),
  externalId: varchar("external_id"), // 잡코리아, 원티드 등의 외부 ID
  source: varchar("source"), // "internal", "jobkorea", "wanted" 등
  title: varchar("title").notNull(),
  description: text("description"),
  requirements: text("requirements"),
  benefits: text("benefits"),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  location: varchar("location"),
  employmentType: varchar("employment_type"), // "정규직", "계약직", "인턴" 등
  experienceLevel: varchar("experience_level"), // "신입", "경력무관", "1년이상" 등
  deadline: date("deadline"),
  skills: jsonb("skills"), // 요구 기술
  status: jobStatusEnum("status").default("active"),
  viewCount: integer("view_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 지원 현황 상태 enum
export const applicationStatusEnum = pgEnum("application_status", [
  "applied", "reviewing", "shortlisted", "interview_scheduled", 
  "interview_completed", "reference_check", "offer_extended", 
  "accepted", "rejected", "withdrawn"
]);

// 지원 현황
export const jobApplications = pgTable("job_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  jobPostingId: varchar("job_posting_id").notNull().references(() => jobPostings.id),
  resumeId: varchar("resume_id").references(() => resumes.id),
  coverLetter: text("cover_letter"),
  status: applicationStatusEnum("status").default("applied"),
  attachments: jsonb("attachments"), // 첨부파일 정보 [{name, url, type, size}]
  notes: text("notes"), // 지원자 메모
  employerNotes: text("employer_notes"), // 기업 메모
  appliedAt: timestamp("applied_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  lastStatusChangeAt: timestamp("last_status_change_at").defaultNow(),
  statusHistory: jsonb("status_history"), // 상태 변경 이력
  interviewDate: timestamp("interview_date"),
  interviewLocation: varchar("interview_location"),
  interviewNotes: text("interview_notes"),
  offerDetails: jsonb("offer_details"), // 제안 상세 정보
  rejectionReason: varchar("rejection_reason"),
  rating: integer("rating"), // 지원자가 회사에 대한 평점 (1-5)
  feedback: text("feedback"), // 지원자 피드백
});

// 이력서 관리
export const resumes = pgTable("resumes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  content: jsonb("content"), // 이력서 전체 내용 JSON
  fileUrl: varchar("file_url"), // 이력서 파일 URL (PDF 등)
  status: varchar("status").default("draft"), // draft, submitted, reviewed
  version: integer("version").default(1),
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 이력서 첨삭 요청
export const resumeReviewRequests = pgTable("resume_review_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resumeId: varchar("resume_id").notNull().references(() => resumes.id),
  studentId: varchar("student_id").notNull().references(() => users.id),
  teacherId: varchar("teacher_id").references(() => users.id),
  status: varchar("status").default("pending"), // pending, assigned, in_progress, completed, cancelled
  priority: varchar("priority").default("normal"), // low, normal, high, urgent
  description: text("description"), // 학생이 작성한 요청 사항
  subject: varchar("subject"), // 전공 분야
  targetPosition: varchar("target_position"), // 목표 직무
  deadline: timestamp("deadline"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 이력서 첨삭 의견
export const resumeReviewComments = pgTable("resume_review_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id").notNull().references(() => resumeReviewRequests.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  section: varchar("section"), // personal_info, education, experience, skills, etc.
  type: varchar("type").default("suggestion"), // suggestion, correction, praise, question
  isResolved: boolean("is_resolved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI 이력서 첨삭 결과
export const resumeAiReviews = pgTable("resume_ai_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resumeId: varchar("resume_id").notNull().references(() => resumes.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  overallScore: integer("overall_score"), // 1-100
  analysis: jsonb("analysis"), // 상세 분석 결과
  suggestions: jsonb("suggestions"), // 개선 제안사항
  strengths: jsonb("strengths"), // 강점 분석
  weaknesses: jsonb("weaknesses"), // 약점 분석
  industryMatch: jsonb("industry_match"), // 산업 매칭도
  createdAt: timestamp("created_at").defaultNow(),
});

// 게시판/커뮤니티
export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id),
  category: varchar("category").notNull(), // "networking", "success_story", "announcement" 등
  title: varchar("title").notNull(),
  content: text("content"),
  images: jsonb("images"), // 이미지 URLs 배열
  tags: jsonb("tags"), // 태그 배열
  status: postStatusEnum("status").default("published"),
  likeCount: integer("like_count").default(0),
  commentCount: integer("comment_count").default(0),
  viewCount: integer("view_count").default(0),
  isPinned: boolean("is_pinned").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const postComments: any = pgTable("post_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id),
  parentId: varchar("parent_id").references((): any => postComments.id), // 대댓글용
  content: text("content").notNull(),
  likeCount: integer("like_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const postLikes = pgTable("post_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  postId: varchar("post_id").references(() => posts.id, { onDelete: "cascade" }),
  commentId: varchar("comment_id").references(() => postComments.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

// 진로상담 시스템
export const counselingRequests = pgTable("counseling_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => users.id),
  teacherId: varchar("teacher_id").references(() => users.id),
  subject: varchar("subject").notNull(),
  description: text("description").notNull(),
  category: varchar("category"), // "career", "academic", "personal" 등
  priority: varchar("priority").default("normal"), // "low", "normal", "high", "urgent"
  status: counselingStatusEnum("status").default("requested"),
  preferredDate: date("preferred_date"),
  scheduledAt: timestamp("scheduled_at"),
  completedAt: timestamp("completed_at"),
  notes: text("notes"), // 상담 후 기록
  rating: integer("rating"), // 상담 만족도 (1-5)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 교육 프로그램
export const educationPrograms = pgTable("education_programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  providerId: varchar("provider_id"), // 제공 기관 ID
  providerName: varchar("provider_name").notNull(), // 전북대, 전주대 등
  providerType: varchar("provider_type"), // "university", "government", "company"
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category"), // "technical", "business", "language" 등
  level: varchar("level"), // "beginner", "intermediate", "advanced"
  duration: varchar("duration"), // "4주", "2개월" 등
  format: varchar("format"), // "online", "offline", "hybrid"
  cost: integer("cost"),
  maxParticipants: integer("max_participants"),
  currentParticipants: integer("current_participants").default(0),
  startDate: date("start_date"),
  endDate: date("end_date"),
  applicationDeadline: date("application_deadline"),
  requirements: text("requirements"),
  benefits: text("benefits"),
  contactInfo: jsonb("contact_info"),
  isActive: boolean("is_active").default(true),
  externalUrl: varchar("external_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 자격증 정보
export const certifications = pgTable("certifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(), // 자격증 명칭
  organization: varchar("organization").notNull(), // 발급기관
  category: varchar("category"), // "technical", "business", "language", "safety" 등
  level: varchar("level"), // "기사", "산업기사", "기능사", "초급", "중급", "고급"
  description: text("description"),
  requirements: text("requirements"), // 응시 자격
  examSchedule: varchar("exam_schedule"), // 시험 일정
  examFee: integer("exam_fee"), // 응시료
  passingScore: integer("passing_score"), // 합격 점수
  validityPeriod: varchar("validity_period"), // 유효기간
  benefits: text("benefits"), // 취득 시 혜택
  relatedJobs: jsonb("related_jobs"), // 관련 직업군
  studyMaterials: jsonb("study_materials"), // 학습자료 링크
  difficulty: integer("difficulty"), // 난이도 1-5
  popularity: integer("popularity").default(0), // 인기도
  passRate: decimal("pass_rate", { precision: 5, scale: 2 }), // 합격률 %
  officialUrl: varchar("official_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 프로그램 신청
export const programEnrollments = pgTable("program_enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  programId: varchar("program_id").notNull().references(() => educationPrograms.id),
  status: varchar("status").default("applied"), // "applied", "approved", "rejected", "completed"
  applicationDate: timestamp("application_date").defaultNow(),
  completionDate: timestamp("completion_date"),
  certificateUrl: varchar("certificate_url"),
  rating: integer("rating"), // 프로그램 만족도
  feedback: text("feedback"),
});

// 취업박람회 정보
export const jobFairs = pgTable("job_fairs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizerId: varchar("organizer_id"), // 주최기관 ID
  organizerName: varchar("organizer_name").notNull(),
  organizerType: varchar("organizer_type"), // "university", "government", "private"
  title: varchar("title").notNull(),
  description: text("description"),
  location: varchar("location"),
  venue: varchar("venue"),
  startDate: date("start_date"),
  endDate: date("end_date"),
  startTime: varchar("start_time"),
  endTime: varchar("end_time"),
  participatingCompanies: jsonb("participating_companies"), // 참가기업 목록
  targetAudience: varchar("target_audience"), // "고등학생", "대학생", "일반" 등
  registrationRequired: boolean("registration_required").default(true),
  registrationDeadline: date("registration_deadline"),
  contactInfo: jsonb("contact_info"),
  website: varchar("website"),
  posterUrl: varchar("poster_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// 창업지원 프로그램
export const startupPrograms = pgTable("startup_programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizerId: varchar("organizer_id"), // 주관기관 ID
  organizerName: varchar("organizer_name").notNull(), // 중소벤처기업부, 창조경제혁신센터 등
  organizerType: varchar("organizer_type"), // "government", "private", "university"
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category"), // "funding", "incubating", "mentoring", "education", "competition"
  targetAudience: varchar("target_audience"), // "예비창업자", "초기창업자", "성장기업"
  supportAmount: integer("support_amount"), // 지원금액 (원)
  supportType: varchar("support_type"), // "grant", "investment", "loan", "space"
  duration: varchar("duration"), // 지원기간
  applicationPeriod: varchar("application_period"), // 신청기간
  requirements: text("requirements"), // 신청자격
  benefits: text("benefits"), // 지원혜택
  selectionProcess: text("selection_process"), // 선정과정
  contactInfo: jsonb("contact_info"),
  documentsRequired: jsonb("documents_required"), // 필요서류
  successRate: decimal("success_rate", { precision: 5, scale: 2 }), // 선정률
  graduateCount: integer("graduate_count").default(0), // 배출기업 수
  averageInvestment: integer("average_investment"), // 평균 투자유치액
  officialUrl: varchar("official_url"),
  isActive: boolean("is_active").default(true),
  applicationDeadline: date("application_deadline"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI 추천 및 분석
export const aiRecommendations = pgTable("ai_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // "job", "education", "career_path"
  recommendations: jsonb("recommendations"), // 추천 결과 JSON
  reasoning: text("reasoning"), // AI 추천 근거
  confidence: decimal("confidence", { precision: 3, scale: 2 }), // 신뢰도 0.00-1.00
  userFeedback: varchar("user_feedback"), // "helpful", "not_helpful", "irrelevant"
  basedOnResumeId: varchar("based_on_resume_id").references(() => resumes.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 성공 스토리 상세 정보
export const successStories = pgTable("success_stories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  summary: text("summary"), // 요약
  profileImage: varchar("profile_image"), // 프로필 이미지 URL
  
  // 기본 정보
  name: varchar("name").notNull(),
  graduationYear: integer("graduation_year"),
  major: varchar("major"),
  currentCompany: varchar("current_company"),
  currentPosition: varchar("current_position"),
  
  // 상세 스토리 섹션들
  introduction: text("introduction"), // 자기소개
  schoolLife: text("school_life"), // 학교생활
  studyExperience: text("study_experience"), // 공부했던 것들
  careerChallenge: text("career_challenge"), // 취업도전 및 면접성공 스토리
  currentWork: text("current_work"), // 지금 하고 있는 일
  futureVision: text("future_vision"), // 앞으로의 비전
  
  // 이미지 및 미디어
  images: jsonb("images"), // 사진들 배열 [{"url": "...", "caption": "...", "type": "school|work|hobby"}]
  tags: jsonb("tags"), // 태그들 ["개발자", "스타트업", "AI" 등]
  
  // 통계
  viewCount: integer("view_count").default(0),
  likeCount: integer("like_count").default(0),
  
  // 상태
  status: varchar("status").default("published"), // "draft", "published", "hidden"
  isFeatured: boolean("is_featured").default(false), // 메인에 노출 여부
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 성공 스토리 댓글
export const successStoryComments = pgTable("success_story_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storyId: varchar("story_id").notNull().references(() => successStories.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// 시스템 통계
export const systemStats = pgTable("system_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: date("date").notNull(),
  totalUsers: integer("total_users").default(0),
  activeUsers: integer("active_users").default(0),
  totalStudents: integer("total_students").default(0),
  totalGraduates: integer("total_graduates").default(0),
  totalCompanies: integer("total_companies").default(0),
  totalJobs: integer("total_jobs").default(0),
  totalApplications: integer("total_applications").default(0),
  employmentRate: decimal("employment_rate", { precision: 5, scale: 2 }), // 취업률
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(userProfiles, {
    fields: [users.id],
    references: [userProfiles.userId],
  }),
  posts: many(posts),
  applications: many(jobApplications),
  resumes: many(resumes),
  aiRecommendations: many(aiRecommendations),
  successStories: many(successStories),
  successStoryComments: many(successStoryComments),
  bookmarks: many(bookmarks),
  notifications: many(notifications),
  sentMessages: many(messages, { relationName: "sender" }),
  receivedMessages: many(messages, { relationName: "receiver" }),
}));

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

export const companiesRelations = relations(companies, ({ many }) => ({
  jobPostings: many(jobPostings),
}));

export const jobPostingsRelations = relations(jobPostings, ({ one, many }) => ({
  company: one(companies, {
    fields: [jobPostings.companyId],
    references: [companies.id],
  }),
  applications: many(jobApplications),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
  comments: many(postComments),
}));

export const postCommentsRelations = relations(postComments, ({ one }) => ({
  post: one(posts, {
    fields: [postComments.postId],
    references: [posts.id],
  }),
  author: one(users, {
    fields: [postComments.authorId],
    references: [users.id],
  }),
}));

export const successStoriesRelations = relations(successStories, ({ one, many }) => ({
  author: one(users, {
    fields: [successStories.authorId],
    references: [users.id],
  }),
  comments: many(successStoryComments),
}));

export const successStoryCommentsRelations = relations(successStoryComments, ({ one }) => ({
  story: one(successStories, {
    fields: [successStoryComments.storyId],
    references: [successStories.id],
  }),
  author: one(users, {
    fields: [successStoryComments.authorId],
    references: [users.id],
  }),
}));

// 북마크 시스템
export const bookmarks = pgTable("bookmarks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  contentType: varchar("content_type").notNull(), // "job", "education", "post", "success_story", "startup", "certification"
  contentId: varchar("content_id").notNull(),
  contentTitle: varchar("content_title").notNull(),
  contentUrl: varchar("content_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

// 알림 시스템
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  type: varchar("type").notNull(), // "bookmark_update", "new_content", "system", "message"
  contentType: varchar("content_type"), // 연관 콘텐츠 타입
  contentId: varchar("content_id"), // 연관 콘텐츠 ID
  isRead: boolean("is_read").default(false),
  isKakaoSent: boolean("is_kakao_sent").default(false), // 카카오톡으로 전송되었는지
  scheduledAt: timestamp("scheduled_at"), // 예약 알림 시간
  sentAt: timestamp("sent_at"), // 실제 전송 시간
  createdAt: timestamp("created_at").defaultNow(),
});

// 알림 설정
export const notificationSettings = pgTable("notification_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  enableBookmarkNotifications: boolean("enable_bookmark_notifications").default(true),
  enableJobNotifications: boolean("enable_job_notifications").default(true),
  enableEducationNotifications: boolean("enable_education_notifications").default(true),
  enableSystemNotifications: boolean("enable_system_notifications").default(true),
  morningTime: varchar("morning_time").default("10:00"), // 오전 알림 시간
  eveningTime: varchar("evening_time").default("17:00"), // 오후 알림 시간
  kakaoToken: varchar("kakao_token"), // 카카오톡 알림용 토큰
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 메시지 시스템
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  receiverId: varchar("receiver_id").notNull().references(() => users.id),
  subject: varchar("subject"),
  content: text("content").notNull(),
  messageType: varchar("message_type").default("private"), // "private", "announcement", "system"
  isRead: boolean("is_read").default(false),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// 메시지 첨부파일
export const messageAttachments = pgTable("message_attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: varchar("message_id").notNull().references(() => messages.id),
  fileName: varchar("file_name").notNull(),
  fileUrl: varchar("file_url").notNull(),
  fileSize: integer("file_size"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema types
// 지원서 첨부파일
export const applicationDocuments = pgTable("application_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").notNull().references(() => jobApplications.id, { onDelete: "cascade" }),
  fileName: varchar("file_name").notNull(),
  originalFileName: varchar("original_file_name").notNull(),
  fileUrl: varchar("file_url").notNull(),
  fileType: varchar("file_type").notNull(), // "resume", "cover_letter", "portfolio", "certificate", "other"
  fileSize: integer("file_size"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// 면접 일정
export const interviewSchedules = pgTable("interview_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").notNull().references(() => jobApplications.id, { onDelete: "cascade" }),
  interviewType: varchar("interview_type").notNull(), // "phone", "video", "in_person", "group", "technical"
  scheduledAt: timestamp("scheduled_at").notNull(),
  duration: integer("duration").default(60), // 분 단위
  location: varchar("location"), // 장소 또는 화상회의 링크
  interviewerName: varchar("interviewer_name"),
  interviewerTitle: varchar("interviewer_title"),
  interviewerEmail: varchar("interviewer_email"),
  status: varchar("status").default("scheduled"), // "scheduled", "completed", "cancelled", "rescheduled"
  notes: text("notes"),
  feedback: text("feedback"), // 면접 후 피드백
  score: integer("score"), // 면접 점수 (1-100)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 수료증 템플릿
export const certificateTemplates = pgTable("certificate_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  type: certificateTypeEnum("type").notNull(),
  templateData: jsonb("template_data").notNull(), // 템플릿 구조 (필드, 스타일 등)
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 발급된 수료증
export const certificates = pgTable("certificates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificateNumber: varchar("certificate_number").unique().notNull(), // 수료증 번호
  verificationCode: varchar("verification_code").unique().notNull(), // 검증 코드
  templateId: varchar("template_id").notNull().references(() => certificateTemplates.id),
  recipientId: varchar("recipient_id").notNull().references(() => users.id),
  recipientName: varchar("recipient_name").notNull(), // 수료증에 표시될 이름
  recipientEmail: varchar("recipient_email"),
  type: certificateTypeEnum("type").notNull(),
  title: varchar("title").notNull(), // 수료증 제목
  description: text("description"), // 수료 내용 설명
  issueDate: date("issue_date").notNull(),
  expirationDate: date("expiration_date"), // 만료일 (선택사항)
  status: certificateStatusEnum("status").default("issued"),
  certificateData: jsonb("certificate_data").notNull(), // 수료증 상세 정보
  pdfUrl: varchar("pdf_url"), // 생성된 PDF 파일 URL
  issuedBy: varchar("issued_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 수료증 검증 로그
export const certificateVerifications = pgTable("certificate_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificateId: varchar("certificate_id").notNull().references(() => certificates.id),
  verifierIp: varchar("verifier_ip"),
  verifierUserAgent: text("verifier_user_agent"),
  verifiedAt: timestamp("verified_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ id: true });
export const insertCompanySchema = createInsertSchema(companies).omit({ id: true });
export const insertJobPostingSchema = createInsertSchema(jobPostings).omit({ id: true });
export const insertJobApplicationSchema = createInsertSchema(jobApplications).omit({ id: true, appliedAt: true, updatedAt: true, lastStatusChangeAt: true });
export const insertResumeSchema = createInsertSchema(resumes).omit({ id: true, createdAt: true, updatedAt: true });
export const insertResumeReviewRequestSchema = createInsertSchema(resumeReviewRequests).omit({ id: true, createdAt: true, updatedAt: true });
export const insertResumeReviewCommentSchema = createInsertSchema(resumeReviewComments).omit({ id: true, createdAt: true, updatedAt: true });
export const insertResumeAiReviewSchema = createInsertSchema(resumeAiReviews).omit({ id: true, createdAt: true });
export const insertPostSchema = createInsertSchema(posts).omit({ id: true });
export const insertCounselingRequestSchema = createInsertSchema(counselingRequests).omit({ id: true });
export const insertSuccessStorySchema = createInsertSchema(successStories).omit({ id: true });
export const insertSuccessStoryCommentSchema = createInsertSchema(successStoryComments).omit({ id: true });
export const insertBookmarkSchema = createInsertSchema(bookmarks).omit({ id: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true });
export const insertApplicationDocumentSchema = createInsertSchema(applicationDocuments).omit({ id: true, uploadedAt: true });
export const insertInterviewScheduleSchema = createInsertSchema(interviewSchedules).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCertificateTemplateSchema = createInsertSchema(certificateTemplates).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCertificateSchema = createInsertSchema(certificates).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCertificateVerificationSchema = createInsertSchema(certificateVerifications).omit({ id: true, verifiedAt: true });

// 새로운 Relations 추가
export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  user: one(users, {
    fields: [bookmarks.userId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one, many }) => ({
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
  receiver: one(users, {
    fields: [messages.receiverId],
    references: [users.id],
  }),
  attachments: many(messageAttachments),
}));

export const messageAttachmentsRelations = relations(messageAttachments, ({ one }) => ({
  message: one(messages, {
    fields: [messageAttachments.messageId],
    references: [messages.id],
  }),
}));


// Resume review system relations
export const resumeReviewRequestsRelations = relations(resumeReviewRequests, ({ one, many }) => ({
  resume: one(resumes, {
    fields: [resumeReviewRequests.resumeId],
    references: [resumes.id],
  }),
  student: one(users, {
    fields: [resumeReviewRequests.studentId],
    references: [users.id],
  }),
  teacher: one(users, {
    fields: [resumeReviewRequests.teacherId],
    references: [users.id],
  }),
  comments: many(resumeReviewComments),
}));

export const resumeReviewCommentsRelations = relations(resumeReviewComments, ({ one }) => ({
  request: one(resumeReviewRequests, {
    fields: [resumeReviewComments.requestId],
    references: [resumeReviewRequests.id],
  }),
  author: one(users, {
    fields: [resumeReviewComments.authorId],
    references: [users.id],
  }),
}));

export const resumeAiReviewsRelations = relations(resumeAiReviews, ({ one }) => ({
  resume: one(resumes, {
    fields: [resumeAiReviews.resumeId],
    references: [resumes.id],
  }),
  user: one(users, {
    fields: [resumeAiReviews.userId],
    references: [users.id],
  }),
}));

// Additional relations for job application system
export const applicationDocumentsRelations = relations(applicationDocuments, ({ one }) => ({
  application: one(jobApplications, {
    fields: [applicationDocuments.applicationId],
    references: [jobApplications.id],
  }),
}));

export const interviewSchedulesRelations = relations(interviewSchedules, ({ one }) => ({
  application: one(jobApplications, {
    fields: [interviewSchedules.applicationId],
    references: [jobApplications.id],
  }),
}));

// Certificate relations
export const certificateTemplatesRelations = relations(certificateTemplates, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [certificateTemplates.createdBy],
    references: [users.id],
  }),
  certificates: many(certificates),
}));

export const certificatesRelations = relations(certificates, ({ one, many }) => ({
  template: one(certificateTemplates, {
    fields: [certificates.templateId],
    references: [certificateTemplates.id],
  }),
  recipient: one(users, {
    fields: [certificates.recipientId],
    references: [users.id],
  }),
  issuedBy: one(users, {
    fields: [certificates.issuedBy],
    references: [users.id],
  }),
  verifications: many(certificateVerifications),
}));

export const certificateVerificationsRelations = relations(certificateVerifications, ({ one }) => ({
  certificate: one(certificates, {
    fields: [certificateVerifications.certificateId],
    references: [certificates.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type Company = typeof companies.$inferSelect;
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type JobPosting = typeof jobPostings.$inferSelect;
export type InsertJobPosting = z.infer<typeof insertJobPostingSchema>;
export type JobApplication = typeof jobApplications.$inferSelect;
export type InsertJobApplication = z.infer<typeof insertJobApplicationSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type CounselingRequest = typeof counselingRequests.$inferSelect;
export type InsertCounselingRequest = z.infer<typeof insertCounselingRequestSchema>;
export type SuccessStory = typeof successStories.$inferSelect;
export type InsertSuccessStory = z.infer<typeof insertSuccessStorySchema>;
export type SuccessStoryComment = typeof successStoryComments.$inferSelect;
export type InsertSuccessStoryComment = z.infer<typeof insertSuccessStoryCommentSchema>;
export type Bookmark = typeof bookmarks.$inferSelect;
export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type NotificationSettings = typeof notificationSettings.$inferSelect;
export type MessageAttachment = typeof messageAttachments.$inferSelect;
export type ApplicationDocument = typeof applicationDocuments.$inferSelect;
export type InsertApplicationDocument = z.infer<typeof insertApplicationDocumentSchema>;
export type InterviewSchedule = typeof interviewSchedules.$inferSelect;
export type InsertInterviewSchedule = z.infer<typeof insertInterviewScheduleSchema>;
export type CertificateTemplate = typeof certificateTemplates.$inferSelect;
export type InsertCertificateTemplate = z.infer<typeof insertCertificateTemplateSchema>;
export type Certificate = typeof certificates.$inferSelect;
export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type CertificateVerification = typeof certificateVerifications.$inferSelect;
export type Resume = typeof resumes.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type ResumeReviewRequest = typeof resumeReviewRequests.$inferSelect;
export type InsertResumeReviewRequest = z.infer<typeof insertResumeReviewRequestSchema>;
export type ResumeReviewComment = typeof resumeReviewComments.$inferSelect;
export type InsertResumeReviewComment = z.infer<typeof insertResumeReviewCommentSchema>;
export type ResumeAiReview = typeof resumeAiReviews.$inferSelect;
export type InsertResumeAiReview = z.infer<typeof insertResumeAiReviewSchema>;
export type InsertCertificateVerification = z.infer<typeof insertCertificateVerificationSchema>;
