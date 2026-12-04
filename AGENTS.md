<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# HireVision AI Agent Instructions & Project Log

## 🚨 MANDATORY WORKFLOW RULES (STRICT & UNCONDITIONAL)

### 1. Mandatory Automatic Git Push on EVERY Modification
> [!IMPORTANT]
> **EVERY SINGLE TIME you add, modify, delete, refactor, or update ANY code, documentation, assets, or tracked files in this project, you MUST automatically commit and push the changes to GitHub before concluding your turn.**
> - **Remote Repository**: `https://github.com/talhabangyal/HirevisionAI-Demo.git`
> - **Branch**: `main`
> - **Zero Exceptions**: Never wait for the user to ask to push. Every turn that produces file modifications MUST end with a clean push.
> - **Execution Protocol**:
>   1. Stage changes: `git add .`
>   2. Create a clear, descriptive commit message: `git commit -m "..."`
>   3. Push immediately to remote: `git push origin main`
>   4. Verify push success via `git status` / `git push origin main` exit code before completing the response.

### 2. Local `md/` Folder for Task & Planning Tracking (STRICTLY LOCAL - NEVER PUSH)
> [!IMPORTANT]
> **Maintain a dedicated `md/` folder in the project root to document and track everything we should add, edit, or delete.**
> - **Location**: `c:\Development\hrievision-demo\md\` (e.g. `md/changelog-and-tasks.md`)
> - **Purpose**: Track planned tasks, upcoming features, architectural decisions, and change logs.
> - **Git Exclusion**: The `md/` folder and its `.md` files **MUST NOT** be pushed to GitHub. They are strictly excluded in `.gitignore` (`/md/`, `md/`).
> - **Action Required**: Whenever working on adding, editing, or deleting project features, update the local markdown files in `md/` to keep track of the roadmap.

### 3. No Chrome Browser Testing
> [!IMPORTANT]
> **DO NOT test, launch, or interact with Chrome browser or automated browser tools.** Verify all Next.js builds using `npm run build` in the CLI.

### 4. Fluid Layouts & Color Consistency
> [!IMPORTANT]
> - **No Fixed Container Bottlenecks**: Do NOT use `max-w-4xl` or `max-w-7xl` wrapper constraints on content containers. Use fluid responsive wrappers (`w-full mx-auto px-6 sm:px-8 lg:px-12`).
> - **Brand Palette**: Royal Blue (`#1646E5`), Orange AI accent (`#FF5412`), soft background (`#F4F7FC` / `#FFFFFF`), and slate darks (`#0F172A`).

### 5. Mandatory `README.md` Synchronization on Every Project Update
> [!IMPORTANT]
> **EVERY TIME you add, modify, or remove features, modules, APIs, pricing/billing flows, or architecture in this project, you MUST update `README.md` to keep the project overview, features, structure, and setup instructions accurate before committing and pushing to GitHub.**

---

## 📋 Project Status & Accomplishments Till Now

### 1. Landing Page Architecture
Recreated the landing page based on the user-provided reference design, fully customized for **HireVision AI** (autonomous AI video & voice interview platform):
- **Announcement Bar** (`src/components/home/AnnouncementBar.jsx`): Top header notification for HR Tech World 2026.
- **Header / Navbar** (`src/components/home/Navbar.jsx`): Geometric bold royal blue `HIREVISION` logo with orange AI accent dot, smooth navigation links, and a prominent `Contact` button.
- **Hero Section** (`src/components/home/HeroSection.jsx`):
  - Value proposition highlighting *"AI Video & Voice Interviews made simple and more profitable for Enterprises, Talent Teams"*.
  - Custom orange highlight curve underline for the keyword *"profitable"*.
  - Action buttons: *"Book a call"* and *"Learn more"*.
