import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import {
  StudentModel,
  SyllabusModuleModel,
  PdfResourceModel,
  PollModel,
  TaskModel,
  TaskSubmissionModel,
  QuestionModel,
  TimedTestModel,
  TestSubmissionModel,
  ClubConfigModel,
} from './mongoModels.ts';
import {
  SEED_MODULES,
  SEED_PDFS,
  SEED_QUESTIONS,
  SEED_TASKS,
  SEED_TESTS,
  createSeedPolls,
  type StoredModule,
  type StoredPdf,
  type StoredPoll,
  type StoredQuestion,
  type StoredStudent,
  type StoredTask,
  type StoredTaskSubmission,
  type StoredTest,
  type StoredTestSubmission,
} from './seedData.ts';
import { toDayKey } from '../src/utils/clubLogic.ts';

interface LocalDatabase {
  adminPasswordHash: string | null;
  students: StoredStudent[];
  modules: StoredModule[];
  pdfs: StoredPdf[];
  polls: StoredPoll[];
  tasks: StoredTask[];
  taskSubmissions: StoredTaskSubmission[];
  questions: StoredQuestion[];
  tests: StoredTest[];
  testSubmissions: StoredTestSubmission[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.resolve(DATA_DIR, 'club-db.json');

let useMongo = false;
let localDb: LocalDatabase | null = null;

function buildSeedStudents(): StoredStudent[] {
  const today = toDayKey();
  const demoHash = bcrypt.hashSync('ClubDemo@2026', 10);
  // Note: 0612CS2610007 is intentionally NOT seeded so users can test signing up with the example roll number.
  return [
    {
      id: 'stu-1',
      rollNo: '0612CS2610001',
      name: 'Akshay Dadarya',
      email: 'akshay.dadarya@college.edu',
      passwordHash: demoHash,
      branch: 'CS',
      streak: 14,
      longestStreak: 14,
      lastActiveDate: today,
      credits: 485,
      weeklyCredits: 195,
      completedModuleIds: ['mod-1', 'mod-2', 'mod-3', 'mod-4'],
      completedPracticeIds: ['q-art-1', 'q-art-2', 'q-art-3', 'q-ten-1', 'q-ten-2', 'q-sva-1'],
      completedTaskIds: ['task-1', 'task-2'],
      completedTestIds: ['test-1'],
      votedPollIds: ['poll-1'],
      isBanned: false,
      createdAt: '2026-12-01T08:00:00.000Z',
    },
    {
      id: 'stu-2',
      rollNo: '0612CS2610002',
      name: 'Satyam Mishra',
      email: 'satyam.mishra@college.edu',
      passwordHash: demoHash,
      branch: 'CS',
      streak: 11,
      longestStreak: 12,
      lastActiveDate: today,
      credits: 430,
      weeklyCredits: 170,
      completedModuleIds: ['mod-1', 'mod-2', 'mod-3'],
      completedPracticeIds: ['q-art-1', 'q-art-2', 'q-ten-1', 'q-sva-1', 'q-apv-1'],
      completedTaskIds: ['task-1', 'task-2'],
      completedTestIds: ['test-1'],
      votedPollIds: ['poll-2'],
      isBanned: false,
      createdAt: '2026-12-02T08:00:00.000Z',
    },
    {
      id: 'stu-3',
      rollNo: '0612EC2610014',
      name: 'Ananya Verma',
      email: 'ananya.verma@college.edu',
      passwordHash: demoHash,
      branch: 'EC',
      streak: 9,
      longestStreak: 9,
      lastActiveDate: today,
      credits: 360,
      weeklyCredits: 155,
      completedModuleIds: ['mod-1', 'mod-3'],
      completedPracticeIds: ['q-art-1', 'q-ten-1', 'q-ten-2', 'q-sva-2'],
      completedTaskIds: ['task-1'],
      completedTestIds: ['test-1'],
      votedPollIds: [],
      isBanned: false,
      createdAt: '2026-12-03T08:00:00.000Z',
    },
    {
      id: 'stu-4',
      rollNo: '0612ME2610021',
      name: 'Rohan Tiwari',
      email: 'rohan.tiwari@college.edu',
      passwordHash: demoHash,
      branch: 'ME',
      streak: 6,
      longestStreak: 7,
      lastActiveDate: today,
      credits: 275,
      weeklyCredits: 125,
      completedModuleIds: ['mod-1'],
      completedPracticeIds: ['q-art-1', 'q-art-2', 'q-ten-1'],
      completedTaskIds: ['task-1'],
      completedTestIds: [],
      votedPollIds: [],
      isBanned: false,
      createdAt: '2026-12-04T08:00:00.000Z',
    },
    {
      id: 'stu-5',
      rollNo: '0612CS2610038',
      name: 'Priya Patel',
      email: 'priya.patel@college.edu',
      passwordHash: demoHash,
      branch: 'CS',
      streak: 5,
      longestStreak: 8,
      lastActiveDate: today,
      credits: 240,
      weeklyCredits: 105,
      completedModuleIds: ['mod-1', 'mod-2'],
      completedPracticeIds: ['q-art-1', 'q-sva-1'],
      completedTaskIds: [],
      completedTestIds: [],
      votedPollIds: [],
      isBanned: false,
      createdAt: '2026-12-05T08:00:00.000Z',
    },
    {
      id: 'stu-6',
      rollNo: '0612IT2610019',
      name: 'Kabir Sharma',
      email: 'kabir.sharma@college.edu',
      passwordHash: demoHash,
      branch: 'IT',
      streak: 4,
      longestStreak: 4,
      lastActiveDate: today,
      credits: 185,
      weeklyCredits: 90,
      completedModuleIds: ['mod-1'],
      completedPracticeIds: ['q-art-1'],
      completedTaskIds: [],
      completedTestIds: [],
      votedPollIds: [],
      isBanned: false,
      createdAt: '2026-12-06T08:00:00.000Z',
    },
  ];
}

function createInitialLocalDb(): LocalDatabase {
  return {
    adminPasswordHash: null,
    students: buildSeedStudents(),
    modules: structuredClone(SEED_MODULES),
    pdfs: structuredClone(SEED_PDFS),
    polls: createSeedPolls(),
    tasks: structuredClone(SEED_TASKS),
    taskSubmissions: [],
    questions: structuredClone(SEED_QUESTIONS),
    tests: structuredClone(SEED_TESTS),
    testSubmissions: [],
  };
}

function saveLocalDb(): void {
  if (!localDb) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(localDb, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_FILE);
}

function loadLocalDb(): LocalDatabase {
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as LocalDatabase;
      if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.modules)) {
        return parsed;
      }
    } catch {
      // Corrupt file fallback — recreate clean seed
    }
  }
  const fresh = createInitialLocalDb();
  localDb = fresh;
  saveLocalDb();
  return fresh;
}

