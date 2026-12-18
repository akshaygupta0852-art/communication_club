import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { initStore, getStorageMode, store } from './server/store.ts';
import {
  ensureSeedPdfsGenerated,
  PDF_STORAGE_DIR,
  resolveSafePdfPath,
} from './server/pdfGenerator.ts';
import { isCloudinaryConfigured, uploadPdfToCloudinary } from './server/cloudinary.ts';
import {
  computeUpdatedStreak,
  extractBranchFromRollNo,
  gradeSubmission,
  isValidEmail,
  isValidRollNo,
  normalizeRollNo,
  rankWeeklyLeaderboard,
  toDayKey,
} from './src/utils/clubLogic.ts';
import type { StoredStudent } from './server/seedData.ts';

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface TokenPayload {
  sub: string;
  role: 'student' | 'admin';
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>): string {
  const full: TokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const body = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    if (parsed.role !== 'student' && parsed.role !== 'admin') return null;
    return parsed;
  } catch {
    return null;
  }
}

function toPublicStudent(student: StoredStudent) {
  return {
    id: student.id,
    rollNo: student.rollNo,
    name: student.name,
    email: student.email,
    branch: student.branch,
    streak: student.streak,
    longestStreak: student.longestStreak,
    lastActiveDate: student.lastActiveDate,
    credits: student.credits,
    weeklyCredits: student.weeklyCredits,
    completedModuleIds: student.completedModuleIds,
    completedPracticeIds: student.completedPracticeIds,
    completedTaskIds: student.completedTaskIds,
    completedTestIds: student.completedTestIds,
    votedPollIds: student.votedPollIds,
    isBanned: student.isBanned,
    createdAt: student.createdAt,
  };
}

interface AuthedRequest extends Request {
  auth?: TokenPayload;
  student?: StoredStudent;
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

async function attachOptionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (token) {
    const payload = verifyToken(token);
    if (payload) {
      req.auth = payload;
      if (payload.role === 'student') {
        const s = await store.findStudentById(payload.sub);
        if (s && !s.isBanned) req.student = s;
      }
    }
  }
  next();
}

async function requireStudent(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'student') {
    res.status(401).json({ error: 'Invalid or expired student session.' });
    return;
  }
  const student = await store.findStudentById(payload.sub);
  if (!student) {
    res.status(401).json({ error: 'Student account no longer exists.' });
    return;
  }
  if (student.isBanned) {
    res.status(403).json({ error: 'Your account has been suspended by the club admin.' });
    return;
  }
  req.auth = payload;
  req.student = student;
  next();
}

async function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Admin sign-in required.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges required.' });
    return;
  }
  req.auth = payload;
  next();
}

async function applyDailyActivityStreak(student: StoredStudent, extraCredits: number = 0) {
  const update = computeUpdatedStreak(
    student.streak,
    student.longestStreak,
    student.lastActiveDate,
    toDayKey(),
  );
  const earned = extraCredits + update.bonusCredits;
  const updated = await store.updateStudent(student.id, {
    streak: update.streak,
    longestStreak: update.longestStreak,
    lastActiveDate: update.lastActiveDate,
    credits: student.credits + earned,
    weeklyCredits: student.weeklyCredits + earned,
  });
  return { student: updated ?? student, streakIncremented: update.incremented, streakBonus: update.bonusCredits };
}

function makeId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are permitted.'));
    }
  },
});