- **3D Isometric Speech Bubble** (`src/components/home/SpeechBubble3D.jsx`): Handcrafted multi-tube SVG/CSS 3D isometric ribbed loop sculpture with electric cyan, blue, and purple gradients, specular reflections, and soft floor shadow.
- **"Our Products" Section** (`src/components/home/ProductsSection.jsx` & `src/components/home/ProductCylinders3D.jsx`):
  - 3D fluted vertical cylinder column wall in scarlet, flame orange, and fuchsia/magenta.
  - 4 offset floating cards:
    - **H-Voice**: Autonomous conversational AI voice screening across 40+ languages.
    - **H-Screen**: AI resume intelligence & deep skill matching.
    - **H-Shield**: Anti-cheat proctoring, webcam focus monitoring, and identity verification.
    - **H-Route**: Candidate scoring, scorecard generation, and ATS integration routing.
- **Leadership Team Section** (`src/components/home/LeadershipSection.jsx`):
  - Left soft sky-blue card with bold uppercase mission statement emphasizing *"WORKDAY SIMPLER"*.
  - Right 4-card member grid with circular grayscale portraits and blue badges.
- **"Let's talk or Meet Us" Section** (`src/components/home/EventsSection.jsx` & `src/components/home/MobiusLoop3D.jsx`):
  - Handcrafted 3D folded triangular Möbius ribbon ring with shadow.
  - 2x2 grid of pastel event cards (Peach, Lavender, Cyan, and *"See the full list"*).
- **Logos Bar** (`src/components/home/TrustLogos.jsx`): Trusted enterprise and telecom industry leaders (Bell, AT&T, Verizon, Vodafone, T-Mobile, Orange).
- **Metrics Section** (`src/components/home/MetricsSection.jsx`): 4 periwinkle blue cards showcasing key stats (6.2M interviews, 278 partners, 19 years expertise, 1269 teams).
- **Customer Testimonials** (`src/components/home/CustomerTestimonials.jsx`): Dual composite testimonial card with profile avatar, orange "H" badge, 3D ribbon edge preview, and interactive slider controls.
- **CTA Banner** (`src/components/home/CtaBanner.jsx`): Royal blue gradient card with wavy ribbons, orange accent word *"helping"*, and a *"Book a call"* button.
- **Footer** (`src/components/home/Footer.jsx`): 4-column directory with address and pill-shaped contact buttons (`+1 (415) 527-5800` & `info@hirevision.ai`).
- **Interactive Walkthrough / Demo Modal** (`src/components/home/DemoModal.jsx`): Integrated booking dialog triggered from CTAs and product links.

### 2. Authentication & Security
- Split-screen auth layout with client endorsement, avatar, and handcrafted architectural line-art illustration (`src/components/auth/`).
- Login and forgot password forms with interactive feedback.
- `images.unsplash.com` configured in `next.config.mjs` for optimized `<Image />` handling.

### 3. Company Portal Ecosystem
- **Dashboard** (`/company/dashboard`): Dynamic DB-backed `<Company Name> Dashboard` header (`useCompanySession()`), live KPI cards, 2-column `AI Scorecard Distribution` + `Active & Scheduled Sessions` row, and a separate full-width `Proctoring Flags Requiring Review` section below.
- **Candidate Hub** (`/company/candidate`): Auto-generated candidate IDs (`cdt-(a-z0-9)-(6char)`), single candidate add, batch CSV import, disabled profile archive, retention auto-disable schedules, and mobile responsive table.
- **Profile & Account Settings** (`/company/profile`): Dedicated separate navigation tabs for Personal Details and Company Details. Avatar upload on edit only; dynamic company logo upload (`/api/upload-company-logo`) replacing brand logo across the portal.
- **Notifications Center** (`/company/notifications`): Unread filter tabs, batch mark as read, and icon-based notification cards.
- **Subscription, PKR Billing & PDF Invoices** (`/company/subscription`): Active enterprise contract overview, real-time consumption gauges (interviews, candidate fair usage, reviewer seats), subscribed product modules, PKR interview credit top-up packs (`PKR 139,000` / `PKR 559,000` / `PKR 979,000`), unpaid-to-paid invoice flow (`POST` creates `PENDING` unpaid invoice -> `PATCH` marks `PAID` and credits subscription), reference-styled `InvoiceModal` using `/logo/hirevision-logo.svg` with `PAID` / `NOT PAID` rubber stamps, and direct binary `.pdf` file download.
- **Sidebar & Header**: Dynamic expand/collapse sidebar (`w-64` vs `w-20`) with smooth body width responsiveness, brand SVG logo, profile dropdown with direct links to Profile & Subscription, and notification dropdown.

