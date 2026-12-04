-- ============================================================================
-- HireVision AI — Production PostgreSQL Database Schema (database.sql)
-- Generated to match prisma/schema.prisma 1:1
-- Roles: ADMIN, COMPANY, REVIEWER, CANDIDATE
-- Multi-tenant linking: CandidateProfile.companyId & ReviewerProfile.companyId -> Company.id
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==========================================
-- ENUMS
-- ==========================================

CREATE TYPE "Role" AS ENUM ('ADMIN', 'COMPANY', 'REVIEWER', 'CANDIDATE');
CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'ARCHIVED', 'DISABLED');
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'PAST_DUE', 'CANCELED', 'TRIALING');
CREATE TYPE "ProductCode" AS ENUM ('H_VOICE', 'H_SCREEN', 'H_SHIELD', 'H_ROUTE');
CREATE TYPE "InvoiceStatus" AS ENUM ('PAID', 'PENDING', 'FAILED', 'VOID');
CREATE TYPE "InterviewComplexity" AS ENUM ('EASY', 'MEDIUM', 'COMPLEX');
CREATE TYPE "InterviewStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'TERMINATED');
CREATE TYPE "InterviewMode" AS ENUM ('VIDEO_AUDIO', 'WRITTEN', 'HYBRID');
CREATE TYPE "ProctoringFlagType" AS ENUM (
    'FULLSCREEN_EXIT',
    'FALSE_MOTION',
    'TAB_SWITCH',
    'COPY_PASTE',
    'SHORTCUT_ATTEMPT',
    'AUDIO_ANOMALY',
    'DEVICE_DETECTED',
    'IDENTITY_MISMATCH'
);
CREATE TYPE "FlagSeverity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE "NotificationCategory" AS ENUM ('CANDIDATES', 'AI_SESSIONS', 'PROCTORING', 'SYSTEM');
CREATE TYPE "SubmissionStatus" AS ENUM ('NEW', 'CONTACTED', 'SCHEDULED', 'CLOSED');
CREATE TYPE "EmailStatus" AS ENUM ('QUEUED', 'SENT', 'FAILED');

-- ==========================================
-- CORE MULTI-TENANT & ROLE TABLES
-- ==========================================

CREATE TABLE "Company" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "name" TEXT NOT NULL,
    "industry" TEXT,
    "website" TEXT,
    "department" TEXT,
    "headquarters" TEXT,
    "size" TEXT,
    "logoUrl" TEXT,
    "description" TEXT,
    "billingEmail" TEXT,
    "taxId" TEXT,
    "billingAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "User" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phone" TEXT,
    "avatarUrl" TEXT,
    "jobTitle" TEXT,
    "bio" TEXT,
    "role" "Role" NOT NULL DEFAULT 'CANDIDATE',
    "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "companyId" TEXT,
    "passwordResetToken" TEXT,
    "passwordResetExpires" TIMESTAMP(3),
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "User_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Candidate linked explicitly to Company and User
CREATE TABLE "CandidateProfile" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "candidateCode" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "encryptedPassword" TEXT,
    "autoDisablePeriod" TEXT NOT NULL DEFAULT '30 Days',
    "autoDisableAfterTest" BOOLEAN NOT NULL DEFAULT FALSE,
    "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "disabledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CandidateProfile_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "CandidateProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CandidateProfile_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Reviewer / Employee linked explicitly to Company and User
CREATE TABLE "ReviewerProfile" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "employeeCode" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "titleRole" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "canResolveFlags" BOOLEAN NOT NULL DEFAULT TRUE,
    "canCertifyScorecards" BOOLEAN NOT NULL DEFAULT TRUE,
    "flagsAssisted" INTEGER NOT NULL DEFAULT 0,
    "verifiedInterviews" INTEGER NOT NULL DEFAULT 0,
    "autoDisablePeriod" TEXT NOT NULL DEFAULT 'Never',
    "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewerProfile_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ReviewerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ReviewerProfile_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- ==========================================
-- SUBSCRIPTION, LICENSING & BILLING
-- ==========================================

CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "companyId" TEXT NOT NULL,
    "planName" TEXT NOT NULL DEFAULT 'Enterprise AI Suite',
    "tierBadge" TEXT NOT NULL DEFAULT 'Annual Enterprise Contract',
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "billingCycle" TEXT NOT NULL DEFAULT 'Annual',
    "annualPriceCents" INTEGER NOT NULL DEFAULT 2998800,
    "monthlyPriceCents" INTEGER NOT NULL DEFAULT 249900,
    "contractId" TEXT NOT NULL,
    "maxInterviews" INTEGER NOT NULL DEFAULT 10000,
    "usedInterviews" INTEGER NOT NULL DEFAULT 0,
    "extraCredits" INTEGER NOT NULL DEFAULT 0,
    "maxSeats" INTEGER NOT NULL DEFAULT 25,
    "maxAtsConnectors" INTEGER NOT NULL DEFAULT 5,
    "activeAtsConnectors" INTEGER NOT NULL DEFAULT 0,
    "startedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "renewalDate" TIMESTAMP(3) NOT NULL,
    "accountManagerName" TEXT,
    "accountManagerRole" TEXT,
    "accountManagerEmail" TEXT,
    "paymentBrand" TEXT,
    "paymentLast4" TEXT,
    "paymentExp" TEXT,
    "autoPay" BOOLEAN NOT NULL DEFAULT TRUE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Subscription_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "SubscriptionProduct" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "subscriptionId" TEXT NOT NULL,
    "productCode" "ProductCode" NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT TRUE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubscriptionProduct_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SubscriptionProduct_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "invoiceNumber" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "issuedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "coveragePeriod" TEXT NOT NULL,
    "planDescription" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'PKR',
    "status" "InvoiceStatus" NOT NULL DEFAULT 'PAID',
    "pdfUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Invoice_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Invoice_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- ==========================================
-- INTERVIEWS, QUESTIONS & PROCTORING
-- ==========================================

CREATE TABLE "Interview" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "interviewCode" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "createdById" TEXT,
    "name" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "complexity" "InterviewComplexity" NOT NULL DEFAULT 'MEDIUM',
    "scheduledDate" TEXT NOT NULL,
    "scheduledTime" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NULL DEFAULT 20,
    "status" "InterviewStatus" NOT NULL DEFAULT 'PENDING',
    "products" "ProductCode"[],
    "mode" "InterviewMode" NOT NULL DEFAULT 'VIDEO_AUDIO',
    "autoDisableAfterTest" BOOLEAN NOT NULL DEFAULT TRUE,
    "requireDesktopApp" BOOLEAN NOT NULL DEFAULT FALSE,
    "desktopAppVerified" BOOLEAN NOT NULL DEFAULT FALSE,
    "desktopClientPlatform" TEXT,
    "idCardCaptureUrl" TEXT,
    "roomScanCaptureUrl" TEXT,
    "startedAt" TIMESTAMP(3),
    "endedAt" TIMESTAMP(3),
    "terminationReason" TEXT,
    "score" INTEGER,
    "integrityTrustScore" DOUBLE PRECISION,
    "proctoringSummary" TEXT,
    "accessToken" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Interview_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Interview_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Interview_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "CandidateProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Interview_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "InterviewQuestion" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "interviewId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "prompt" TEXT NOT NULL,
    "questionType" "InterviewMode" NOT NULL DEFAULT 'VIDEO_AUDIO',
    "candidateAnswer" TEXT,
    "audioTranscript" TEXT,
    "aiScore" INTEGER,
    "aiFeedback" TEXT,
    "answeredAt" TIMESTAMP(3),

    CONSTRAINT "InterviewQuestion_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "InterviewQuestion_interviewId_fkey" FOREIGN KEY ("interviewId") REFERENCES "Interview"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "ProctoringFlag" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "interviewId" TEXT NOT NULL,
    "reviewerId" TEXT,
    "flagType" "ProctoringFlagType" NOT NULL,
    "severity" "FlagSeverity" NOT NULL DEFAULT 'MEDIUM',
    "timestampSec" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT NOT NULL,
    "resolved" BOOLEAN NOT NULL DEFAULT FALSE,
    "resolvedAt" TIMESTAMP(3),
    "resolutionNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProctoringFlag_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ProctoringFlag_interviewId_fkey" FOREIGN KEY ("interviewId") REFERENCES "Interview"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProctoringFlag_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "ReviewerProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- ==========================================
-- NOTIFICATIONS, MARKETING & SMTP LOGS
-- ==========================================

