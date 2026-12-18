# Communication Club

> *"Success never came in one day, it's a long process."*

A full-stack college **Communication Club** web platform built to help first-year students develop consistent English grammar mastery, active speaking habits, and collaborative momentum.

## Leadership & Credits

- **Developer, Founder & Initiator:** Akshay Dadarya
- **Co-Founder:** Satyam Mishra
- **Supervision:** First Year Department

## Key Features

### For Students
- **Unique Roll Number Accounts:** Register with roll number (example: `0612CS2610007`), full name, email, and password. Every roll number and email is unique; passwords are hashed with **bcrypt**.
- **Roll Number Sign-In:** Quick login using your college roll number and password.
- **Daily Streaks & Credits:** Automatic streak tracking on daily activity, with milestone credit bonuses every 7 consecutive days.
- **Structured Curriculum:** Six-week syllabus covering Articles, Tenses, Subject–Verb Agreement, and Active & Passive Voice with completion tracking.
- **Downloadable PDF Study Library:** Six real generated academic PDF workbooks (Concept Guides + Easy-to-Hard Practice Sets with answer keys).
- **Interactive Practice Studio:** Filter drills by topic and difficulty (Easy, Medium, Hard) with instant explanations and credit rewards.
- **Live Timed Polls & Assigned Tasks:** Vote before countdown timers expire and submit weekly task notes for credits.
- **Timed Tests:** Countdown exam mode with automatic submission at `00:00`, instant grading, and bonus credits.
- **Weekly Leaderboard:** Real-time podium and tabular ranking across streaks, tasks, tests, and weekly credits.

### For Admins
- **Protected Admin Console:** Supports `ADMIN_PASSWORD` environment secret or one-time first-run bcrypt password claim.
- **Timed Poll Builder:** Create polls with custom timer durations and credit rewards, close early, or delete.
- **Syllabus Manager:** Add and remove weekly curriculum units.
- **Task Assignment:** Assign weekly tasks and review student submission notes.
- **Timed Test Creator:** Publish multi-question timed assessments and inspect student results.
- **Student Roster Controls:** Search all students, review streaks/credits/email, ban/unban, or delete accounts.
- **PDF Uploads:** Upload new PDF workbooks directly to **Cloudinary** (or safe local storage when credentials are unset).

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, GSAP (scroll & entrance animations), Lucide React
- **Backend:** Express, TypeScript, CORS, Zod validation, Multer, PDFKit
- **Security:** `bcryptjs` password hashing, HMAC-SHA256 Bearer tokens, safe path confinement, input validation
- **Database & Storage:** MongoDB (Mongoose) with local persistent fallback, Cloudinary PDF uploads with local disk fallback
- **SEO:** Complete OpenGraph & Twitter Cards, Schema.org JSON-LD (`EducationalOrganization` & `WebApplication`), semantic HTML, `robots.txt`, and `sitemap.xml`

## Environment Variables

Copy `.env.example` to `.env` and configure any optional services:

```env
MONGODB_URI=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
ADMIN_PASSWORD=
```

When `MONGODB_URI` or Cloudinary credentials are omitted, the server automatically runs with persistent local JSON storage (`.data/club-db.json`) and local PDF generation (`data/pdfs/`).

## Scripts

```bash
npm run dev      # Start full-stack Express + Vite dev server on port 3000
npm run build    # Build production frontend bundle
npm run lint     # TypeScript type-check
npm test         # Run Node unit tests for core club logic
```

## Documentation

See [`workflow.md`](./workflow.md) for the complete architecture, streak/credit engine rules, and REST API reference.

## Repository

Target repository name: **`communication-club`**
