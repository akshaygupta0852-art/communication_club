import mongoose, { Schema } from 'mongoose';

const studentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    rollNo: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    branch: { type: String, required: true, default: 'CS' },
    streak: { type: Number, default: 1 },
    longestStreak: { type: Number, default: 1 },
    lastActiveDate: { type: String, default: null },
    credits: { type: Number, default: 0 },
    weeklyCredits: { type: Number, default: 0 },
    completedModuleIds: { type: [String], default: [] },
    completedPracticeIds: { type: [String], default: [] },
    completedTaskIds: { type: [String], default: [] },
    completedTestIds: { type: [String], default: [] },
    votedPollIds: { type: [String], default: [] },
    isBanned: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const syllabusModuleSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    week: { type: Number, required: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    summary: { type: String, required: true },
    topics: { type: [String], default: [] },
    outcomes: { type: [String], default: [] },
    credits: { type: Number, default: 25 },
    pdfIds: { type: [String], default: [] },
    order: { type: Number, default: 1 },
  },
  { timestamps: true },
);

const pdfResourceSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard', 'All Levels'], default: 'All Levels' },
    pages: { type: Number, default: 1 },
    description: { type: String, required: true },
    fileName: { type: String, required: true },
    storageType: { type: String, enum: ['local', 'cloudinary'], default: 'local' },
    cloudinaryUrl: { type: String },
    downloadCount: { type: Number, default: 0 },
    credits: { type: Number, default: 10 },
  },
  { timestamps: true },
);

const pollOptionSchema = new Schema(
  {
    id: { type: String, required: true },
    text: { type: String, required: true },
    votes: { type: Number, default: 0 },
  },
  { _id: false },
);

const pollSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    question: { type: String, required: true },
    category: { type: String, default: 'General' },
    options: { type: [pollOptionSchema], required: true },
    durationSeconds: { type: Number, required: true },
    expiresAt: { type: String, required: true },
    isClosed: { type: Boolean, default: false },
    credits: { type: Number, default: 15 },
    voterChoices: { type: Map, of: String, default: {} },
  },
  { timestamps: true },
);

const taskSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, default: 'Practice' },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    dueDate: { type: String, required: true },
    credits: { type: Number, default: 30 },
  },
  { timestamps: true },
);

const taskSubmissionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    taskId: { type: String, required: true, index: true },
    studentId: { type: String, required: true, index: true },
    rollNo: { type: String, required: true },
    studentName: { type: String, required: true },
    note: { type: String, default: '' },
    submittedAt: { type: String, required: true },
  },
  { timestamps: true },
);

const questionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    prompt: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true },
    explanation: { type: String, required: true },
    credits: { type: Number, default: 10 },
  },
  { timestamps: true },
);

const testQuestionSubSchema = new Schema(
  {
    id: { type: String, required: true },
    prompt: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true },
  },
  { _id: false },
);

const timedTestSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    durationMinutes: { type: Number, required: true },
    creditsPerCorrect: { type: Number, default: 10 },
    bonusCredits: { type: Number, default: 25 },
    isActive: { type: Boolean, default: true },
    questions: { type: [testQuestionSubSchema], required: true },
  },
  { timestamps: true },
);

const testSubmissionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    testId: { type: String, required: true, index: true },
    testTitle: { type: String, required: true },
    studentId: { type: String, required: true, index: true },
    rollNo: { type: String, required: true },
    studentName: { type: String, required: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    accuracy: { type: Number, required: true },
    creditsEarned: { type: Number, required: true },
    submittedAt: { type: String, required: true },
  },
  { timestamps: true },
);

const clubConfigSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    adminPasswordHash: { type: String, default: null },
  },
  { timestamps: true },
);

export const StudentModel = mongoose.models.Student || mongoose.model('Student', studentSchema);
export const SyllabusModuleModel =
  mongoose.models.SyllabusModule || mongoose.model('SyllabusModule', syllabusModuleSchema);
export const PdfResourceModel =
  mongoose.models.PdfResource || mongoose.model('PdfResource', pdfResourceSchema);
export const PollModel = mongoose.models.Poll || mongoose.model('Poll', pollSchema);
export const TaskModel = mongoose.models.Task || mongoose.model('Task', taskSchema);
export const TaskSubmissionModel =
  mongoose.models.TaskSubmission || mongoose.model('TaskSubmission', taskSubmissionSchema);
export const QuestionModel = mongoose.models.Question || mongoose.model('Question', questionSchema);
export const TimedTestModel =
  mongoose.models.TimedTest || mongoose.model('TimedTest', timedTestSchema);
export const TestSubmissionModel =
  mongoose.models.TestSubmission || mongoose.model('TestSubmission', testSubmissionSchema);
export const ClubConfigModel =
  mongoose.models.ClubConfig || mongoose.model('ClubConfig', clubConfigSchema);
