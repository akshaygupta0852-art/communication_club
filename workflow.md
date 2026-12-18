# Communication Club — System Workflow & Architecture

> *"Success never came in one day, it's a long process."*

Initiated & developed by **Akshay Dadarya**, co-founded by **Satyam Mishra**, under the supervision of the **First Year Department**.

---

## 1. End-to-End Student Workflow

1. **Registration (`/api/auth/signup`)**
   - Student enters **Roll Number** (e.g., `0612CS2610007`), **Full Name**, **Email**, and **Password**.
   - Roll number is normalized (`trim().toUpperCase()`) and checked against format `^[0-9]{4}[A-Z]{2,4}[0-9]{6,8}$`.
   - Uniqueness is enforced on both `rollNo` and `email`.
   - Passwords are hashed using **bcrypt** (10 salt rounds) before storage.
   - New students start with a **Day 1 streak** and **20 welcome credits**.

2. **Authentication (`/api/auth/login`)**
   - Student signs in using **Roll Number** and **Password**.
   - Server validates the bcrypt hash, confirms the student is not banned, updates the **daily streak** automatically, and returns an HMAC-SHA256 signed Bearer token.

3. **Daily Learning Streak & Credits Engine (`src/utils/clubLogic.ts`)**
   - Same-day activity keeps the streak flat (prevents double counting).
   - Consecutive calendar-day activity increments the streak by `1` (+10 daily bonus credits, **+50 credits** on every 7-day milestone).
   - Missing a calendar day resets the current streak to `1` while preserving `longestStreak`.
   - Credit sources:
     - Daily streak check-in: **+10 pts** (every 7th day: **+50 pts**)
     - Syllabus module completion: **+25 to +40 pts**
     - Practice question mastered: **+10 to +20 pts**
     - Live poll vote: **+15 pts**
     - Assigned task submission: **+30 to +50 pts**
     - Timed test submission: **points/correct + accuracy bonus** (70%+ half bonus, 100% full bonus)

4. **Curriculum, PDFs & Practice**
   - Students inspect structured weekly syllabus modules (`Week 01` through `Week 06+`), download linked **PDFKit-generated** or **Cloudinary-hosted** study guides, and mark modules complete.
   - In the **Practice Studio**, students filter by topic (*Articles, Tenses, Subject-Verb Agreement, Active & Passive Voice*) and difficulty (*Easy, Medium, Hard*). Submitting an answer reveals instant feedback and grammar explanations.

5. **Polls, Assigned Tasks & Timed Tests**
   - **Live Polls**: Each poll shows a real ticking countdown timer derived from `expiresAt`. One vote per student per poll; results update immediately.
   - **Assigned Tasks**: Students submit a short response note before the due date to earn credits.
   - **Timed Tests**: Real countdown exam interface that auto-submits when the timer reaches `00:00` and grades server-side using `gradeSubmission`.

6. **Weekly Leaderboard (`/api/leaderboard`)**
   - Automatically excludes suspended (`isBanned: true`) members.
   - Deterministic tie-breaking: `weeklyCredits DESC` → `streak DESC` → `totalCredits DESC` → `rollNo ASC`.

---

## 2. Admin Console Workflow

1. **First-Run Claim / Login (`/api/auth/admin/*`)**
   - If `ADMIN_PASSWORD` is configured in `.env`, it is verified using constant-time comparison.
   - If unset and no hash exists yet, the Admin tab presents a one-time setup form that bcrypt-hashes and locks the coordinator password.
2. **Capabilities**
   - **Students**: Search roster, view streak/credits/email/roll no., ban/unban accounts, or permanently delete accounts (cascading submissions).
   - **Polls**: Launch timed polls with custom durations (minutes), credit rewards, and 2–6 options; close or delete polls.
   - **Syllabus**: Create or remove curriculum modules (week, category, difficulty, topics, credits).
   - **Tasks**: Assign new weekly tasks with due dates and inspect all student submission notes.
   - **Timed Tests**: Create multi-question timed assessments and inspect student attempt scores.
   - **PDF Library**: Upload PDFs (automatically sent to **Cloudinary** when credentials are set, otherwise stored safely in `data/pdfs/`).

