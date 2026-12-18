import { useEffect, useState } from 'react';
import { Check, Clock, Send } from 'lucide-react';
import { apiRequest } from '../api';
import { formatCountdown } from '../utils/clubLogic';
import type { PollItem, StudentPublic, TaskItem } from '../types';

interface PollsAndTasksViewProps {
  polls: PollItem[];
  tasks: TaskItem[];
  student: StudentPublic | null;
  onRefresh: () => void;
  onUserUpdate: (user: StudentPublic, toast?: string) => void;
  onRequireAuth: () => void;
}

export function PollsAndTasksView({
  polls,
  tasks,
  student,
  onRefresh,
  onUserUpdate,
  onRequireAuth,
}: PollsAndTasksViewProps) {
  const [nowMs, setNowMs] = useState(Date.now());
  const [votingId, setVotingId] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [taskNotes, setTaskNotes] = useState<Record<string, string>>({});
  const [submittingTaskId, setSubmittingTaskId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleVote = async (poll: PollItem) => {
    if (!student) {
      onRequireAuth();
      return;
    }
    const optionId = selectedOptions[poll.id];
    if (!optionId) {
      setErrorMsg('Select one option before submitting your vote.');
      return;
    }
    setErrorMsg(null);
    setVotingId(poll.id);
    try {
      const res = await apiRequest<{
        poll: PollItem;
        user: StudentPublic;
        creditsEarned: number;
      }>(`/api/polls/${poll.id}/vote`, {
        method: 'POST',
        body: JSON.stringify({ optionId }),
      });
      onUserUpdate(res.user, `Vote recorded! (+${res.creditsEarned} credits earned)`);
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit vote.');
    } finally {
      setVotingId(null);
    }
  };

  const handleTaskSubmit = async (task: TaskItem) => {
    if (!student) {
      onRequireAuth();
      return;
    }
    const note = (taskNotes[task.id] || '').trim();
    if (note.length < 5) {
      setErrorMsg('Write a short response note (at least 5 characters) to submit this task.');
      return;
    }
    setErrorMsg(null);
    setSubmittingTaskId(task.id);
    try {
      const res = await apiRequest<{
        user: StudentPublic;
        creditsEarned: number;
        message: string;
      }>(`/api/tasks/${task.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ note }),
      });
      setTaskNotes((prev) => ({ ...prev, [task.id]: '' }));
      onUserUpdate(res.user, `${res.message} (+${res.creditsEarned} credits earned)`);
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit task.');
    } finally {
      setSubmittingTaskId(null);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 space-y-12">
      <header className="space-y-2 border-b border-[#E5E0D8] pb-6">
        <p className="text-xs text-[#5C564E]">Community Participation · Live Timers</p>
        <h1 className="font-display text-4xl font-medium text-[#1A1816]">
          Live Polls &amp; Assigned Tasks
        </h1>
        <p className="text-base text-[#5C564E] max-w-2xl">
          Vote before the poll timer expires and submit weekly writing or speaking tasks to boost
          your credits and protect your streak.
        </p>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="px-4 py-3 text-sm text-[#991B1B] bg-[#991B1B]/8 border border-[#991B1B]/20 rounded-md"
        >
          {errorMsg}
        </div>
      )}

      {/* Polls */}
      <div className="space-y-5">
        <h2 className="font-display text-2xl font-medium text-[#1A1816]">Active &amp; Recent Polls</h2>
        {polls.length === 0 ? (
          <p className="text-sm text-[#5C564E]">No polls have been published yet.</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {polls.map((poll) => {
              const remainingSec = Math.max(0, Math.floor((Date.parse(poll.expiresAt) - nowMs) / 1000));
              const isExpired = poll.isClosed || remainingSec <= 0;
              const hasVoted = Boolean(poll.userVotedOptionId);
              const showResults = hasVoted || isExpired;

              return (
                <article
                  key={poll.id}
                  className="bg-white border border-[#E5E0D8] rounded-lg p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="text-[#5C564E]">
                        {poll.category} · +{poll.credits} credits
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono-nums font-medium ${
                          isExpired ? 'text-[#991B1B]' : 'text-[#1B3B6F]'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {isExpired ? 'Closed' : `${formatCountdown(remainingSec)} left`}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-medium text-[#1A1816] leading-snug">
                      {poll.question}
                    </h3>

                    <div className="space-y-2.5 pt-1">
                      {poll.options.map((opt) => {
                        const pct =
                          poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                        const isSelected =
                          selectedOptions[poll.id] === opt.id || poll.userVotedOptionId === opt.id;

                        if (showResults) {
                          return (
                            <div key={opt.id} className="space-y-1">
                              <div className="flex items-center justify-between text-sm">
                                <span
                                  className={`${
                                    poll.userVotedOptionId === opt.id
                                      ? 'font-semibold text-[#1B3B6F]'
                                      : 'text-[#1A1816]'
                                  }`}
                                >
                                  {opt.text}
                                  {poll.userVotedOptionId === opt.id && ' (Your vote)'}
                                </span>
                                <span className="font-mono-nums text-xs text-[#5C564E]">
                                  {pct}% ({opt.votes})
                                </span>
                              </div>
                              <div className="h-2 bg-[#F2EFE9] rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    poll.userVotedOptionId === opt.id ? 'bg-[#1B3B6F]' : 'bg-[#8C5A2B]/65'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setSelectedOptions((prev) => ({ ...prev, [poll.id]: opt.id }))
                            }
                            className={`w-full text-left px-4 py-2.5 text-sm rounded-md border transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-[#1B3B6F] bg-[#1B3B6F]/8 text-[#1B3B6F] font-medium'
                                : 'border-[#E5E0D8] bg-[#F9F8F6] text-[#1A1816] hover:bg-white hover:border-[#1B3B6F]/40'
                            }`}
                          >
                            {opt.text}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E5E0D8] flex items-center justify-between gap-3">
                    <span className="text-xs font-mono-nums text-[#5C564E]">
                      {poll.totalVotes} total votes
                    </span>
                    {!showResults ? (
                      <button
                        type="button"
                        disabled={votingId === poll.id}
                        onClick={() => handleVote(poll)}
                        className="px-4 py-2 text-xs font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] disabled:opacity-50 rounded-md transition-colors cursor-pointer"
                      >
                        {votingId === poll.id ? 'Submitting...' : 'Submit Vote'}
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-[#1E5631] inline-flex items-center gap-1">
                        {hasVoted ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Voted
                          </>
                        ) : (
                          'Ended'
                        )}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Assigned Tasks */}
      <div className="space-y-5 pt-4 border-t border-[#E5E0D8]">
        <h2 className="font-display text-2xl font-medium text-[#1A1816]">Assigned Weekly Tasks</h2>
        {tasks.length === 0 ? (
          <p className="text-sm text-[#5C564E]">No tasks assigned right now.</p>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => {
              const isDone = Boolean(task.isCompletedByUser);
              return (
                <article
                  key={task.id}
                  className="bg-white border border-[#E5E0D8] rounded-lg p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-[#5C564E]">
                        {task.category} · {task.difficulty} · Due{' '}
                        <span className="font-mono-nums">{task.dueDate}</span> ·{' '}
                        <span className="font-mono-nums">+{task.credits} credits</span>
                      </p>
                      <h3 className="font-display text-xl font-medium text-[#1A1816]">
                        {task.title}
                      </h3>
                    </div>
                    <span className="text-xs font-mono-nums text-[#5C564E] shrink-0">
                      {task.submissionCount} submitted
                    </span>
                  </div>

                  <p className="text-sm text-[#5C564E] leading-relaxed">{task.description}</p>

                  {isDone ? (
                    <div className="p-3.5 bg-[#1E5631]/8 border border-[#1E5631]/20 rounded-md text-sm text-[#1E5631] flex items-center gap-2">
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Completed — your note: &ldquo;{task.userNote}&rdquo;</span>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                      <input
                        type="text"
                        aria-label={`Submission note for ${task.title}`}
                        value={taskNotes[task.id] || ''}
                        onChange={(e) =>
                          setTaskNotes((prev) => ({ ...prev, [task.id]: e.target.value }))
                        }
                        placeholder="Write your short summary, example sentence, or completion note..."
                        className="flex-1 px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-[#E5E0D8] rounded-md text-[#1A1816] focus:bg-white focus:border-[#1B3B6F] outline-none"
                      />
                      <button
                        type="button"
                        disabled={submittingTaskId === task.id}
                        onClick={() => handleTaskSubmit(task)}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        {submittingTaskId === task.id ? 'Submitting...' : 'Submit Task'}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
