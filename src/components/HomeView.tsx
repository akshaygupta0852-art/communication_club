import { ArrowRight, BookOpen, CheckCircle2, Flame, FileText, Timer, Trophy } from 'lucide-react';
import type {
  ClubOverviewStats,
  LeaderboardEntry,
  PollItem,
  StudentPublic,
} from '../types';
import type { AppView } from './Navbar';

interface HomeViewProps {
  stats: ClubOverviewStats | null;
  topLeaders: LeaderboardEntry[];
  activePoll: PollItem | null;
  student: StudentPublic | null;
  onNavigate: (view: AppView) => void;
  onOpenAuth: (tab?: 'login' | 'signup' | 'admin') => void;
}

const HERO_IMG = '/src/assets/images/hero_communication_seminar_1797629890258.jpg';
const LIBRARY_IMG = '/src/assets/images/library_grammar_archive_1797629889623.jpg';
const SPEAKING_IMG = '/src/assets/images/practice_public_speaking_1797629892983.jpg';
const COURTYARD_IMG = '/src/assets/images/campus_debate_courtyard_1797629891293.jpg';

export function HomeView({
  stats,
  topLeaders,
  activePoll,
  student,
  onNavigate,
  onOpenAuth,
}: HomeViewProps) {
  return (
    <div className="space-y-20 pb-8">
      {/* 1. Editorial Split Hero */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6 gsap-hero">
            <p className="text-xs font-medium tracking-wide text-[#5C564E]">
              First Year Department · College English Initiative
            </p>
            <h1 className="font-display text-[clamp(2.4rem,4.4vw,3.85rem)] font-medium leading-[1.08] tracking-tight text-[#1A1816] text-balance">
              Build fluent, fearless English one day at a time.
            </h1>
            <p className="text-base sm:text-lg text-[#5C564E] leading-relaxed max-w-xl">
              Follow a structured grammar curriculum, download study PDFs, practice
              from easy to hard, vote in timed polls, and climb the weekly club leaderboard.
            </p>

            {student && (
              <div className="py-3 px-4 bg-white border border-[#E5E0D8] rounded-md inline-flex flex-wrap items-center gap-x-5 gap-y-2 text-sm w-fit">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#8C5A2B]">
                  <Flame className="w-4 h-4" aria-hidden="true" />
                  <span className="font-mono-nums">{student.streak}</span> day streak
                </span>
                <span className="text-[#E5E0D8]" aria-hidden="true">·</span>
                <span className="text-[#1A1816]">
                  <span className="font-mono-nums font-semibold">{student.credits}</span> total credits
                </span>
                <span className="text-[#E5E0D8]" aria-hidden="true">·</span>
                <span className="font-mono-nums text-[#5C564E]">{student.rollNo}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {student ? (
                <button
                  type="button"
                  onClick={() => onNavigate('practice')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors cursor-pointer"
                >
                  Continue Practice
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors cursor-pointer"
                >
                  Register with Roll No.
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('library')}
                className="inline-flex items-center gap-1.5 px-0 sm:px-3 py-3 text-sm font-medium text-[#1A1816] hover:text-[#1B3B6F] underline underline-offset-4 transition-colors cursor-pointer"
              >
                Browse PDF Guides
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 gsap-hero">
            <div className="relative h-full min-h-[300px] lg:min-h-[430px] rounded-lg overflow-hidden bg-[#EBE6DF] border border-[#E5E0D8]">
              <img
                src={HERO_IMG}
                alt="College students participating in a Communication Club English seminar around an oak library table"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-[#5C564E] mt-2.5 italic">
              Fig. 1 — Weekly English seminar and peer feedback circle, First Year Department.
            </p>
          </div>
        </div>

        {/* 4-column summary strip below hero */}
        <div className="mt-12 pt-8 border-t border-[#E5E0D8] grid grid-cols-2 lg:grid-cols-4 gap-8 gsap-reveal">
          <div>
            <p className="font-mono-nums text-3xl font-semibold text-[#1A1816]">
              {stats?.totalStudents ?? 6}
            </p>
            <p className="text-sm text-[#5C564E] mt-1">Active club members</p>
          </div>
          <div>
            <p className="font-mono-nums text-3xl font-semibold text-[#1A1816]">
              {stats?.moduleCount ?? 6}
            </p>
            <p className="text-sm text-[#5C564E] mt-1">Structured syllabus units</p>
          </div>
          <div>
            <p className="font-mono-nums text-3xl font-semibold text-[#1A1816]">
              {stats?.pdfCount ?? 6}
            </p>
            <p className="text-sm text-[#5C564E] mt-1">Downloadable PDF workbooks</p>
          </div>
          <div>
            <p className="font-mono-nums text-3xl font-semibold text-[#1A1816]">
              {stats?.activePolls ?? 2}
            </p>
            <p className="text-sm text-[#5C564E] mt-1">Live timed polls open</p>
          </div>
        </div>
      </section>

      {/* 2. Featured Quote & Founding Leadership */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 gsap-reveal">
        <div className="border-y border-[#E5E0D8] py-12 text-center space-y-6">
          <blockquote className="font-display italic text-[clamp(1.6rem,3vw,2.35rem)] text-[#1B3B6F] leading-snug max-w-3xl mx-auto text-balance">
            &ldquo;Success never came in one day, it&rsquo;s a long process.&rdquo;
          </blockquote>
          <p className="text-sm text-[#5C564E]">
            Initiated &amp; developed by <strong className="font-semibold text-[#1A1816]">Akshay Dadarya</strong>
            {' '}
            <span className="mx-1.5 text-[#C9C2B6]" aria-hidden="true">·</span>
            {' '}
            Co-founded by <strong className="font-semibold text-[#1A1816]">Satyam Mishra</strong>
            {' '}
            <span className="mx-1.5 text-[#C9C2B6]" aria-hidden="true">·</span>
            {' '}
            Supervised by <strong className="font-semibold text-[#1A1816]">First Year Department</strong>
          </p>
        </div>
      </section>

      {/* 3. Editorial Feature Pair: PDF Library & Practice Studio */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 gsap-reveal">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl font-medium text-[#1A1816]">
              Study resources &amp; daily drills
            </h2>
            <p className="text-sm text-[#5C564E] mt-1.5">
              Move cleanly from clear grammar theory to Easy, Medium, and Hard exercises.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('curriculum')}
            className="text-sm font-medium text-[#1B3B6F] hover:underline inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            View full syllabus
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <article className="bg-white border border-[#E5E0D8] rounded-lg overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#EBE6DF] overflow-hidden">
              <img
                src={LIBRARY_IMG}
                alt="Printed English grammar workbooks and fountain pen on a pale study desk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-[#5C564E]">
                Archive · {stats?.pdfCount ?? 6} PDF Guides · Free Download
              </p>
              <h3 className="font-display text-2xl font-medium text-[#1A1816] mt-2">
                Curated Grammar PDFs
              </h3>
              <p className="text-sm text-[#5C564E] leading-relaxed mt-2 flex-1">
                Download printable notes on Articles, 12 Tenses Classification, Subject–Verb
                Agreement rules, and Active/Passive Voice conversions with answer keys.
              </p>
              <div className="mt-5 pt-4 border-t border-[#E5E0D8] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onNavigate('library')}
                  className="text-sm font-semibold text-[#1B3B6F] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  Open PDF Library
                </button>
                <span className="text-xs font-mono-nums text-[#5C564E]">Easy to Hard</span>
              </div>
            </div>
          </article>

          <article className="bg-white border border-[#E5E0D8] rounded-lg overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#EBE6DF] overflow-hidden">
              <img
                src={SPEAKING_IMG}
                alt="Student practicing articulate public speaking at a wooden university lectern"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-[#5C564E]">
                Interactive · {stats?.practiceCount ?? 24} Exercises · Instant Explanations
              </p>
              <h3 className="font-display text-2xl font-medium text-[#1A1816] mt-2">
                Interactive Practice &amp; Tests
              </h3>
              <p className="text-sm text-[#5C564E] leading-relaxed mt-2 flex-1">
                Sharpen accuracy across tiered grammar drills and attempt admin-conducted timed
                tests to earn verified credits and protect your daily learning streak.
              </p>
              <div className="mt-5 pt-4 border-t border-[#E5E0D8] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onNavigate('practice')}
                  className="text-sm font-semibold text-[#1B3B6F] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  Start Practicing
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('tests')}
                  className="text-xs font-medium text-[#5C564E] hover:text-[#1B3B6F] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                  Timed Tests
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 4. Weekly Leaderboard & Live Poll Snapshot */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 gsap-reveal">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white border border-[#E5E0D8] rounded-lg p-6 sm:p-8 flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#1A1816]">
                  Weekly leaderboard
                </h2>
                <p className="text-sm text-[#5C564E] mt-1">
                  Ranked by credits earned this week through streaks, polls, tasks, and tests.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('leaderboard')}
                className="text-sm font-medium text-[#1B3B6F] hover:underline whitespace-nowrap cursor-pointer"
              >
                Full table
              </button>
            </div>

            <div className="divide-y divide-[#E5E0D8] flex-1">
              {topLeaders.slice(0, 5).map((entry) => (
                <div
                  key={entry.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span
                      className={`font-mono-nums text-sm font-semibold w-6 text-center ${
                        entry.rank === 1 ? 'text-[#8C5A2B]' : 'text-[#5C564E]'
                      }`}
                    >
                      {String(entry.rank).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1A1816] truncate">
                        {entry.name}
                      </p>
                      <p className="text-xs font-mono-nums text-[#5C564E]">
                        {entry.rollNo} · {entry.streak}d streak
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono-nums text-sm font-semibold text-[#1B3B6F]">
                      {entry.weeklyCredits} pts
                    </p>
                    <p className="text-xs text-[#5C564E]">this week</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <p className="text-xs font-medium text-[#5C564E]">
                  {activePoll ? `${activePoll.category} · +${activePoll.credits} credits` : 'Club Poll'}
                </p>
                <Trophy className="w-4 h-4 text-[#8C5A2B]" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-medium text-[#1A1816] leading-snug">
                {activePoll
                  ? activePoll.question
                  : 'New timed polls are posted weekly by club coordinators.'}
              </h2>
              {activePoll && (
                <ul className="mt-5 space-y-2.5">
                  {activePoll.options.slice(0, 3).map((opt) => {
                    const pct = activePoll.totalVotes > 0
                      ? Math.round((opt.votes / activePoll.totalVotes) * 100)
                      : 0;
                    return (
                      <li key={opt.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs text-[#1A1816]">
                          <span className="truncate pr-2">{opt.text}</span>
                          <span className="font-mono-nums text-[#5C564E]">{pct}%</span>
                        </div>
                        <div className="h-1.5 bg-[#F2EFE9] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1B3B6F] rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="pt-6 mt-6 border-t border-[#E5E0D8] flex items-center justify-between">
              <span className="text-xs font-mono-nums text-[#5C564E]">
                {activePoll ? `${activePoll.totalVotes} responses` : 'Check back soon'}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('polls')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Vote &amp; Tasks
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Closing Courtyard Callout */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 gsap-reveal">
        <div className="relative rounded-lg overflow-hidden border border-[#E5E0D8] min-h-[280px] flex items-end">
          <img
            src={COURTYARD_IMG}
            alt="Students reading and discussing notes on the university department courtyard steps"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1816]/85 via-[#1A1816]/45 to-transparent" />
          <div className="relative z-10 p-8 sm:p-10 max-w-2xl text-white space-y-3">
            <p className="text-xs tracking-wide text-white/80">
              Open to every first-year engineering batch
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium leading-tight text-balance">
              Consistency turns hesitant speakers into confident leaders.
            </h2>
            <div className="pt-2 flex flex-wrap gap-3">
              {!student ? (
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="px-5 py-2.5 text-sm font-medium bg-white text-[#1A1816] hover:bg-[#F2EFE9] rounded-md transition-colors cursor-pointer"
                >
                  Create Student Account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('tests')}
                  className="px-5 py-2.5 text-sm font-medium bg-white text-[#1A1816] hover:bg-[#F2EFE9] rounded-md transition-colors cursor-pointer"
                >
                  Take a Timed Test
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