async function seedMongoIfEmpty(): Promise<void> {
  const modCount = await SyllabusModuleModel.countDocuments();
  if (modCount === 0) {
    await SyllabusModuleModel.insertMany(SEED_MODULES);
  }
  const pdfCount = await PdfResourceModel.countDocuments();
  if (pdfCount === 0) {
    await PdfResourceModel.insertMany(SEED_PDFS);
  }
  const qCount = await QuestionModel.countDocuments();
  if (qCount === 0) {
    await QuestionModel.insertMany(SEED_QUESTIONS);
  }
  const pollCount = await PollModel.countDocuments();
  if (pollCount === 0) {
    await PollModel.insertMany(createSeedPolls());
  }
  const taskCount = await TaskModel.countDocuments();
  if (taskCount === 0) {
    await TaskModel.insertMany(SEED_TASKS);
  }
  const testCount = await TimedTestModel.countDocuments();
  if (testCount === 0) {
    await TimedTestModel.insertMany(SEED_TESTS);
  }
  const stuCount = await StudentModel.countDocuments();
  if (stuCount === 0) {
    await StudentModel.insertMany(buildSeedStudents());
  }
}

export async function initStore(): Promise<{ storageMode: 'mongodb' | 'local' }> {
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
      await seedMongoIfEmpty();
      useMongo = true;
      return { storageMode: 'mongodb' };
    } catch (err) {
      console.warn(
        '[Store] Could not connect to MONGODB_URI; falling back to local persistent JSON store.',
        err instanceof Error ? err.message : err,
      );
    }
  }
  useMongo = false;
  localDb = loadLocalDb();
  return { storageMode: 'local' };
}

export function getStorageMode(): 'mongodb' | 'local' {
  return useMongo ? 'mongodb' : 'local';
}