CREATE TABLE "Notification" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "companyId" TEXT NOT NULL,
    "userId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" "NotificationCategory" NOT NULL DEFAULT 'SYSTEM',
    "icon" TEXT NOT NULL DEFAULT 'solar:bell-bold',
    "isUnread" BOOLEAN NOT NULL DEFAULT TRUE,
    "actionUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Notification_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "DemoRequest" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "fullName" TEXT NOT NULL,
    "workEmail" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "teamSize" TEXT,
    "productInterest" TEXT,
    "notes" TEXT,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DemoRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ContactSubmission" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactSubmission_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "EmailLog" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "toEmail" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "templateName" TEXT,
    "status" "EmailStatus" NOT NULL DEFAULT 'QUEUED',
    "errorMessage" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailLog_pkey" PRIMARY KEY ("id")
);

-- ==========================================
-- UNIQUE CONSTRAINTS & PERFORMANCE INDEXES
-- ==========================================

CREATE INDEX "Company_name_idx" ON "Company"("name");

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_companyId_idx" ON "User"("companyId");
CREATE INDEX "User_role_idx" ON "User"("role");
CREATE INDEX "User_status_idx" ON "User"("status");

CREATE UNIQUE INDEX "CandidateProfile_candidateCode_key" ON "CandidateProfile"("candidateCode");
CREATE UNIQUE INDEX "CandidateProfile_userId_key" ON "CandidateProfile"("userId");
CREATE INDEX "CandidateProfile_companyId_idx" ON "CandidateProfile"("companyId");
CREATE INDEX "CandidateProfile_companyId_position_idx" ON "CandidateProfile"("companyId", "position");
CREATE INDEX "CandidateProfile_companyId_status_idx" ON "CandidateProfile"("companyId", "status");

CREATE UNIQUE INDEX "ReviewerProfile_employeeCode_key" ON "ReviewerProfile"("employeeCode");
CREATE UNIQUE INDEX "ReviewerProfile_userId_key" ON "ReviewerProfile"("userId");
CREATE INDEX "ReviewerProfile_companyId_idx" ON "ReviewerProfile"("companyId");
CREATE INDEX "ReviewerProfile_companyId_status_idx" ON "ReviewerProfile"("companyId", "status");

CREATE UNIQUE INDEX "Subscription_companyId_key" ON "Subscription"("companyId");
CREATE UNIQUE INDEX "Subscription_contractId_key" ON "Subscription"("contractId");
CREATE UNIQUE INDEX "SubscriptionProduct_subscriptionId_productCode_key" ON "SubscriptionProduct"("subscriptionId", "productCode");

CREATE UNIQUE INDEX "Invoice_invoiceNumber_key" ON "Invoice"("invoiceNumber");
CREATE INDEX "Invoice_companyId_idx" ON "Invoice"("companyId");
CREATE INDEX "Invoice_subscriptionId_idx" ON "Invoice"("subscriptionId");

CREATE UNIQUE INDEX "Interview_interviewCode_key" ON "Interview"("interviewCode");
CREATE UNIQUE INDEX "Interview_accessToken_key" ON "Interview"("accessToken");
CREATE INDEX "Interview_companyId_idx" ON "Interview"("companyId");
CREATE INDEX "Interview_candidateId_idx" ON "Interview"("candidateId");
CREATE INDEX "Interview_companyId_status_idx" ON "Interview"("companyId", "status");
CREATE INDEX "Interview_accessToken_idx" ON "Interview"("accessToken");

CREATE INDEX "InterviewQuestion_interviewId_orderIndex_idx" ON "InterviewQuestion"("interviewId", "orderIndex");

CREATE INDEX "ProctoringFlag_interviewId_idx" ON "ProctoringFlag"("interviewId");
CREATE INDEX "ProctoringFlag_reviewerId_idx" ON "ProctoringFlag"("reviewerId");
CREATE INDEX "ProctoringFlag_resolved_idx" ON "ProctoringFlag"("resolved");

CREATE INDEX "Notification_companyId_isUnread_idx" ON "Notification"("companyId", "isUnread");
CREATE INDEX "DemoRequest_workEmail_idx" ON "DemoRequest"("workEmail");
CREATE INDEX "ContactSubmission_email_idx" ON "ContactSubmission"("email");
CREATE INDEX "EmailLog_toEmail_idx" ON "EmailLog"("toEmail");
CREATE INDEX "EmailLog_status_idx" ON "EmailLog"("status");
