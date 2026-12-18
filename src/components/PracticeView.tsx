import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { apiRequest } from '../api';
import type { QuestionItem, StudentPublic } from '../types';

interface PracticeViewProps {
  student: StudentPublic | null;
  onUserUpdate: (user: StudentPublic, toast?: string) => void;
  onRequireAuth: () => void;
}

const CATEGORIES = [
  'All',
  'Articles',
  'Tenses',
  'Subject-Verb Agreement',
  'Active & Passive Voice',
];

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

export function PracticeView({
  student,
  onUserUpdate,
  onRequireAuth,
}: PracticeViewProps) {
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    correctIndex: number;
    explanation: string;
    creditsEarned: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (difficulty !== 'All') params.set('difficulty', difficulty);
    apiRequest<{ questions: QuestionItem[] }>(`/api/practice?${params.toString()}`)
      .then((res) => {
        setQuestions(res.questions);
        setIndex(0);
        setSelected(null);
        setFeedback(null);
      })
      .finally(() => setLoading(false));
  }, [category, difficulty]);

  const current = questions[index];
  const masteredCount = student
    ? questions.filter((q) => student.completedPracticeIds.includes(q.id)).length
    : 0;

  const handleSubmit = async () => {
    if (!current || selected === null) return;
    if (!student) {
      // Allow guests to practice immediately using client feedback, prompt login for credits
      const isCorrect = selected === current.correctIndex;
      setFeedback({
        isCorrect,
        correctIndex: current.correctIndex,
        explanation: current.explanation,
        creditsEarned: 0,
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        isCorrect: boolean;
        correctIndex: number;
        explanation: string;
        creditsEarned: number;
        user: StudentPublic;
      }>(`/api/practice/${current.id}/answer`, {
        method: 'POST',
        body: JSON.stringify({ selectedIndex: selected }),
      });
      setFeedback({
        isCorrect: res.isCorrect,
        correctIndex: res.correctIndex,
        explanation: res.explanation,
        creditsEarned: res.creditsEarned,
      });
      onUserUpdate(
        res.user,
        res.creditsEarned > 0 ? `Correct! +${res.creditsEarned} credits added.` : undefined,
      );
    } catch (err) {
      setFeedback({
        isCorrect: false,
        correctIndex: current.correctIndex,
        explanation: err instanceof Error ? err.message : 'Unable to submit answer.',
        creditsEarned: 0,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setSelected(null);
      setFeedback(null);
    } else {
      setIndex(0);
      setSelected(null);
      setFeedback(null);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 py-12 space-y-8">
      <header className="space-y-2 border-b border-[#E5E0D8] pb-6">
        <p className="text-xs text-[#5C564E]">Interactive Drills · Instant Explanations</p>
        <h1 className="font-display text-4xl font-medium text-[#1A1816]">
          English Practice Studio
        </h1>
        <p className="text-base text-[#5C564E]">
          Choose a topic and difficulty level. Sign in with your roll number to save mastered
          questions and earn leaderboard credits.
        </p>
      </header>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1 p-1 bg-[#F2EFE9] rounded-md w-fit">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'bg-white text-[#1A1816] shadow-xs'
                  : 'text-[#5C564E] hover:text-[#1A1816]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex gap-1 p-1 bg-[#F2EFE9] rounded-md w-fit">
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficulty(diff)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                difficulty === diff
                  ? 'bg-white text-[#1B3B6F] shadow-xs'
                  : 'text-[#5C564E] hover:text-[#1A1816]'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Practice Stage */}
      {loading ? (
        <div className="bg-white border border-[#E5E0D8] rounded-lg p-12 text-center text-sm text-[#5C564E]">
          Loading practice questions...
        </div>
      ) : !current ? (
        <div className="bg-white border border-[#E5E0D8] rounded-lg p-12 text-center text-sm text-[#5C564E]">
          No questions match this filter. Try another category or difficulty.
        </div>
      ) : (
        <div className="bg-white border border-[#E5E0D8] rounded-lg p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#5C564E]">
            <span>
              Question <span className="font-mono-nums font-semibold text-[#1A1816]">{index + 1}</span> of{' '}
              <span className="font-mono-nums">{questions.length}</span> · {current.category} · {current.difficulty}
            </span>
            <span className="font-mono-nums">
              {student
                ? `${masteredCount}/${questions.length} mastered · +${current.credits} pts`
                : `Worth +${current.credits} credits`}
            </span>
          </div>

          {/* Progress hairline */}
          <div className="h-1.5 bg-[#F2EFE9] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1B3B6F] rounded-full transition-all duration-300"
              style={{ width: `${Math.round(((index + 1) / questions.length) * 100)}%` }}
            />
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1A1816] leading-snug pt-1">
            {current.prompt}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {current.options.map((opt, optIdx) => {
              const isChosen = selected === optIdx;
              const isAnswer = feedback && optIdx === feedback.correctIndex;
              const isWrongChoice = feedback && isChosen && !feedback.isCorrect;

              let btnStyle =
                'border-[#E5E0D8] bg-[#F9F8F6] text-[#1A1816] hover:border-[#1B3B6F]/50 hover:bg-white';
              if (isChosen && !feedback) {
                btnStyle = 'border-[#1B3B6F] bg-[#1B3B6F]/8 text-[#1B3B6F] font-semibold';
              } else if (isAnswer) {
                btnStyle = 'border-[#1E5631] bg-[#1E5631]/10 text-[#1E5631] font-semibold';
              } else if (isWrongChoice) {
                btnStyle = 'border-[#991B1B] bg-[#991B1B]/10 text-[#991B1B]';
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => setSelected(optIdx)}
                  className={`px-4 py-3.5 text-left text-sm rounded-md border transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span>
                    <span className="font-mono-nums text-xs mr-2 opacity-70">
                      {String.fromCharCode(65 + optIdx)}.
                    </span>
                    {opt}
                  </span>
                  {isAnswer && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  {isWrongChoice && <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {feedback && (
            <div
              role="status"
              className={`p-4 rounded-md border text-sm leading-relaxed ${
                feedback.isCorrect
                  ? 'bg-[#1E5631]/8 border-[#1E5631]/25 text-[#1A1816]'
                  : 'bg-[#991B1B]/6 border-[#991B1B]/20 text-[#1A1816]'
              }`}
            >
              <p className="font-semibold mb-1">
                {feedback.isCorrect ? 'Correct answer.' : 'Not quite right.'}
                {feedback.creditsEarned > 0 && ` (+${feedback.creditsEarned} credits earned)`}
              </p>
              <p className="text-[#5C564E]">{feedback.explanation}</p>
              {!student && (
                <p className="mt-2 text-xs text-[#1B3B6F]">
                  <button
                    type="button"
                    onClick={onRequireAuth}
                    className="font-semibold underline cursor-pointer"
                  >
                    Sign in with your roll number
                  </button>{' '}
                  to record progress and collect credits.
                </p>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-[#E5E0D8] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                setIndex(0);
                setSelected(null);
                setFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 text-sm text-[#5C564E] hover:text-[#1A1816] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Restart Set
            </button>

            {!feedback ? (
              <button
                type="button"
                disabled={selected === null || submitting}
                onClick={handleSubmit}
                className="px-6 py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] disabled:bg-[#E5E0D8] disabled:text-[#5C564E] rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {submitting ? 'Checking...' : 'Check Answer'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors cursor-pointer"
              >
                {index + 1 < questions.length ? 'Next Question' : 'Practice Again'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