### 4. General, Product & Policy Pages
- **Pages** (`/pages/about`, `/pages/faq`, `/pages/contact`): Comprehensive about story, searchable accordion FAQ, and interactive contact forms.
- **Product Suites** (`/product/h-voice`, `/product/h-screen`, `/product/h-shield`, `/product/h-route`): Dedicated deep-dive pages with interactive preview mockups and embedded `DemoModal` dialog popups.
- **Policies** (`/policies/privacy-policy`, `/policies/terms-of-service`, `/policies/security-compliance`): Enterprise compliance, GDPR/CCPA, NYC LL144, SOC 2, and ISO 27001 documentation.

### 5. Database, Auth, Candidate Interview Room & Desktop Lockdown App
- **PostgreSQL & Prisma 7 ORM** (`prisma/schema.prisma`, `prisma.config.mjs`, `database.sql`, `src/components/db/`):
  - Configured for Prisma 7 using `prisma.config.mjs` (datasource `DATABASE_URL`) and `@prisma/adapter-pg` + `pg` driver adapter in `src/components/db/prisma.js`.
  - Multi-tenant production schema supporting 4 roles: `ADMIN`, `COMPANY`, `REVIEWER`, and `CANDIDATE`.
  - Explicit company linkage: `CandidateProfile.companyId` and `ReviewerProfile.companyId` bind every candidate and reviewer to their `Company`.
  - Password encryption with `bcryptjs` and stateless session authentication via `jsonwebtoken` (HTTP-only cookies + Bearer support) configured in `.env` / `.env.example`.
  - Strict backend JWT route protection via Next.js 16 `src/proxy.js`, Server Component layouts (`src/app/company/layout.js`, `src/app/interview/layout.js`), and API role/ownership guards (`requireRole`) blocking unauthenticated access to `/company/*`, `/interview/*`, `/api/company/*`, `/api/interview/*`, and `/api/upload-*`.
  - SMTP email utility (`src/components/db/mailer.js`) with `EmailLog` tracking ready for SMTP integration.
  - All dummy data removed across company portal, auth, and marketing forms; wired directly to PostgreSQL API routes (`/api/auth/*`, `/api/company/*`, `/api/interview/*`, `/api/demo-requests`, `/api/contact`).
- **Candidate Proctored Interview Room** (`src/app/interview/`, `src/app/interview/[id]/`, `src/components/interview/`):
  - Unified authentication via `/auth/login` (`LoginForm.jsx`): Company/Admin login shows ONLY Email, Password, and Forgot Password (no company self-registration; companies are created by Admin only, and `/api/auth/register` requires `ADMIN` role). Interview mode (`/auth/login?mode=interview...`) shows ONLY Email and Password inputs.
  - Company Interview page no longer exposes an "Open Room" bypass action; Copy Login Link points to `/auth/login?mode=interview&code=...&token=...`.
  - Creating an interview dispatches a full HTML/text email containing candidate login credentials (email + decrypted/issued password), interview ID, direct `/auth/login?mode=interview` URL, and separate Windows/macOS/Linux downloadable desktop installer links.
  - Scheduled date & time lockout enforced on both backend (`POST /api/interview/[id]` rejects early starts with `403`) and UI (`InterviewCountdownLock.jsx` displays a live `DD:HH:MM:SS` countdown timer and unlocks automatically once the scheduled time arrives).
  - 4-step setup flow: (1) Instructions & rules, (2) Live camera & microphone diagnostics with real-time audio meter, (3) Identity card held-in-hand capture + 5-second 360° whole room scan, (4) Automatic fullscreen lockdown interview.
  - Exiting fullscreen or switching tabs immediately terminates the interview and logs a `CRITICAL` `ProctoringFlag`.
  - Product-driven execution: Video & Audio mode displays questions on screen with a bottom-right live webcam feed running continuous motion-delta detection (auto-terminates on sustained false motion); Written mode strictly blocks copy, paste, cut, right-click, drag-drop, and restricted keyboard shortcuts.