function stripMongo<T>(doc: unknown): T {
  const obj = typeof (doc as { toObject?: () => unknown })?.toObject === 'function'
    ? ((doc as { toObject: (opts?: { flattenMaps?: boolean }) => Record<string, unknown> }).toObject({ flattenMaps: true }))
    : (doc as Record<string, unknown>);
  if (!obj) return obj as T;
  const copy = { ...obj };
  delete copy._id;
  delete copy.__v;
  if (copy.createdAt instanceof Date) copy.createdAt = copy.createdAt.toISOString();
  if (copy.updatedAt instanceof Date) copy.updatedAt = copy.updatedAt.toISOString();
  return copy as T;
}

function db(): LocalDatabase {
  if (!localDb) localDb = loadLocalDb();
  return localDb;
}

export const store = {
  // --- Admin Config ---
  async getAdminPasswordHash(): Promise<string | null> {
    if (useMongo) {
      const cfg = await ClubConfigModel.findOne({ key: 'club' });
      return cfg?.adminPasswordHash || null;
    }
    return db().adminPasswordHash;
  },

  async setAdminPasswordHash(hash: string): Promise<void> {
    if (useMongo) {
      await ClubConfigModel.findOneAndUpdate(
        { key: 'club' },
        { key: 'club', adminPasswordHash: hash },
        { upsert: true, new: true },
      );
      return;
    }
    db().adminPasswordHash = hash;
    saveLocalDb();
  },

  // --- Students ---
  async listStudents(): Promise<StoredStudent[]> {
    if (useMongo) {
      const docs = await StudentModel.find().sort({ createdAt: -1 });
      return docs.map((d) => stripMongo<StoredStudent>(d));
    }
    return db().students.slice();
  },

  async findStudentById(id: string): Promise<StoredStudent | null> {
    if (useMongo) {
      const doc = await StudentModel.findOne({ id });
      return doc ? stripMongo<StoredStudent>(doc) : null;
    }
    return db().students.find((s) => s.id === id) || null;
  },

  async findStudentByRollNo(rollNo: string): Promise<StoredStudent | null> {
    const normalized = rollNo.trim().toUpperCase();
    if (useMongo) {
      const doc = await StudentModel.findOne({ rollNo: normalized });
      return doc ? stripMongo<StoredStudent>(doc) : null;
    }
    return db().students.find((s) => s.rollNo.toUpperCase() === normalized) || null;
  },

  async findStudentByEmail(email: string): Promise<StoredStudent | null> {
    const normalized = email.trim().toLowerCase();
    if (useMongo) {
      const doc = await StudentModel.findOne({ email: normalized });
      return doc ? stripMongo<StoredStudent>(doc) : null;
    }
    return db().students.find((s) => s.email.toLowerCase() === normalized) || null;
  },

  async createStudent(student: StoredStudent): Promise<StoredStudent> {
    if (useMongo) {
      const created = await StudentModel.create(student);
      return stripMongo<StoredStudent>(created);
    }
    db().students.push(student);
    saveLocalDb();
    return student;
  },

  async updateStudent(id: string, updates: Partial<StoredStudent>): Promise<StoredStudent | null> {
    if (useMongo) {
      const doc = await StudentModel.findOneAndUpdate({ id }, { $set: updates }, { new: true });
      return doc ? stripMongo<StoredStudent>(doc) : null;
    }
    const idx = db().students.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    db().students[idx] = { ...db().students[idx], ...updates };
    saveLocalDb();
    return db().students[idx];
  },

  async deleteStudent(id: string): Promise<boolean> {
    if (useMongo) {
      const res = await StudentModel.deleteOne({ id });
      await TaskSubmissionModel.deleteMany({ studentId: id });
      await TestSubmissionModel.deleteMany({ studentId: id });
      return res.deletedCount > 0;
    }
    const before = db().students.length;
    db().students = db().students.filter((s) => s.id !== id);
    db().taskSubmissions = db().taskSubmissions.filter((t) => t.studentId !== id);
    db().testSubmissions = db().testSubmissions.filter((t) => t.studentId !== id);
    if (db().students.length !== before) {
      saveLocalDb();
      return true;
    }
    return false;
  },

  // --- Syllabus Modules ---
  async listModules(): Promise<StoredModule[]> {
    if (useMongo) {
      const docs = await SyllabusModuleModel.find().sort({ order: 1, week: 1 });
      return docs.map((d) => stripMongo<StoredModule>(d));
    }
    return db().modules.slice().sort((a, b) => a.order - b.order || a.week - b.week);
  },

  async createModule(mod: StoredModule): Promise<StoredModule> {
    if (useMongo) {
      const created = await SyllabusModuleModel.create(mod);
      return stripMongo<StoredModule>(created);
    }
    db().modules.push(mod);
    saveLocalDb();
    return mod;
  },

  async updateModule(id: string, updates: Partial<StoredModule>): Promise<StoredModule | null> {
    if (useMongo) {
      const doc = await SyllabusModuleModel.findOneAndUpdate({ id }, { $set: updates }, { new: true });
      return doc ? stripMongo<StoredModule>(doc) : null;
    }
    const idx = db().modules.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    db().modules[idx] = { ...db().modules[idx], ...updates };
    saveLocalDb();
    return db().modules[idx];
  },

  async deleteModule(id: string): Promise<boolean> {
    if (useMongo) {
      const res = await SyllabusModuleModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = db().modules.length;
    db().modules = db().modules.filter((m) => m.id !== id);
    if (db().modules.length !== before) {
      saveLocalDb();
      return true;
    }
    return false;
  },

  // --- PDFs ---
  async listPdfs(): Promise<StoredPdf[]> {
    if (useMongo) {
      const docs = await PdfResourceModel.find().sort({ createdAt: 1 });
      return docs.map((d) => stripMongo<StoredPdf>(d));
    }
    return db().pdfs.slice();
  },

  async findPdfById(id: string): Promise<StoredPdf | null> {
    if (useMongo) {
      const doc = await PdfResourceModel.findOne({ id });
      return doc ? stripMongo<StoredPdf>(doc) : null;
    }
    return db().pdfs.find((p) => p.id === id) || null;
  },

  async createPdf(pdf: StoredPdf): Promise<StoredPdf> {
    if (useMongo) {
      const created = await PdfResourceModel.create(pdf);
      return stripMongo<StoredPdf>(created);
    }
    db().pdfs.push(pdf);
    saveLocalDb();
    return pdf;
  },

  async incrementPdfDownload(id: string): Promise<StoredPdf | null> {
    if (useMongo) {
      const doc = await PdfResourceModel.findOneAndUpdate(
        { id },
        { $inc: { downloadCount: 1 } },
        { new: true },
      );
      return doc ? stripMongo<StoredPdf>(doc) : null;
    }
    const found = db().pdfs.find((p) => p.id === id);
    if (!found) return null;
    found.downloadCount += 1;
    saveLocalDb();
    return found;
  },

  async deletePdf(id: string): Promise<boolean> {
    if (useMongo) {
      const res = await PdfResourceModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = db().pdfs.length;
    db().pdfs = db().pdfs.filter((p) => p.id !== id);
    if (db().pdfs.length !== before) {
      saveLocalDb();
      return true;
    }
    return false;
  },

  // --- Polls ---
  async listPolls(): Promise<StoredPoll[]> {
    if (useMongo) {
      const docs = await PollModel.find().sort({ createdAt: -1 });
      return docs.map((d) => stripMongo<StoredPoll>(d));
    }
    return db().polls.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async findPollById(id: string): Promise<StoredPoll | null> {
    if (useMongo) {
      const doc = await PollModel.findOne({ id });
      return doc ? stripMongo<StoredPoll>(doc) : null;
    }
    return db().polls.find((p) => p.id === id) || null;
  },

  async createPoll(poll: StoredPoll): Promise<StoredPoll> {
    if (useMongo) {
      const created = await PollModel.create(poll);
      return stripMongo<StoredPoll>(created);
    }
    db().polls.unshift(poll);
    saveLocalDb();
    return poll;
  },

  async updatePoll(id: string, updates: Partial<StoredPoll>): Promise<StoredPoll | null> {
    if (useMongo) {
      const doc = await PollModel.findOneAndUpdate({ id }, { $set: updates }, { new: true });
      return doc ? stripMongo<StoredPoll>(doc) : null;
    }
    const idx = db().polls.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    db().polls[idx] = { ...db().polls[idx], ...updates };
    saveLocalDb();
    return db().polls[idx];
  },

  async deletePoll(id: string): Promise<boolean> {
    if (useMongo) {
      const res = await PollModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = db().polls.length;
    db().polls = db().polls.filter((p) => p.id !== id);
    if (db().polls.length !== before) {
      saveLocalDb();
      return true;
    }
    return false;
  },

  // --- Tasks ---
  async listTasks(): Promise<StoredTask[]> {
    if (useMongo) {
      const docs = await TaskModel.find().sort({ createdAt: -1 });
      return docs.map((d) => stripMongo<StoredTask>(d));
    }
    return db().tasks.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async findTaskById(id: string): Promise<StoredTask | null> {
    if (useMongo) {
      const doc = await TaskModel.findOne({ id });
      return doc ? stripMongo<StoredTask>(doc) : null;
    }
    return db().tasks.find((t) => t.id === id) || null;
  },

  async createTask(task: StoredTask): Promise<StoredTask> {
    if (useMongo) {
      const created = await TaskModel.create(task);
      return stripMongo<StoredTask>(created);
    }
    db().tasks.unshift(task);
    saveLocalDb();
    return task;
  },

  async deleteTask(id: string): Promise<boolean> {
    if (useMongo) {
      const res = await TaskModel.deleteOne({ id });
      await TaskSubmissionModel.deleteMany({ taskId: id });
      return res.deletedCount > 0;
    }
    const before = db().tasks.length;
    db().tasks = db().tasks.filter((t) => t.id !== id);
    db().taskSubmissions = db().taskSubmissions.filter((s) => s.taskId !== id);
    if (db().tasks.length !== before) {
      saveLocalDb();
      return true;
    }
    return false;
  },

  async listTaskSubmissions(): Promise<StoredTaskSubmission[]> {
    if (useMongo) {
      const docs = await TaskSubmissionModel.find().sort({ submittedAt: -1 });
      return docs.map((d) => stripMongo<StoredTaskSubmission>(d));
    }
    return db().taskSubmissions.slice().sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  },

  async createTaskSubmission(sub: StoredTaskSubmission): Promise<StoredTaskSubmission> {
    if (useMongo) {
      const created = await TaskSubmissionModel.create(sub);
      return stripMongo<StoredTaskSubmission>(created);
    }
    db().taskSubmissions.unshift(sub);
    saveLocalDb();
    return sub;
  },

  // --- Practice Questions ---
  async listQuestions(): Promise<StoredQuestion[]> {
    if (useMongo) {
      const docs = await QuestionModel.find().sort({ createdAt: 1 });
      return docs.map((d) => stripMongo<StoredQuestion>(d));
    }
    return db().questions.slice();
  },

  async findQuestionById(id: string): Promise<StoredQuestion | null> {
    if (useMongo) {
      const doc = await QuestionModel.findOne({ id });
      return doc ? stripMongo<StoredQuestion>(doc) : null;
    }
    return db().questions.find((q) => q.id === id) || null;
  },

  // --- Timed Tests ---
  async listTests(): Promise<StoredTest[]> {
    if (useMongo) {
      const docs = await TimedTestModel.find().sort({ createdAt: -1 });
      return docs.map((d) => stripMongo<StoredTest>(d));
    }
    return db().tests.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async findTestById(id: string): Promise<StoredTest | null> {
    if (useMongo) {
      const doc = await TimedTestModel.findOne({ id });
      return doc ? stripMongo<StoredTest>(doc) : null;
    }
    return db().tests.find((t) => t.id === id) || null;
  },

  async createTest(test: StoredTest): Promise<StoredTest> {
    if (useMongo) {
      const created = await TimedTestModel.create(test);
      return stripMongo<StoredTest>(created);
    }
    db().tests.unshift(test);
    saveLocalDb();
    return test;
  },

  async deleteTest(id: string): Promise<boolean> {
    if (useMongo) {
      const res = await TimedTestModel.deleteOne({ id });
      await TestSubmissionModel.deleteMany({ testId: id });
      return res.deletedCount > 0;
    }
    const before = db().tests.length;
    db().tests = db().tests.filter((t) => t.id !== id);
    db().testSubmissions = db().testSubmissions.filter((s) => s.testId !== id);
    if (db().tests.length !== before) {
      saveLocalDb();
      return true;
    }
    return false;
  },

  async listTestSubmissions(): Promise<StoredTestSubmission[]> {
    if (useMongo) {
      const docs = await TestSubmissionModel.find().sort({ submittedAt: -1 });
      return docs.map((d) => stripMongo<StoredTestSubmission>(d));
    }
    return db().testSubmissions.slice().sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  },

  async createTestSubmission(sub: StoredTestSubmission): Promise<StoredTestSubmission> {
    if (useMongo) {
      const created = await TestSubmissionModel.create(sub);
      return stripMongo<StoredTestSubmission>(created);
    }
    db().testSubmissions.unshift(sub);
    saveLocalDb();
    return sub;
  },
};
