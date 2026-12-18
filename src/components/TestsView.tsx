import { useEffect, useState, useRef } from 'react';
import { CheckCircle2, Clock, Play, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../api';
import { formatCountdown } from '../utils/clubLogic';
import type { StudentPublic, TimedTestPublic } from '../types';

interface TestsViewProps {
  tests: TimedTestPublic[];
  student: StudentPublic | null;
  onRefresh: () => void;
  onUserUpdate: (user: StudentPublic, toast?: string) => void;
  onRequireAuth: () => void;
}

export function TestsView({
  tests,
  student,
  onRefresh,
  onUserUpdate,
  onRequireAuth,
}: TestsViewProps) {
  const [activeTest, setActiveTest] = useState<TimedTestPublic | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [remainingSec, setRemainingSec] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{
    testTitle: string;
    score: number;
    total: number;
    accuracy: number;
    creditsEarned: number;
  } | null>(null);
  const submittedRef = useRef(false);

  const handleSubmitExam = async (testToSubmit: TimedTestPublic, currentAnswers: Record<string, number>) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<{
        result: { score: number; total: number; accuracy: number; creditsEarned: number };
        user: StudentPublic;
      }>(`/api/tests/${testToSubmit.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: currentAnswers }),
      });
      setLastResult({
        testTitle: testToSubmit.title,
        ...res.result,
      });
      setActiveTest(null);
      onUserUpdate(res.user, `Test submitted! Score ${res.result.score}/${res.result.total} (+${res.result.creditsEarned} pts).`);
      onRefresh();
    } catch (err) {
      submittedRef.current = false;
      setError(err instanceof Error ? err.message : 'Unable to submit test.');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!activeTest) return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void handleSubmitExam(activeTest, answers);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTest, answers]);

  const handleStartTest = async (test: TimedTestPublic) => {
    if (!student) {
      onRequireAuth();
      return;
    }
    setError(null);
    setLastResult(null);
    try {
      const res = await apiRequest<{ test: TimedTestPublic }>(`/api/tests/${test.id}/start`);
      submittedRef.current = false;
      setAnswers({});
      setRemainingSec(res.test.durationMinutes * 60);
      setActiveTest(res.test);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start timed test.');
    }
  };

  // Active exam view
  if (activeTest && activeTest.questions) {
    const answeredCount = Object.keys(answers).length;
    return (
      <section className="max-w-4xl mx-auto px-5 sm:px-8 py-10 space-y-6">
        <div className="sticky top-16 z-30 bg-[#F9F8F6]/95 backdrop-blur-sm border-b border-[#E5E0D8] py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#5C564E]">{activeTest.category} · Timed Assessment</p>
            <h1 className="font-display text-2xl font-medium text-[#1A1816]">{activeTest.title}</h1>
          </div>
          <div className="flex items-center gap-4">
            <span
              className={`font-mono-nums text-lg font-semibold inline-flex items-center gap-1.5 ${
                remainingSec <= 60 ? 'text-[#991B1B]' : 'text-[#1B3B6F]'
              }`}
            >
              <Clock className="w-4 h-4" aria-hidden="true" />
              {formatCountdown(remainingSec)}
            </span>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSubmitExam(activeTest, answers)}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md cursor-pointer"
            >
              {submitting ? 'Grading...' : 'Submit Test'}
            </button>
          </div>
        </div>

        <p className="text-xs text-[#5C564E] font-mono-nums">
          {answeredCount}/{activeTest.questions.length} answered · Auto-submits when the timer reaches 00:00
        </p>

        <div className="space-y-5">
          {activeTest.questions.map((q, qIdx) => (
            <article key={q.id} className="bg-white border border-[#E5E0D8] rounded-lg p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#1A1816]">
                <span className="font-mono-nums text-[#5C564E] mr-2">
                  {String(qIdx + 1).padStart(2, '0')}.
                </span>
                {q.prompt}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const chosen = answers[q.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`px-4 py-3 text-left text-sm rounded-md border transition-colors cursor-pointer ${
                        chosen
                          ? 'border-[#1B3B6F] bg-[#1B3B6F]/8 text-[#1B3B6F] font-medium'
                          : 'border-[#E5E0D8] bg-[#F9F8F6] text-[#1A1816] hover:bg-white'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 py-12 space-y-10">
      <header className="space-y-2 border-b border-[#E5E0D8] pb-6">
        <p className="text-xs text-[#5C564E]">Timed Evaluations · Verified Credits</p>
        <h1 className="font-display text-4xl font-medium text-[#1A1816]">
          Club Timed Tests
        </h1>
        <p className="text-base text-[#5C564E] max-w-2xl">
          Test your speed and accuracy under real countdown conditions. Bonus credits are awarded
          for scoring 70% or higher.
        </p>
      </header>

      {error && (
        <div role="alert" className="px-4 py-3 text-sm text-[#991B1B] bg-[#991B1B]/8 border border-[#991B1B]/20 rounded-md">
          {error}
        </div>
      )}

      {lastResult && (
        <div className="bg-white border border-[#1E5631]/30 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#1E5631] font-medium inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Test Completed
            </p>
            <h2 className="font-display text-2xl font-medium text-[#1A1816]">
              {lastResult.testTitle}
            </h2>
            <p className="text-sm text-[#5C564E] font-mono-nums">
              Score: {lastResult.score}/{lastResult.total} ({lastResult.accuracy}%) · +{lastResult.creditsEarned} credits earned
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tests.map((test) => {
          const attempted = Boolean(test.userAttempt);
          return (
            <article
              key={test.id}
              className="bg-white border border-[#E5E0D8] rounded-lg p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <p className="text-xs text-[#5C564E]">
                  {test.category} · {test.difficulty} ·{' '}
                  <span className="font-mono-nums">{test.durationMinutes} min</span> ·{' '}
                  <span className="font-mono-nums">{test.questionCount} questions</span>
                </p>
                <h2 className="font-display text-2xl font-medium text-[#1A1816]">
                  {test.title}
                </h2>
                <p className="text-sm text-[#5C564E] leading-relaxed">{test.description}</p>
              </div>

              <div className="pt-4 border-t border-[#E5E0D8] flex items-center justify-between gap-3">
                <span className="text-xs font-mono-nums text-[#5C564E]">
                  {attempted && test.userAttempt
                    ? `Scored ${test.userAttempt.score}/${test.userAttempt.total} (${test.userAttempt.accuracy}%)`
                    : `${test.creditsPerCorrect} pts/q · +${test.bonusCredits} bonus`}
                </span>
                {attempted ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E5631]">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Submitted
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleStartTest(test)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    Start Test
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
