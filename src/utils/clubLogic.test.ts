import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeRollNo,
  isValidRollNo,
  extractBranchFromRollNo,
  isValidEmail,
  computeUpdatedStreak,
  gradeSubmission,
  rankWeeklyLeaderboard,
  formatCountdown,
} from './clubLogic';

test('roll number normalization, validation, and branch extraction', () => {
  assert.equal(normalizeRollNo(' 0612cs2610007 '), '0612CS2610007');
  assert.equal(isValidRollNo('0612CS2610007'), true);
  assert.equal(isValidRollNo('0612ec2610014'), true);
  assert.equal(isValidRollNo('0612AIML2610001'), true);
  assert.equal(isValidRollNo('12345'), false);
  assert.equal(isValidRollNo(''), false);
  assert.equal(extractBranchFromRollNo('0612CS2610007'), 'CS');
  assert.equal(extractBranchFromRollNo('0612me2610042'), 'ME');
});

test('email validation accepts valid emails and rejects malformed input', () => {
  assert.equal(isValidEmail('student@college.edu'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('a@b'), false);
});

test('streak computation increments consecutively, stays flat same day, and resets after gap', () => {
  // First ever activity
  const day1 = computeUpdatedStreak(0, 0, null, '2026-12-10');
  assert.equal(day1.streak, 1);
  assert.equal(day1.longestStreak, 1);
  assert.equal(day1.incremented, true);
  assert.equal(day1.bonusCredits, 10);

  // Same day repeat should not double-increment
  const sameDay = computeUpdatedStreak(day1.streak, day1.longestStreak, '2026-12-10', '2026-12-10');
  assert.equal(sameDay.streak, 1);
  assert.equal(sameDay.incremented, false);
  assert.equal(sameDay.bonusCredits, 0);

  // Consecutive day increments
  const day2 = computeUpdatedStreak(1, 1, '2026-12-10', '2026-12-11');
  assert.equal(day2.streak, 2);
  assert.equal(day2.incremented, true);

  // 7th consecutive day awards milestone bonus
  const day7 = computeUpdatedStreak(6, 6, '2026-12-16', '2026-12-17');
  assert.equal(day7.streak, 7);
  assert.equal(day7.bonusCredits, 50);

  // Missed day resets streak to 1 but keeps longest streak
  const afterGap = computeUpdatedStreak(7, 7, '2026-12-17', '2026-12-20');
  assert.equal(afterGap.streak, 1);
  assert.equal(afterGap.longestStreak, 7);
  assert.equal(afterGap.incremented, true);
});

test('gradeSubmission scores accurately and applies bonus tiers', () => {
  const questions = [
    { id: 'q1', correctIndex: 1 },
    { id: 'q2', correctIndex: 0 },
    { id: 'q3', correctIndex: 2 },
    { id: 'q4', correctIndex: 3 },
  ];

  const perfect = gradeSubmission(questions, { q1: 1, q2: 0, q3: 2, q4: 3 }, 10, 20);
  assert.equal(perfect.score, 4);
  assert.equal(perfect.accuracy, 100);
  assert.equal(perfect.creditsEarned, 60);

  const passing = gradeSubmission(questions, { q1: 1, q2: 0, q3: 2, q4: 0 }, 10, 20);
  assert.equal(passing.score, 3);
  assert.equal(passing.accuracy, 75);
  assert.equal(passing.creditsEarned, 40);

  const partial = gradeSubmission(questions, { q1: 1, q2: 2 }, 10, 20);
  assert.equal(partial.score, 1);
  assert.equal(partial.accuracy, 25);
  assert.equal(partial.creditsEarned, 10);
});

test('rankWeeklyLeaderboard excludes banned members and breaks ties properly', () => {
  const ranked = rankWeeklyLeaderboard([
    { id: '1', rollNo: '0612CS2610002', name: 'B', branch: 'CS', weeklyCredits: 100, credits: 200, streak: 3, completedTaskIds: [], completedTestIds: [], isBanned: false },
    { id: '2', rollNo: '0612CS2610001', name: 'A', branch: 'CS', weeklyCredits: 100, credits: 200, streak: 5, completedTaskIds: ['t1'], completedTestIds: [], isBanned: false },
    { id: '3', rollNo: '0612CS2610003', name: 'C', branch: 'CS', weeklyCredits: 500, credits: 500, streak: 10, completedTaskIds: [], completedTestIds: [], isBanned: true },
    { id: '4', rollNo: '0612CS2610004', name: 'D', branch: 'CS', weeklyCredits: 180, credits: 180, streak: 2, completedTaskIds: [], completedTestIds: [], isBanned: false },
  ]);

  assert.equal(ranked.length, 3);
  assert.deepEqual(
    ranked.map((r) => r.rollNo),
    ['0612CS2610004', '0612CS2610001', '0612CS2610002'],
  );
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[1].completedTasksCount, 1);
});

test('formatCountdown handles minutes and hours cleanly', () => {
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(65), '01:05');
  assert.equal(formatCountdown(3661), '01:01:01');
  assert.equal(formatCountdown(-10), '00:00');
});
