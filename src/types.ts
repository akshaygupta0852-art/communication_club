export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type PracticeCategory =
  | 'Articles'
  | 'Tenses'
  | 'Subject-Verb Agreement'
  | 'Active & Passive Voice';

export type UserRole = 'student' | 'admin';

export interface StudentPublic {
  id: string;
  rollNo: string;
  name: string;
  email: string;
  branch: string;
  streak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  credits: number;
  weeklyCredits: number;
  completedModuleIds: string[];
  completedPracticeIds: string[];
  completedTaskIds: string[];
  completedTestIds: string[];
  votedPollIds: string[];
  isBanned: boolean;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  role: UserRole;
  user?: StudentPublic;
  adminName?: string;
}

export interface SyllabusModule {
  id: string;
  week: number;
  title: string;
  category: string;
  difficulty: Difficulty;
  summary: string;
  topics: string[];
  outcomes: string[];
  credits: number;
  pdfIds: string[];
  order: number;
}

export interface PdfResource {
  id: string;
  title: string;
  category: string;
  difficulty: Difficulty | 'All Levels';
  pages: number;
  description: string;
  fileName: string;
  storageType: 'local' | 'cloudinary';
  cloudinaryUrl?: string;
  downloadCount: number;
  credits: number;
  createdAt: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface PollItem {
  id: string;
  question: string;
  category: string;
  options: PollOption[];
  durationSeconds: number;
  createdAt: string;
  expiresAt: string;
  isClosed: boolean;
  credits: number;
  totalVotes: number;
  userVotedOptionId?: string | null;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  dueDate: string;
  credits: number;
  submissionCount: number;
  createdAt: string;
  isCompletedByUser?: boolean;
  userNote?: string;
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  studentId: string;
  rollNo: string;
  studentName: string;
  note: string;
  submittedAt: string;
}

export interface QuestionItem {
  id: string;
  category: PracticeCategory | string;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  credits: number;
}

export interface TimedTestPublic {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  durationMinutes: number;
  creditsPerCorrect: number;
  bonusCredits: number;
  questionCount: number;
  isActive: boolean;
  createdAt: string;
  submissionCount: number;
  userAttempt?: {
    score: number;
    total: number;
    accuracy: number;
    creditsEarned: number;
    submittedAt: string;
  } | null;
  questions?: Array<{
    id: string;
    prompt: string;
    options: string[];
  }>;
}

export interface TestSubmissionDetail {
  id: string;
  testId: string;
  testTitle: string;
  studentId: string;
  rollNo: string;
  studentName: string;
  score: number;
  total: number;
  accuracy: number;
  creditsEarned: number;
  submittedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  rollNo: string;
  name: string;
  branch: string;
  weeklyCredits: number;
  totalCredits: number;
  streak: number;
  completedTasksCount: number;
  completedTestsCount: number;
}

export interface ClubOverviewStats {
  totalStudents: number;
  activePolls: number;
  pdfCount: number;
  moduleCount: number;
  practiceCount: number;
  activeTests: number;
  storageMode: 'mongodb' | 'local';
  cloudinaryEnabled: boolean;
}