async function startServer() {
  const { storageMode } = await initStore();
  await ensureSeedPdfsGenerated();

  const app = express();
  app.set('trust proxy', 1);

  // Security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Strict CORS reflecting same-origin or APP_URL (no wildcard on authenticated routes)
  const allowedOrigin = process.env.APP_URL?.trim();
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          origin.includes('localhost') ||
          origin.includes('127.0.0.1') ||
          (allowedOrigin && origin === allowedOrigin)
        ) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: false,
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  app.use(express.json({ limit: '2mb' }));

  // ========================================================================
  // PUBLIC OVERVIEW & LEADERBOARD
  // ========================================================================
  app.get('/api/overview', async (_req, res) => {
    const [students, polls, pdfs, modules, questions, tests] = await Promise.all([
      store.listStudents(),
      store.listPolls(),
      store.listPdfs(),
      store.listModules(),
      store.listQuestions(),
      store.listTests(),
    ]);
    const now = Date.now();
    const activePolls = polls.filter((p) => !p.isClosed && Date.parse(p.expiresAt) > now).length;
    res.json({
      totalStudents: students.filter((s) => !s.isBanned).length,
      activePolls,
      pdfCount: pdfs.length,
      moduleCount: modules.length,
      practiceCount: questions.length,
      activeTests: tests.filter((t) => t.isActive).length,
      storageMode: getStorageMode(),
      cloudinaryEnabled: isCloudinaryConfigured(),
    });
  });

  app.get('/api/leaderboard', async (_req, res) => {
    const students = await store.listStudents();
    const ranked = rankWeeklyLeaderboard(students);
    res.json({ leaderboard: ranked });
  });

  // ========================================================================
  // AUTH: STUDENT SIGNUP, LOGIN, ME & ADMIN SETUP / LOGIN
  // ========================================================================
  const signupSchema = z.object({
    rollNo: z.string().min(6).max(20),
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(120),
    password: z.string().min(6).max(100),
  });

  app.post('/api/auth/signup', async (req, res) => {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all fields with a valid email and password (min 6 characters).' });
      return;
    }

    const rollNo = normalizeRollNo(parsed.data.rollNo);
    const email = parsed.data.email.trim().toLowerCase();

    if (!isValidRollNo(rollNo)) {
      res.status(400).json({
        error: 'Enter a valid roll number format (for example: 0612CS2610007).',
      });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const [existingRoll, existingEmail] = await Promise.all([
      store.findStudentByRollNo(rollNo),
      store.findStudentByEmail(email),
    ]);

    if (existingRoll) {
      res.status(409).json({ error: `Roll number ${rollNo} is already registered.` });
      return;
    }
    if (existingEmail) {
      res.status(409).json({ error: 'That email address is already registered.' });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const today = toDayKey();
    const student: StoredStudent = {
      id: makeId('stu'),
      rollNo,
      name: parsed.data.name,
      email,
      passwordHash,
      branch: extractBranchFromRollNo(rollNo),
      streak: 1,
      longestStreak: 1,
      lastActiveDate: today,
      credits: 20, // Welcome & Day-1 streak credits
      weeklyCredits: 20,
      completedModuleIds: [],
      completedPracticeIds: [],
      completedTaskIds: [],
      completedTestIds: [],
      votedPollIds: [],
      isBanned: false,
      createdAt: new Date().toISOString(),
    };

    try {
      await store.createStudent(student);
    } catch {
      res.status(409).json({ error: 'Roll number or email is already registered.' });
      return;
    }

    const token = signToken({ sub: student.id, role: 'student' });
    res.status(201).json({
      token,
      role: 'student',
      user: toPublicStudent(student),
      message: 'Account created! You earned 20 starter credits and started your Day 1 streak.',
    });
  });

  const loginSchema = z.object({
    rollNo: z.string().min(3).max(20),
    password: z.string().min(1).max(100),
  });

  app.post('/api/auth/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Enter both your roll number and password.' });
      return;
    }

    const rollNo = normalizeRollNo(parsed.data.rollNo);
    const student = await store.findStudentByRollNo(rollNo);
    if (!student) {
      res.status(401).json({ error: 'Invalid roll number or password.' });
      return;
    }

    const match = await bcrypt.compare(parsed.data.password, student.passwordHash);
    if (!match) {
      res.status(401).json({ error: 'Invalid roll number or password.' });
      return;
    }

    if (student.isBanned) {
      res.status(403).json({ error: 'This student account has been suspended by the admin.' });
      return;
    }

    const { student: updated, streakIncremented, streakBonus } = await applyDailyActivityStreak(student, 0);
    const token = signToken({ sub: updated.id, role: 'student' });
    res.json({
      token,
      role: 'student',
      user: toPublicStudent(updated),
      streakIncremented,
      streakBonus,
    });
  });

  app.get('/api/auth/me', attachOptionalAuth, async (req: AuthedRequest, res) => {
    if (!req.auth) {
      res.json({ authenticated: false });
      return;
    }
    if (req.auth.role === 'admin') {
      res.json({ authenticated: true, role: 'admin', adminName: 'Akshay Dadarya (Admin)' });
      return;
    }
    if (!req.student) {
      res.status(401).json({ error: 'Session is no longer valid.' });
      return;
    }
    res.json({ authenticated: true, role: 'student', user: toPublicStudent(req.student) });
  });

  app.get('/api/auth/admin/status', async (_req, res) => {
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const claimedHash = await store.getAdminPasswordHash();
    res.json({
      envConfigured: Boolean(envPass),
      claimed: Boolean(claimedHash),
      needsSetup: !envPass && !claimedHash,
    });
  });

  const adminPassSchema = z.object({
    password: z.string().min(6).max(100),
  });

  // One-time first-run setup when ADMIN_PASSWORD env var is unset and no hash exists yet
  app.post('/api/auth/admin/setup', async (req, res) => {
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const existingHash = await store.getAdminPasswordHash();
    if (envPass || existingHash) {
      res.status(403).json({ error: 'Admin password is already configured.' });
      return;
    }
    const parsed = adminPassSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Admin password must be at least 6 characters.' });
      return;
    }
    const hash = await bcrypt.hash(parsed.data.password, 10);
    await store.setAdminPasswordHash(hash);
    const token = signToken({ sub: 'admin-root', role: 'admin' });
    res.status(201).json({
      token,
      role: 'admin',
      adminName: 'Akshay Dadarya (Admin)',
      message: 'Admin password claimed and hashed securely.',
    });
  });

  app.post('/api/auth/admin/login', async (req, res) => {
    const parsed = z.object({ password: z.string().min(1).max(100) }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Enter the admin password.' });
      return;
    }
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    let valid = false;
    if (envPass) {
      const a = Buffer.from(parsed.data.password);
      const b = Buffer.from(envPass);
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else {
      const storedHash = await store.getAdminPasswordHash();
      if (!storedHash) {
        res.status(400).json({ error: 'No admin password set yet. Complete the first-run setup.' });
        return;
      }
      valid = await bcrypt.compare(parsed.data.password, storedHash);
    }
    if (!valid) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    const token = signToken({ sub: 'admin-root', role: 'admin' });
    res.json({
      token,
      role: 'admin',
      adminName: 'Akshay Dadarya (Admin)',
    });
  });

  // ========================================================================
  // SYLLABUS / CURRICULUM
  // ========================================================================
  app.get('/api/syllabus', async (_req, res) => {
    const modules = await store.listModules();
    res.json({ modules });
  });

  app.post('/api/syllabus/:id/complete', requireStudent, async (req: AuthedRequest, res) => {
    const student = req.student!;
    const modules = await store.listModules();
    const mod = modules.find((m) => m.id === req.params.id);
    if (!mod) {
      res.status(404).json({ error: 'Syllabus module not found.' });
      return;
    }
    if (student.completedModuleIds.includes(mod.id)) {
      res.json({ user: toPublicStudent(student), alreadyCompleted: true, creditsEarned: 0 });
      return;
    }
    const nextIds = [...student.completedModuleIds, mod.id];
    await store.updateStudent(student.id, { completedModuleIds: nextIds });
    student.completedModuleIds = nextIds;
    const { student: updated, streakBonus } = await applyDailyActivityStreak(student, mod.credits);
    res.json({
      user: toPublicStudent(updated),
      creditsEarned: mod.credits + streakBonus,
      alreadyCompleted: false,
    });
  });

  // ========================================================================
  // PDF LIBRARY & REAL DOWNLOADS
  // ========================================================================
  app.get('/api/pdfs', async (_req, res) => {
    const pdfs = await store.listPdfs();
    res.json({ pdfs });
  });

  app.get('/api/pdfs/:id/download', attachOptionalAuth, async (req: AuthedRequest, res) => {
    const pdf = await store.findPdfById(req.params.id);
    if (!pdf) {
      res.status(404).json({ error: 'PDF resource not found.' });
      return;
    }
    await store.incrementPdfDownload(pdf.id);

    if (pdf.storageType === 'cloudinary' && pdf.cloudinaryUrl) {
      try {
        const u = new URL(pdf.cloudinaryUrl);
        if (u.protocol === 'https:' && u.hostname.endsWith('cloudinary.com')) {
          res.redirect(pdf.cloudinaryUrl);
          return;
        }
      } catch {
        // Fallback to local file check
      }
    }

    const safePath = resolveSafePdfPath(pdf.fileName);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).json({ error: 'PDF file is missing on server.' });
      return;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(pdf.fileName)}"`);
    fs.createReadStream(safePath).pipe(res);
  });

  // ========================================================================
  // POLLS WITH TIMERS
  // ========================================================================
  app.get('/api/polls', attachOptionalAuth, async (req: AuthedRequest, res) => {
    const polls = await store.listPolls();
    const studentId = req.student?.id;
    const response = polls.map((p) => {
      const totalVotes = p.options.reduce((sum, o) => sum + o.votes, 0);
      const userVotedOptionId = studentId ? p.voterChoices?.[studentId] ?? null : null;
      return {
        id: p.id,
        question: p.question,
        category: p.category,
        options: p.options,
        durationSeconds: p.durationSeconds,
        createdAt: p.createdAt,
        expiresAt: p.expiresAt,
        isClosed: p.isClosed || Date.parse(p.expiresAt) <= Date.now(),
        credits: p.credits,
        totalVotes,
        userVotedOptionId,
      };
    });
    res.json({ polls: response });
  });

  app.post('/api/polls/:id/vote', requireStudent, async (req: AuthedRequest, res) => {
    const student = req.student!;
    const parsed = z.object({ optionId: z.string().min(1) }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Select a poll option.' });
      return;
    }
    const poll = await store.findPollById(req.params.id);
    if (!poll) {
      res.status(404).json({ error: 'Poll not found.' });
      return;
    }
    if (poll.isClosed || Date.parse(poll.expiresAt) <= Date.now()) {
      res.status(400).json({ error: 'This poll timer has ended.' });
      return;
    }
    if (poll.voterChoices?.[student.id]) {
      res.status(409).json({ error: 'You have already voted in this poll.' });
      return;
    }
    const optIndex = poll.options.findIndex((o) => o.id === parsed.data.optionId);
    if (optIndex === -1) {
      res.status(400).json({ error: 'Selected option does not exist.' });
      return;
    }

    const updatedOptions = poll.options.map((o, idx) =>
      idx === optIndex ? { ...o, votes: o.votes + 1 } : o,
    );
    const updatedVoterChoices = { ...(poll.voterChoices || {}), [student.id]: parsed.data.optionId };
    await store.updatePoll(poll.id, {
      options: updatedOptions,
      voterChoices: updatedVoterChoices,
    });

    const nextVoted = student.votedPollIds.includes(poll.id)
      ? student.votedPollIds
      : [...student.votedPollIds, poll.id];
    await store.updateStudent(student.id, { votedPollIds: nextVoted });
    student.votedPollIds = nextVoted;
    const { student: updatedStudent, streakBonus } = await applyDailyActivityStreak(student, poll.credits);

    res.json({
      poll: {
        id: poll.id,
        question: poll.question,
        category: poll.category,
        options: updatedOptions,
        durationSeconds: poll.durationSeconds,
        createdAt: poll.createdAt,
        expiresAt: poll.expiresAt,
        isClosed: false,
        credits: poll.credits,
        totalVotes: updatedOptions.reduce((sum, o) => sum + o.votes, 0),
        userVotedOptionId: parsed.data.optionId,
      },
      user: toPublicStudent(updatedStudent),
      creditsEarned: poll.credits + streakBonus,
    });
  });

  // ========================================================================
  // INTERACTIVE ENGLISH PRACTICE
  // ========================================================================
  app.get('/api/practice', async (req, res) => {
    const questions = await store.listQuestions();
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty : '';
    const filtered = questions.filter((q) => {
      if (category && category !== 'All' && q.category !== category) return false;
      if (difficulty && difficulty !== 'All' && q.difficulty !== difficulty) return false;
      return true;
    });
    res.json({ questions: filtered });
  });

  app.post('/api/practice/:id/answer', requireStudent, async (req: AuthedRequest, res) => {
    const student = req.student!;
    const parsed = z.object({ selectedIndex: z.number().int().min(0).max(5) }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Choose an answer option.' });
      return;
    }
    const question = await store.findQuestionById(req.params.id);
    if (!question) {
      res.status(404).json({ error: 'Practice question not found.' });
      return;
    }

    const isCorrect = parsed.data.selectedIndex === question.correctIndex;
    let creditsEarned = 0;
    let updatedStudent = student;

    if (isCorrect && !student.completedPracticeIds.includes(question.id)) {
      const nextCompleted = [...student.completedPracticeIds, question.id];
      await store.updateStudent(student.id, { completedPracticeIds: nextCompleted });
      student.completedPracticeIds = nextCompleted;
      const result = await applyDailyActivityStreak(student, question.credits);
      updatedStudent = result.student;
      creditsEarned = question.credits + result.streakBonus;
    }

    res.json({
      isCorrect,
      correctIndex: question.correctIndex,
      explanation: question.explanation,
      creditsEarned,
      user: toPublicStudent(updatedStudent),
    });
  });

  // ========================================================================
  // ASSIGNED TASKS
  // ========================================================================
  app.get('/api/tasks', attachOptionalAuth, async (req: AuthedRequest, res) => {
    const [tasks, submissions] = await Promise.all([
      store.listTasks(),
      store.listTaskSubmissions(),
    ]);
    const studentId = req.student?.id;
    const response = tasks.map((t) => {
      const taskSubs = submissions.filter((s) => s.taskId === t.id);
      const mine = studentId ? taskSubs.find((s) => s.studentId === studentId) : undefined;
      return {
        ...t,
        submissionCount: taskSubs.length,
        isCompletedByUser: Boolean(mine),
        userNote: mine?.note ?? '',
      };
    });
    res.json({ tasks: response });
  });

  app.post('/api/tasks/:id/submit', requireStudent, async (req: AuthedRequest, res) => {
    const student = req.student!;
    const parsed = z.object({ note: z.string().trim().min(5).max(1000) }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Write a short summary or response (at least 5 characters).' });
      return;
    }
    const task = await store.findTaskById(req.params.id);
    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    if (student.completedTaskIds.includes(task.id)) {
      res.status(409).json({ error: 'You have already submitted this task.' });
      return;
    }

    await store.createTaskSubmission({
      id: makeId('tsub'),
      taskId: task.id,
      studentId: student.id,
      rollNo: student.rollNo,
      studentName: student.name,
      note: parsed.data.note,
      submittedAt: new Date().toISOString(),
    });

    const nextTasks = [...student.completedTaskIds, task.id];
    await store.updateStudent(student.id, { completedTaskIds: nextTasks });
    student.completedTaskIds = nextTasks;
    const { student: updated, streakBonus } = await applyDailyActivityStreak(student, task.credits);

    res.status(201).json({
      user: toPublicStudent(updated),
      creditsEarned: task.credits + streakBonus,
      message: 'Task submitted successfully.',
    });
  });

  // ========================================================================
  // TIMED TESTS
  // ========================================================================
  app.get('/api/tests', attachOptionalAuth, async (req: AuthedRequest, res) => {
    const [tests, submissions] = await Promise.all([
      store.listTests(),
      store.listTestSubmissions(),
    ]);
    const studentId = req.student?.id;
    const response = tests.map((t) => {
      const testSubs = submissions.filter((s) => s.testId === t.id);
      const mine = studentId ? testSubs.find((s) => s.studentId === studentId) : undefined;
      return {
        id: t.id,
        title: t.title,
        description: t.description,
        category: t.category,
        difficulty: t.difficulty,
        durationMinutes: t.durationMinutes,
        creditsPerCorrect: t.creditsPerCorrect,
        bonusCredits: t.bonusCredits,
        questionCount: t.questions.length,
        isActive: t.isActive,
        createdAt: t.createdAt,
        submissionCount: testSubs.length,
        userAttempt: mine
          ? {
              score: mine.score,
              total: mine.total,
              accuracy: mine.accuracy,
              creditsEarned: mine.creditsEarned,
              submittedAt: mine.submittedAt,
            }
          : null,
      };
    });
    res.json({ tests: response });
  });

  app.get('/api/tests/:id/start', requireStudent, async (req: AuthedRequest, res) => {
    const test = await store.findTestById(req.params.id);
    if (!test || !test.isActive) {
      res.status(404).json({ error: 'Active test not found.' });
      return;
    }
    res.json({
      test: {
        id: test.id,
        title: test.title,
        description: test.description,
        category: test.category,
        difficulty: test.difficulty,
        durationMinutes: test.durationMinutes,
        creditsPerCorrect: test.creditsPerCorrect,
        bonusCredits: test.bonusCredits,
        questionCount: test.questions.length,
        questions: test.questions.map((q) => ({
          id: q.id,
          prompt: q.prompt,
          options: q.options,
        })),
      },
    });
  });

  app.post('/api/tests/:id/submit', requireStudent, async (req: AuthedRequest, res) => {
    const student = req.student!;
    const parsed = z
      .object({ answers: z.record(z.string(), z.number().int().min(0).max(5)) })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid test submission payload.' });
      return;
    }
    const test = await store.findTestById(req.params.id);
    if (!test) {
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    if (student.completedTestIds.includes(test.id)) {
      res.status(409).json({ error: 'You have already attempted this timed test.' });
      return;
    }

    const result = gradeSubmission(
      test.questions.map((q) => ({ id: q.id, correctIndex: q.correctIndex })),
      parsed.data.answers,
      test.creditsPerCorrect,
      test.bonusCredits,
    );

    const submittedAt = new Date().toISOString();
    await store.createTestSubmission({
      id: makeId('testsub'),
      testId: test.id,
      testTitle: test.title,
      studentId: student.id,
      rollNo: student.rollNo,
      studentName: student.name,
      score: result.score,
      total: result.total,
      accuracy: result.accuracy,
      creditsEarned: result.creditsEarned,
      submittedAt,
    });

    const nextTests = [...student.completedTestIds, test.id];
    await store.updateStudent(student.id, { completedTestIds: nextTests });
    student.completedTestIds = nextTests;
    const { student: updated, streakBonus } = await applyDailyActivityStreak(student, result.creditsEarned);

    res.status(201).json({
      result: {
        ...result,
        creditsEarned: result.creditsEarned + streakBonus,
        submittedAt,
      },
      user: toPublicStudent(updated),
    });
  });

  // ========================================================================
  // ADMIN CONSOLE ROUTES (RBAC PROTECTED)
  // ========================================================================
  app.get('/api/admin/students', requireAdmin, async (_req, res) => {
    const students = await store.listStudents();
    res.json({ students: students.map(toPublicStudent) });
  });

  app.patch('/api/admin/students/:id/ban', requireAdmin, async (req, res) => {
    const parsed = z.object({ isBanned: z.boolean() }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Provide isBanned boolean.' });
      return;
    }
    const updated = await store.updateStudent(req.params.id, { isBanned: parsed.data.isBanned });
    if (!updated) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    res.json({ student: toPublicStudent(updated) });
  });

  app.delete('/api/admin/students/:id', requireAdmin, async (req, res) => {
    const removed = await store.deleteStudent(req.params.id);
    if (!removed) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  app.get('/api/admin/submissions', requireAdmin, async (_req, res) => {
    const [taskSubmissions, testSubmissions] = await Promise.all([
      store.listTaskSubmissions(),
      store.listTestSubmissions(),
    ]);
    res.json({ taskSubmissions, testSubmissions });
  });

  // Admin: Polls
  const createPollSchema = z.object({
    question: z.string().trim().min(5).max(240),
    category: z.string().trim().min(2).max(50).default('Club Session'),
    options: z.array(z.string().trim().min(1).max(120)).min(2).max(6),
    durationMinutes: z.number().min(1).max(10080),
    credits: z.number().int().min(5).max(100).default(15),
  });

  app.post('/api/admin/polls', requireAdmin, async (req, res) => {
    const parsed = createPollSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Enter a poll question, 2–6 options, and a valid timer duration.' });
      return;
    }
    const now = Date.now();
    const durationSeconds = Math.round(parsed.data.durationMinutes * 60);
    const poll = await store.createPoll({
      id: makeId('poll'),
      question: parsed.data.question,
      category: parsed.data.category,
      options: parsed.data.options.map((text, idx) => ({ id: `opt-${idx + 1}`, text, votes: 0 })),
      durationSeconds,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + durationSeconds * 1000).toISOString(),
      isClosed: false,
      credits: parsed.data.credits,
      voterChoices: {},
    });
    res.status(201).json({
      poll: {
        ...poll,
        totalVotes: 0,
      },
    });
  });

  app.patch('/api/admin/polls/:id/close', requireAdmin, async (req, res) => {
    const updated = await store.updatePoll(req.params.id, { isClosed: true });
    if (!updated) {
      res.status(404).json({ error: 'Poll not found.' });
      return;
    }
    res.json({ poll: updated });
  });

  app.delete('/api/admin/polls/:id', requireAdmin, async (req, res) => {
    const deleted = await store.deletePoll(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Poll not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Admin: Syllabus CRUD
  const moduleSchema = z.object({
    week: z.number().int().min(1).max(52),
    title: z.string().trim().min(3).max(120),
    category: z.string().trim().min(2).max(60),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']),
    summary: z.string().trim().min(10).max(500),
    topics: z.array(z.string().trim().min(1)).min(1),
    outcomes: z.array(z.string().trim().min(1)).default([]),
    credits: z.number().int().min(5).max(200).default(25),
    pdfIds: z.array(z.string()).default([]),
  });

  app.post('/api/admin/syllabus', requireAdmin, async (req, res) => {
    const parsed = moduleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Complete all required syllabus module fields.' });
      return;
    }
    const existing = await store.listModules();
    const created = await store.createModule({
      id: makeId('mod'),
      ...parsed.data,
      order: existing.length + 1,
    });
    res.status(201).json({ module: created });
  });

  app.put('/api/admin/syllabus/:id', requireAdmin, async (req, res) => {
    const parsed = moduleSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid syllabus update payload.' });
      return;
    }
    const updated = await store.updateModule(req.params.id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Syllabus module not found.' });
      return;
    }
    res.json({ module: updated });
  });

  app.delete('/api/admin/syllabus/:id', requireAdmin, async (req, res) => {
    const deleted = await store.deleteModule(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Syllabus module not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Admin: Tasks
  const taskSchema = z.object({
    title: z.string().trim().min(3).max(140),
    description: z.string().trim().min(10).max(1000),
    category: z.string().trim().min(2).max(50).default('Grammar'),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']).default('Medium'),
    dueDate: z.string().trim().min(8).max(20),
    credits: z.number().int().min(5).max(200).default(30),
  });

  app.post('/api/admin/tasks', requireAdmin, async (req, res) => {
    const parsed = taskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Provide a valid task title, description, and due date.' });
      return;
    }
    const created = await store.createTask({
      id: makeId('task'),
      ...parsed.data,
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ task: { ...created, submissionCount: 0 } });
  });

  app.delete('/api/admin/tasks/:id', requireAdmin, async (req, res) => {
    const deleted = await store.deleteTask(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Admin: Timed Tests
  const createTestSchema = z.object({
    title: z.string().trim().min(3).max(140),
    description: z.string().trim().min(8).max(500),
    category: z.string().trim().min(2).max(60),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']).default('Medium'),
    durationMinutes: z.number().int().min(1).max(180),
    creditsPerCorrect: z.number().int().min(5).max(50).default(10),
    bonusCredits: z.number().int().min(0).max(100).default(20),
    questions: z
      .array(
        z.object({
          prompt: z.string().trim().min(5).max(300),
          options: z.array(z.string().trim().min(1).max(160)).min(2).max(4),
          correctIndex: z.number().int().min(0).max(3),
        }),
      )
      .min(1)
      .max(50),
  });

  app.post('/api/admin/tests', requireAdmin, async (req, res) => {
    const parsed = createTestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Provide a valid test title, time limit, and at least one question.' });
      return;
    }
    const created = await store.createTest({
      id: makeId('test'),
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      difficulty: parsed.data.difficulty,
      durationMinutes: parsed.data.durationMinutes,
      creditsPerCorrect: parsed.data.creditsPerCorrect,
      bonusCredits: parsed.data.bonusCredits,
      isActive: true,
      createdAt: new Date().toISOString(),
      questions: parsed.data.questions.map((q, idx) => ({
        id: `q-${idx + 1}`,
        prompt: q.prompt,
        options: q.options,
        correctIndex: Math.min(q.correctIndex, q.options.length - 1),
      })),
    });
    res.status(201).json({ test: created });
  });

  app.delete('/api/admin/tests/:id', requireAdmin, async (req, res) => {
    const deleted = await store.deleteTest(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Test not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Admin: PDF Upload (Cloudinary if configured, local safe storage otherwise)
  app.post('/api/admin/pdfs', requireAdmin, upload.single('file'), async (req, res) => {
    const file = req.file;
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const category = typeof req.body.category === 'string' ? req.body.category.trim() : 'Grammar';
    const difficulty = (
      ['Easy', 'Medium', 'Hard', 'All Levels'].includes(req.body.difficulty)
        ? req.body.difficulty
        : 'All Levels'
    ) as 'Easy' | 'Medium' | 'Hard' | 'All Levels';
    const description =
      typeof req.body.description === 'string' && req.body.description.trim()
        ? req.body.description.trim()
        : 'Uploaded study guide for Communication Club members.';

    if (!file || title.length < 3) {
      res.status(400).json({ error: 'Attach a PDF file and provide a title (min 3 characters).' });
      return;
    }

    const id = makeId('pdf');
    let storageType: 'local' | 'cloudinary' = 'local';
    let cloudinaryUrl: string | undefined;
    const safeSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48);
    const fileName = `${safeSlug}-${id}.pdf`;

    if (isCloudinaryConfigured()) {
      try {
        const uploaded = await uploadPdfToCloudinary(file.buffer, id);
        if (uploaded) {
          storageType = 'cloudinary';
          cloudinaryUrl = uploaded.secureUrl;
        }
      } catch (err) {
        console.warn('[Cloudinary] Upload failed, storing locally instead:', err instanceof Error ? err.message : err);
      }
    }

    if (storageType === 'local') {
      fs.mkdirSync(PDF_STORAGE_DIR, { recursive: true });
      const resolved = resolveSafePdfPath(fileName);
      if (!resolved) {
        res.status(400).json({ error: 'Invalid filename.' });
        return;
      }
      fs.writeFileSync(resolved, file.buffer);
    }

    const created = await store.createPdf({
      id,
      title,
      category,
      difficulty,
      pages: 1,
      description,
      fileName,
      storageType,
      cloudinaryUrl,
      downloadCount: 0,
      credits: 10,
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ pdf: created });
  });

  app.delete('/api/admin/pdfs/:id', requireAdmin, async (req, res) => {
    const pdf = await store.findPdfById(req.params.id);
    if (!pdf) {
      res.status(404).json({ error: 'PDF not found.' });
      return;
    }
    await store.deletePdf(pdf.id);
    if (pdf.storageType === 'local') {
      const safePath = resolveSafePdfPath(pdf.fileName);
      if (safePath && fs.existsSync(safePath)) {
        fs.unlinkSync(safePath);
      }
    }
    res.json({ deleted: true });
  });

  // Error handler (multer & unexpected errors)
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err.message?.includes('Only PDF')) {
      res.status(400).json({ error: err.message });
      return;
    }
    console.error('[Server Error]', err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  });

  // ========================================================================
  // VITE DEV MIDDLEWARE / PRODUCTION STATIC ASSETS
  // ========================================================================
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Communication Club server running on http://localhost:${PORT} (storage: ${storageMode}, cloudinary: ${
        isCloudinaryConfigured() ? 'enabled' : 'local fallback'
      })`,
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
