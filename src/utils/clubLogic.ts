/**
 * Pure domain logic for the Communication Club platform.
 * Shared by backend routes, frontend components, and Node unit tests.
 */

export const ROLL_NO_REGEX = /^[0-9]{4}[A-Z]{2,4}[0-9]{6,8}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalizes a college roll number (e.g., "0612cs2610007 " -> "0612CS2610007").
 */
export function normalizeRollNo(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '');
}

/**
 * Validates roll number format such as 0612CS2610007.
 */
export function isValidRollNo(rollNo: string): boolean {
  const normalized = normalizeRollNo(rollNo);
  return ROLL_NO_REGEX.test(normalized);
}

/**
 * Extracts branch code from roll number (e.g., "0612CS2610007" -> "CS").
 */
export function extractBranchFromRollNo(rollNo: string): string {
  const normalized = normalizeRollNo(rollNo);
  const match = normalized.match(/^[0-9]{4}([A-Z]{2,4})[0-9]{6,8}$/);
  return match ? match[1] : 'GEN';
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim().toLowerCase());
}

/**
 * Formats a Date into a UTC YYYY-MM-DD day key.
 */
export function toDayKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Computes the updated daily streak based on last active day key.
 * - Same day: preserves current streak, marks alreadyCheckedIn = true.
 * - Previous calendar day (difference == 1): increments streak by 1.
 * - Gap > 1 day or null: resets streak to 1.
 */
export function computeUpdatedStreak(
  currentStreak: number,
  longestStreak: number,
  lastActiveDate: string | null,
  todayKey: string = toDayKey(),
): {
  streak: number;
  longestStreak: number;
  lastActiveDate: string;
  incremented: boolean;
  bonusCredits: number;
} {
  if (lastActiveDate === todayKey) {
    const safeStreak = Math.max(1, currentStreak);
    return {
      streak: safeStreak,
      longestStreak: Math.max(longestStreak, safeStreak),
      lastActiveDate: todayKey,
      incremented: false,
      bonusCredits: 0,
    };
  }

  let nextStreak = 1;
  if (lastActiveDate) {
    const prevMs = Date.parse(`${lastActiveDate}T00:00:00Z`);
    const todayMs = Date.parse(`${todayKey}T00:00:00Z`);
    if (!Number.isNaN(prevMs) && !Number.isNaN(todayMs)) {
      const diffDays = Math.round((todayMs - prevMs) / 86_400_000);
      if (diffDays === 1) {
        nextStreak = Math.max(1, currentStreak) + 1;
      }
    }
  }

  const nextLongest = Math.max(longestStreak, nextStreak);
  // Milestone bonus credits every 7 consecutive days
  const bonusCredits = nextStreak % 7 === 0 ? 50 : 10;

  return {
    streak: nextStreak,
    longestStreak: nextLongest,
    lastActiveDate: todayKey,
    incremented: true,
    bonusCredits,
  };
}

export interface GradeableQuestion {
  id: string;
  correctIndex: number;
}

export interface GradingResult {
  score: number;
  total: number;
  accuracy: number;
  creditsEarned: number;
  breakdown: Array<{ questionId: string; selectedIndex: number; correctIndex: number; isCorrect: boolean }>;
}

/**
 * Grades a timed test or practice submission deterministically.
 */
export function gradeSubmission(
  questions: GradeableQuestion[],
  answers: Record<string, number>,
  creditsPerCorrect: number,
  bonusCredits: number = 0,
): GradingResult {
  const total = questions.length;
  let score = 0;
  const breakdown = questions.map((q) => {
    const selectedIndex = typeof answers[q.id] === 'number' ? answers[q.id] : -1;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      questionId: q.id,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
    };
  });

  const accuracy = total === 0 ? 0 : Math.round((score / total) * 100);
  const earnedBonus = total > 0 && score === total ? bonusCredits : accuracy >= 70 ? Math.round(bonusCredits / 2) : 0;
  const creditsEarned = score * creditsPerCorrect + earnedBonus;

  return {
    score,
    total,
    accuracy,
    creditsEarned,
    breakdown,
  };
}

export interface SortableMember {
  id: string;
  rollNo: string;
  name: string;
  branch: string;
  weeklyCredits: number;
  credits: number;
  streak: number;
  completedTaskIds: string[];
  completedTestIds: string[];
  isBanned: boolean;
}

/**
 * Filters banned students and sorts the weekly leaderboard deterministically:
 * weeklyCredits desc -> streak desc -> total credits desc -> rollNo asc.
 */
export function rankWeeklyLeaderboard(members: SortableMember[]) {
  return members
    .filter((m) => !m.isBanned)
    .slice()
    .sort((a, b) => {
      if (b.weeklyCredits !== a.weeklyCredits) return b.weeklyCredits - a.weeklyCredits;
      if (b.streak !== a.streak) return b.streak - a.streak;
      if (b.credits !== a.credits) return b.credits - a.credits;
      return a.rollNo.localeCompare(b.rollNo);
    })
    .map((m, idx) => ({
      rank: idx + 1,
      id: m.id,
      rollNo: m.rollNo,
      name: m.name,
      branch: m.branch,
      weeklyCredits: m.weeklyCredits,
      totalCredits: m.credits,
      streak: m.streak,
      completedTasksCount: m.completedTaskIds.length,
      completedTestsCount: m.completedTestIds.length,
    }));
}

/**
 * Formats seconds remaining into HH:MM:SS or MM:SS.
 */
export function formatCountdown(remainingSeconds: number): string {
  const safe = Math.max(0, Math.floor(remainingSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}