---

## 3. Data Persistence & Storage Architecture

- **Primary Database**: MongoDB via **Mongoose** (`server/mongoModels.ts`) whenever `MONGODB_URI` is provided.
- **Zero-Config Fallback**: Atomic JSON file persistence (`.data/club-db.json`) so the full application runs immediately in preview environments without external credentials.
- **PDF Generation & Media Storage**:
  - Six core curriculum PDFs are generated on boot via `pdfkit` (`server/pdfGenerator.ts`) into `data/pdfs/` with path traversal protection.
  - Admin PDF uploads route to **Cloudinary** (`server/cloudinary.ts`) when `CLOUDINARY_*` environment variables are configured.

---

## 4. API Endpoint Summary

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/overview` | Public | Club metrics & storage mode |
| `GET` | `/api/leaderboard` | Public | Ranked weekly leaderboard |
| `POST` | `/api/auth/signup` | Public | Student signup (unique roll no. & email) |
| `POST` | `/api/auth/login` | Public | Student login (roll no. + password) |
| `GET` | `/api/auth/admin/status` | Public | Check admin setup status |
| `POST` | `/api/auth/admin/setup` | Public (1-time) | Claim initial admin password |
| `POST` | `/api/auth/admin/login` | Public | Admin console sign-in |
| `GET` | `/api/syllabus` | Public | Fetch curriculum modules |
| `POST` | `/api/syllabus/:id/complete` | Student | Mark module complete for credits |
| `GET` | `/api/pdfs` | Public | List downloadable PDF guides |
| `GET` | `/api/pdfs/:id/download` | Public | Stream PDF download |
| `GET` | `/api/polls` | Public / Student | Fetch active & closed polls |
| `POST` | `/api/polls/:id/vote` | Student | Submit poll vote |
| `GET` | `/api/practice` | Public | Filterable practice questions |
| `POST` | `/api/practice/:id/answer` | Student | Grade answer & award credits |
| `GET` | `/api/tasks` | Public / Student | List assigned tasks |
| `POST` | `/api/tasks/:id/submit` | Student | Submit task note for credits |
| `GET` | `/api/tests` | Public / Student | List timed tests |
| `GET` | `/api/tests/:id/start` | Student | Start timed test questions |
| `POST` | `/api/tests/:id/submit` | Student | Grade & record test attempt |
| `GET` | `/api/admin/students` | Admin | View full student directory |
| `PATCH` | `/api/admin/students/:id/ban` | Admin | Ban or unban a student |
| `DELETE` | `/api/admin/students/:id` | Admin | Delete student & submissions |
| `POST` | `/api/admin/polls` | Admin | Launch timed poll |
| `PATCH` | `/api/admin/polls/:id/close` | Admin | Close poll early |
| `DELETE` | `/api/admin/polls/:id` | Admin | Delete poll |
| `POST` | `/api/admin/syllabus` | Admin | Add syllabus unit |
| `PUT` | `/api/admin/syllabus/:id` | Admin | Update syllabus unit |
| `DELETE` | `/api/admin/syllabus/:id` | Admin | Delete syllabus unit |
| `POST` | `/api/admin/tasks` | Admin | Assign new task |
| `DELETE` | `/api/admin/tasks/:id` | Admin | Delete task |
| `POST` | `/api/admin/tests` | Admin | Create timed test |
| `DELETE` | `/api/admin/tests/:id` | Admin | Delete timed test |
| `POST` | `/api/admin/pdfs` | Admin | Upload PDF (Cloudinary / local) |
| `DELETE` | `/api/admin/pdfs/:id` | Admin | Delete PDF resource |
