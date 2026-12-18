import { Flame } from 'lucide-react';
import type { LeaderboardEntry, StudentPublic } from '../types';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  student: StudentPublic | null;
}

export function LeaderboardView({ entries, student }: LeaderboardViewProps) {
  const topThree = entries.slice(0, 3);

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 py-12 space-y-10">
      <header className="space-y-2 border-b border-[#E5E0D8] pb-6">
        <p className="text-xs text-[#5C564E]">Weekly Standings · Verified Credits</p>
        <h1 className="font-display text-4xl font-medium text-[#1A1816]">
          Weekly Leaderboard
        </h1>
        <p className="text-base text-[#5C564E] max-w-2xl">
          Earn credits through daily login streaks, polls, grammar practice sets, syllabus
          completions, weekly tasks, and timed tests.
        </p>
      </header>

      {/* Top 3 editorial cards */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {topThree.map((entry) => (
            <article
              key={entry.id}
              className={`bg-white border rounded-lg p-6 space-y-3 ${
                entry.rank === 1 ? 'border-[#8C5A2B]/60' : 'border-[#E5E0D8]'
              }`}
            >
              <p className="text-xs font-mono-nums text-[#8C5A2B] font-semibold">
                Rank {String(entry.rank).padStart(2, '0')} · {entry.branch}
              </p>
              <h2 className="font-display text-2xl font-medium text-[#1A1816]">{entry.name}</h2>
              <p className="text-xs font-mono-nums text-[#5C564E]">{entry.rollNo}</p>
              <div className="pt-3 border-t border-[#E5E0D8] flex items-center justify-between">
                <span className="font-mono-nums text-lg font-semibold text-[#1B3B6F]">
                  {entry.weeklyCredits} pts
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-mono-nums text-[#8C5A2B]">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  {entry.streak}d streak
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full tabular ranking */}
      <div className="bg-white border border-[#E5E0D8] rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-[#E5E0D8] text-xs text-[#5C564E] bg-[#F9F8F6]">
              <th className="py-3.5 px-5 font-medium">Rank</th>
              <th className="py-3.5 px-5 font-medium">Student</th>
              <th className="py-3.5 px-5 font-medium">Roll No.</th>
              <th className="py-3.5 px-5 font-medium text-right">Streak</th>
              <th className="py-3.5 px-5 font-medium text-right">Tasks</th>
              <th className="py-3.5 px-5 font-medium text-right">Tests</th>
              <th className="py-3.5 px-5 font-medium text-right">Weekly Pts</th>
              <th className="py-3.5 px-5 font-medium text-right">Total Pts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E0D8] text-sm">
            {entries.map((entry) => {
              const isMe = student?.id === entry.id;
              return (
                <tr
                  key={entry.id}
                  className={isMe ? 'bg-[#1B3B6F]/6 font-medium' : 'hover:bg-[#F9F8F6]/70'}
                >
                  <td className="py-3.5 px-5 font-mono-nums text-[#5C564E]">
                    {String(entry.rank).padStart(2, '0')}
                  </td>
                  <td className="py-3.5 px-5 text-[#1A1816] font-medium">
                    {entry.name}
                    {isMe && <span className="ml-2 text-xs text-[#1B3B6F]">(You)</span>}
                  </td>
                  <td className="py-3.5 px-5 font-mono-nums text-xs text-[#5C564E]">
                    {entry.rollNo}
                  </td>
                  <td className="py-3.5 px-5 font-mono-nums text-right text-[#8C5A2B]">
                    {entry.streak}d
                  </td>
                  <td className="py-3.5 px-5 font-mono-nums text-right text-[#5C564E]">
                    {entry.completedTasksCount}
                  </td>
                  <td className="py-3.5 px-5 font-mono-nums text-right text-[#5C564E]">
                    {entry.completedTestsCount}
                  </td>
                  <td className="py-3.5 px-5 font-mono-nums text-right font-semibold text-[#1B3B6F]">
                    {entry.weeklyCredits}
                  </td>
                  <td className="py-3.5 px-5 font-mono-nums text-right text-[#1A1816]">
                    {entry.totalCredits}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