- **Cross-Platform Installable C++17 Desktop Lockdown Client** (`desktop-app/`):
  - Native compiled Windows x64 executable `desktop-app/HireVisionLockdown-Windows-x64.exe` (MSVC C++17 + `WH_KEYBOARD_LL` + Toolhelp32 + `--install-protocol` Registry handler + Edge fullscreen kiosk), plus Universal macOS (`CMAKE_OSX_ARCHITECTURES "arm64;x86_64"` for Apple Silicon & Intel `.dmg` + `Info.plist.in` + Cocoa/WKWebView) and Linux (`.deb` + `hirevision-lockdown.desktop` + GTK3/WebKitGTK + `/proc` audit), launching into `/auth/login?mode=interview` with separate downloadable platform links (`/api/desktop-download?platform=windows|macos|linux`).

### 6. Performance Optimization, Resilient API Client & Skeleton Loading
- **Next.js Bundle & Prisma Optimization** (`next.config.mjs`, `src/components/db/prisma.js`, `src/components/db/auth.js`):
  - Configured `compress: true`, `poweredByHeader: false`, `serverExternalPackages` for Prisma/pg/bcrypt/jwt/nodemailer, `optimizePackageImports` for `@iconify/react` & `lucide-react`, and AVIF/WebP image formats.
  - Replaced `Proxy` + per-call `.env` disk reads in `src/components/db/prisma.js` with a direct pooled `PrismaClient` singleton (`max: 10` connections).
  - Optimized `getAuthSession` / `requireRole` to use selective Prisma `select` projections instead of 4-table full joins on every request.
- **Zero-Waterfall Company Portal Session** (`src/components/company/CompanySessionContext.jsx`, `src/app/company/layout.js`):
  - SSR-verified `user` and `company` are injected once from `src/app/company/layout.js` into `CompanySessionProvider`, rendering real company logo, user name, and notifications across `CompanyHeader`, `CompanySidebar`, and `ProfileView` immediately without redundant `/api/auth/me` waterfalls.
- **Resilient API Fetching & Pure-CSS Skeleton Loaders** (`src/components/common/apiFetch.js`, `src/components/common/Skeletons.jsx`, `src/app/loading.js`, `src/app/company/loading.js`, `src/app/interview/loading.js`):
  - Unified `apiFetch` with `credentials: 'include'`, `cache: 'no-store'`, safe JSON content-type checks, automatic single retry on transient errors, and 401 session redirect—eliminating false `"Unable to reach database API."` errors across all company and interview views.
  - Added GPU-accelerated pure-CSS `.hv-skeleton` shimmer animations across public marketing routes, Company Portal shell & views (Dashboard, Candidates, Reviewers, Interviews, Profile, Subscription, Notifications), and the Candidate Interview Room.

### 7. File Organization & Cleanup
- Removed legacy unused components.
- Modular component directories: `src/components/home/`, `src/components/common/`, `src/components/company/`, `src/components/interview/`, `src/components/db/`, `src/components/pages/`, `src/components/product/`, `src/components/policies/`.
- Reusable `MarketingLayout` with unified navbar, footer, and demo booking popup.

### 8. GitHub Integration
- Repository: `https://github.com/talhabangyal/HirevisionAI-Demo.git`.
- Code synced and pushed to `main` branch after every single modification.
- Project verified to build cleanly (`npm run build`) with zero errors.
