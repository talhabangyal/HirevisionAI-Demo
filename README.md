# HireVision AI — Autonomous Interview & Proctoring Platform

HireVision AI is a full-stack, multi-tenant enterprise hiring and autonomous AI interview platform built with **Next.js 16 (App Router)**, **PostgreSQL**, **Prisma 7**, **Tailwind CSS**, and a native **C++17 cross-platform desktop lockdown client**.

---

## Project Overview

HireVision AI enables enterprises and talent teams to manage candidates, reviewers, and proctored AI video, voice, and written interviews end-to-end—from public product onboarding to multi-tenant company operations, PKR subscription billing with downloadable PDF invoices, and strict lockdown interview rooms.

### Core Modules

#### 1. Public Marketing & Product Suite (`/`, `/pages/*`, `/product/*`, `/policies/*`)
- **Landing Page**: Announcement bar, brand navbar, hero section with handcrafted 3D isometric ribbed speech bubble (`SpeechBubble3D`), 3D cylinder-backed product cards (**H-Voice**, **H-Screen**, **H-Shield**, **H-Route**), leadership team grid, 3D Möbius ribbon events showcase (`MobiusLoop3D`), enterprise trust logos, metrics cards, customer testimonials slider, CTA banner, footer, and interactive `DemoModal`.
- **Pages & Product Deep-Dives**: `/pages/about`, `/pages/faq`, `/pages/contact`, plus dedicated suite pages for `/product/h-voice`, `/product/h-screen`, `/product/h-shield`, and `/product/h-route`.
- **Compliance & Policies**: `/policies/privacy-policy`, `/policies/terms-of-service`, and `/policies/security-compliance`.

#### 2. Multi-Tenant Authentication & Security (`/auth/login`, `src/proxy.js`)
- **4-Role Architecture**: `ADMIN`, `COMPANY`, `REVIEWER`, and `CANDIDATE`, with strict company linkage (`CandidateProfile.companyId`, `ReviewerProfile.companyId`).
- **Session & Route Protection**: `bcryptjs` password hashing, stateless JWT auth (HTTP-only cookies + Bearer support), Next.js 16 `src/proxy.js`, Server Component layout guards (`src/app/company/layout.js`, `src/app/interview/layout.js`), and `requireRole` API guards.
- **Unified Login**: Company/Admin login (Admin-provisioned accounts only) and Candidate interview login (`/auth/login?mode=interview`).

#### 3. Company Operations Portal (`/company/*`)
- **Dashboard (`/company/dashboard`)**: Dynamic DB-backed `<Company Name> Dashboard` header, live KPI cards, 2-column `AI Scorecard Distribution` and `Active & Scheduled Sessions` row, and a dedicated full-width `Proctoring Flags Requiring Review` section below.
- **Candidate Hub (`/company/candidate`)**: Auto-generated candidate IDs (`cdt-...`), single add, batch CSV import, archive/disable schedules, and responsive tables.
- **Team & Reviewers (`/company/user`)**: Reviewer seat management synced with subscription limits and CSV import.
- **Interview Scheduling (`/company/interview`)**: Multi-product interview creation, automated email dispatch (`src/components/db/mailer.js` + `EmailLog`) with credentials, direct login link, and desktop lockdown download links.
- **Subscription, PKR Billing & PDF Invoices (`/company/subscription`)**:
  - Live usage gauges for AI interviews, candidate pool fair usage, and reviewer seats.
  - **PKR Credit Packs**: `+1,000` (PKR 139,000), `+5,000` (PKR 559,000), and `+10,000` (PKR 979,000) AI interview credits.
  - **Unpaid-to-Paid Flow**: Purchasing a credit pack first generates an unpaid (`PENDING`) invoice with a **NOT PAID** stamp; completing payment (`PATCH /api/company/subscription`) marks the invoice **PAID**, flips the stamp to **PAID**, and credits the subscription atomically.
  - **Invoice Modal & Direct PDF Download (`InvoiceModal.jsx`)**: Branded invoice layout with `/logo/hirevision-logo.svg`, PKR currency formatting, `PAID` / `NOT PAID` rubber stamp, and one-click direct `.pdf` file download.
- **Profile & Notifications (`/company/profile`, `/company/notifications`)**: Personal & company settings, dynamic company logo upload (`/api/upload-company-logo`), and unread notification management.

#### 4. Candidate Proctored Interview Room (`/interview`, `/interview/[id]`)
- **Scheduled Lockout**: Enforced in both backend (`403` before start time) and UI (`InterviewCountdownLock.jsx` live `DD:HH:MM:SS` countdown).
- **4-Step Pre-Flight Setup**: Rules acknowledgement, live camera/mic diagnostics with audio meter, ID-in-hand capture + 5-second 360° room scan, and automatic fullscreen lockdown.
- **Live Proctoring**: Fullscreen exit or tab switch terminates the session and logs a `CRITICAL` `ProctoringFlag`; Video/Audio mode monitors continuous motion deltas; Written mode blocks copy/paste/cut/right-click/drag-drop and restricted shortcuts.

#### 5. Cross-Platform C++17 Desktop Lockdown Client (`desktop-app/`)
- Native lockdown builds for **Windows x64** (`HireVisionLockdown-Windows-x64.exe`), **Universal macOS** (`arm64;x86_64`), and **Linux** (`.deb`), served via `/api/desktop-download?platform=windows|macos|linux`.

#### 6. Performance & UX Architecture
- Zero-waterfall `CompanySessionProvider` hydrated from SSR layouts.
- Resilient `apiFetch` client with automatic single retry and 401 session redirect.
- GPU-accelerated pure-CSS `.hv-skeleton` loaders across public, company, and interview routes.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Database & ORM**: PostgreSQL + Prisma 7 (`@prisma/adapter-pg`, `pg`)
- **Auth & Email**: `bcryptjs`, `jsonwebtoken`, `nodemailer`
- **Styling & UI**: Tailwind CSS, Iconify (`@iconify/react`), Lucide React (`lucide-react`)
- **Desktop Client**: C++17 (Win32 / Cocoa WKWebView / GTK3 WebKitGTK)

---

## Project Structure

```text
src/
├── app/
│   ├── api/            # Auth, Company (dashboard, candidates, users, interviews, subscription), Interview, Uploads
│   ├── auth/           # Unified login & password recovery
│   ├── company/        # Protected Company Portal routes
│   ├── interview/      # Protected Candidate Interview Room routes
│   ├── pages/          # About, FAQ, Contact
│   ├── policies/       # Privacy, Terms, Security & Compliance
│   └── product/        # H-Voice, H-Screen, H-Shield, H-Route
├── components/
│   ├── common/         # apiFetch, Skeletons, MarketingLayout
│   ├── company/        # DashboardView, SubscriptionView, InvoiceModal, CandidateView, UserView, InterviewView, ProfileView
│   ├── db/             # Prisma singleton, auth/RBAC helpers, SMTP mailer
│   ├── home/           # Landing page & 3D SVG components
│   └── interview/      # Proctored interview room & countdown lock
└── proxy.js            # Next.js 16 route protection middleware
prisma/                 # Prisma 7 schema & configuration
desktop-app/            # Native C++17 lockdown client sources & Windows x64 binary
public/                 # Brand logos (/logo/hirevision-logo.svg), avatars, static assets
```

---

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and set `DATABASE_URL`, `JWT_SECRET`, and optional SMTP settings.

3. **Generate Prisma client & sync schema**:
   ```bash
   npm run db:generate
   npm run db:push
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

```bash
npm run build
npm start
```
