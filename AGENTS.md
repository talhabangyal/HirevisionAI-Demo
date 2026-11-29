<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# HireVision AI Agent Instructions & Project Log

## 🚨 MANDATORY WORKFLOW RULES

### 1. Automatic Git Push on Code Changes
> [!IMPORTANT]
> **Every time you add, modify, delete, or update any code or tracked files in this project, you MUST automatically commit the changes and push them to GitHub.**
> - **Remote Repository**: `https://github.com/talhabangyal/HirevisionAI-Demo.git`
> - **Branch**: `main`
> - **Workflow**:
>   1. Stage changes: `git add .`
>   2. Create a clear descriptive commit message: `git commit -m "..."`
>   3. Push immediately to remote: `git push origin main`
>   4. Verify the push succeeded before completing your response.

### 2. Local `md/` Folder for Task & Planning Tracking (DO NOT PUSH TO GITHUB)
> [!IMPORTANT]
> **Maintain a dedicated `md/` folder in the project root to document and track everything we should add, edit, or delete.**
> - **Location**: `c:\Development\hrievision-demo\md\`
> - **Purpose**: Track planned tasks, upcoming features, architectural decisions, and change logs.
> - **Git Exclusion**: The `md/` folder and its `.md` files **MUST NOT** be pushed to GitHub. They are strictly excluded in `.gitignore` (`/md/`, `md/`).
> - **Action Required**: Whenever working on adding, editing, or deleting project features, update the local markdown files in `md/` (e.g. `md/changelog-and-tasks.md`) to keep track of the roadmap.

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

### 2. File Organization & Cleanup
- Removed legacy unused components (`BottomCTA.jsx`, `FAQSection.jsx`, `FeatureSpotlights.jsx`, `GlobalReachSection.jsx`, `LogoTicker.jsx`, `ReportModal.jsx`, `TestimonialsSection.jsx`, `TopFeatures.jsx`).
- Placed all active modular components in `src/components/home/`.
- Created central barrel export at `src/components/home/index.js`.
- Linked all components cleanly into `src/app/page.js`.

### 3. GitHub Integration
- Repository connected to `https://github.com/talhabangyal/HirevisionAI-Demo.git`.
- Code synced and pushed to the `main` branch.
- Project verified to build cleanly (`npm run build`) with zero errors.
