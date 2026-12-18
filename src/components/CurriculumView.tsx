import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Download } from 'lucide-react';
import type { PdfResource, StudentPublic, SyllabusModule } from '../types';
import { apiRequest } from '../api';

interface CurriculumViewProps {
  modules: SyllabusModule[];
  pdfs: PdfResource[];
  student: StudentPublic | null;
  onUserUpdate: (user: StudentPublic, toast?: string) => void;
  onRequireAuth: () => void;
}

export function CurriculumView({
  modules,
  pdfs,
  student,
  onUserUpdate,
  onRequireAuth,
}: CurriculumViewProps) {
  const [expandedId, setExpandedId] = useState<string>(modules[0]?.id ?? '');
  const [busyId, setBusyId] = useState<string | null>(null);

  const completedCount = student
    ? modules.filter((m) => student.completedModuleIds.includes(m.id)).length
    : 0;
  const pct = modules.length > 0 ? Math.round((completedCount / modules.length) * 100) : 0;

  const handleComplete = async (mod: SyllabusModule) => {
    if (!student) {
      onRequireAuth();
      return;
    }
    setBusyId(mod.id);
    try {
      const res = await apiRequest<{
        user: StudentPublic;
        creditsEarned: number;
        alreadyCompleted: boolean;
      }>(`/api/syllabus/${mod.id}/complete`, { method: 'POST' });
      onUserUpdate(
        res.user,
        res.alreadyCompleted
          ? 'Module already marked complete.'
          : `Completed "${mod.title}" (+${res.creditsEarned} credits).`,
      );
    } catch (err) {
      onUserUpdate(student, err instanceof Error ? err.message : 'Unable to mark complete.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 py-12 space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E5E0D8] pb-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs text-[#5C564E]">Curriculum · First Year Department</p>
          <h1 className="font-display text-4xl font-medium text-[#1A1816]">
            Club Syllabus &amp; Learning Path
          </h1>
          <p className="text-base text-[#5C564E] leading-relaxed">
            A six-week grammar and communication sequence progressing from foundational articles
            to confident active and passive voice mastery.
          </p>
        </div>

        <div className="min-w-[200px] space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#5C564E]">Progress</span>
            <span className="font-mono-nums font-semibold text-[#1A1816]">
              {completedCount}/{modules.length} units
            </span>
          </div>
          <div className="h-2 bg-[#E5E0D8] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1B3B6F] rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </header>

      <div className="space-y-4">
        {modules.length === 0 ? (
          <p className="text-sm text-[#5C564E] py-8 text-center">
            No syllabus units have been published yet.
          </p>
        ) : (
          modules.map((mod) => {
            const isOpen = expandedId === mod.id;
            const isDone = student?.completedModuleIds.includes(mod.id) ?? false;
            const linkedPdfs = pdfs.filter((p) => mod.pdfIds.includes(p.id));

            return (
              <article
                key={mod.id}
                className="bg-white border border-[#E5E0D8] rounded-lg overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? '' : mod.id)}
                  className="w-full px-6 py-5 text-left flex items-start justify-between gap-4 hover:bg-[#F9F8F6]/60 transition-colors cursor-pointer"
                >
                  <div className="space-y-1.5 min-w-0">
                    <p className="text-xs text-[#5C564E]">
                      Week {String(mod.week).padStart(2, '0')} · {mod.category} · {mod.difficulty} ·{' '}
                      <span className="font-mono-nums">{mod.credits} credits</span>
                      {isDone && (
                        <>
                          {' '}· <span className="text-[#1E5631] font-medium">Completed</span>
                        </>
                      )}
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-medium text-[#1A1816]">
                      {mod.title}
                    </h2>
                  </div>
                  <span className="mt-1 shrink-0 text-[#5C564E]">
                    {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-2 border-t border-[#E5E0D8] space-y-5">
                    <p className="text-sm text-[#5C564E] leading-relaxed">{mod.summary}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-sm font-semibold text-[#1A1816] mb-2">
                          Key Topics Covered
                        </h3>
                        <ul className="space-y-1.5 text-sm text-[#5C564E] list-disc pl-5">
                          {mod.topics.map((topic, idx) => (
                            <li key={idx}>{topic}</li>
                          ))}
                        </ul>
                      </div>
                      {mod.outcomes.length > 0 && (
                        <div>
                          <h3 className="text-sm font-semibold text-[#1A1816] mb-2">
                            Expected Outcomes
                          </h3>
                          <ul className="space-y-1.5 text-sm text-[#5C564E] list-disc pl-5">
                            {mod.outcomes.map((out, idx) => (
                              <li key={idx}>{out}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#E5E0D8] flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-3">
                        {linkedPdfs.map((pdf) => (
                          <a
                            key={pdf.id}
                            href={`/api/pdfs/${pdf.id}/download`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1B3B6F] bg-[#F2EFE9] hover:bg-[#E5E0D8] rounded-md transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            {pdf.title}
                          </a>
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={isDone || busyId === mod.id}
                        onClick={() => handleComplete(mod)}
                        className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          isDone
                            ? 'bg-[#1E5631]/10 text-[#1E5631] cursor-default'
                            : 'bg-[#1B3B6F] hover:bg-[#142D57] text-white'
                        }`}
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                        {isDone
                          ? 'Completed'
                          : busyId === mod.id
                            ? 'Saving...'
                            : `Mark Complete (+${mod.credits} pts)`}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
