import { useEffect, useState, type FormEvent } from 'react';
import { Ban, CheckCircle2, Plus, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '../api';
import type {
  Difficulty,
  PdfResource,
  PollItem,
  StudentPublic,
  SyllabusModule,
  TaskItem,
  TaskSubmission,
  TestSubmissionDetail,
  TimedTestPublic,
} from '../types';

interface AdminConsoleProps {
  onDataChanged: () => void;
  onToast: (msg: string) => void;
}

type AdminTab = 'students' | 'polls' | 'syllabus' | 'tasks' | 'tests' | 'pdfs';

export function AdminConsole({ onDataChanged, onToast }: AdminConsoleProps) {
  const [tab, setTab] = useState<AdminTab>('students');
  const [students, setStudents] = useState<StudentPublic[]>([]);
  const [polls, setPolls] = useState<PollItem[]>([]);
  const [modules, setModules] = useState<SyllabusModule[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [tests, setTests] = useState<TimedTestPublic[]>([]);
  const [pdfs, setPdfs] = useState<PdfResource[]>([]);
  const [taskSubs, setTaskSubs] = useState<TaskSubmission[]>([]);
  const [testSubs, setTestSubs] = useState<TestSubmissionDetail[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Poll form
  const [pollQ, setPollQ] = useState('');
  const [pollCat, setPollCat] = useState('Grammar Check');
  const [pollDuration, setPollDuration] = useState('30');
  const [pollCredits, setPollCredits] = useState('15');
  const [pollOpts, setPollOpts] = useState('Option A\nOption B\nOption C');

  // Syllabus form
  const [modWeek, setModWeek] = useState('7');
  const [modTitle, setModTitle] = useState('');
  const [modCat, setModCat] = useState('Communication Skills');
  const [modDiff, setModDiff] = useState<Difficulty>('Medium');
  const [modSummary, setModSummary] = useState('');
  const [modTopics, setModTopics] = useState('');
  const [modCredits, setModCredits] = useState('30');

  // Task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskCat, setTaskCat] = useState('Writing');
  const [taskDiff, setTaskDiff] = useState<Difficulty>('Medium');
  const [taskDue, setTaskDue] = useState('2027-01-10');
  const [taskCredits, setTaskCredits] = useState('35');

  // Test form
  const [testTitle, setTestTitle] = useState('');
  const [testDesc, setTestDesc] = useState('');
  const [testCat, setTestCat] = useState('Mixed Grammar');
  const [testDiff, setTestDiff] = useState<Difficulty>('Medium');
  const [testDuration, setTestDuration] = useState('10');
  const [testQuestions, setTestQuestions] = useState([
    { prompt: '', options: ['', '', '', ''], correctIndex: 0 },
  ]);

  // PDF upload form
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfCat, setPdfCat] = useState('Articles');
  const [pdfDiff, setPdfDiff] = useState<'Easy' | 'Medium' | 'Hard' | 'All Levels'>('All Levels');
  const [pdfDesc, setPdfDesc] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  const loadAll = async () => {
    try {
      const [stuRes, pollRes, modRes, taskRes, testRes, pdfRes, subRes] = await Promise.all([
        apiRequest<{ students: StudentPublic[] }>('/api/admin/students'),
        apiRequest<{ polls: PollItem[] }>('/api/polls'),
        apiRequest<{ modules: SyllabusModule[] }>('/api/syllabus'),
        apiRequest<{ tasks: TaskItem[] }>('/api/tasks'),
        apiRequest<{ tests: TimedTestPublic[] }>('/api/tests'),
        apiRequest<{ pdfs: PdfResource[] }>('/api/pdfs'),
        apiRequest<{ taskSubmissions: TaskSubmission[]; testSubmissions: TestSubmissionDetail[] }>(
          '/api/admin/submissions',
        ),
      ]);
      setStudents(stuRes.students);
      setPolls(pollRes.polls);
      setModules(modRes.modules);
      setTasks(taskRes.tasks);
      setTests(testRes.tests);
      setPdfs(pdfRes.pdfs);
      setTaskSubs(subRes.taskSubmissions);
      setTestSubs(subRes.testSubmissions);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data.');
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const filteredStudents = students.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  });

  const handleToggleBan = async (s: StudentPublic) => {
    try {
      await apiRequest(`/api/admin/students/${s.id}/ban`, {
        method: 'PATCH',
        body: JSON.stringify({ isBanned: !s.isBanned }),
      });
      onToast(s.isBanned ? `Unbanned ${s.rollNo}.` : `Suspended ${s.rollNo}.`);
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const handleDeleteStudent = async (s: StudentPublic) => {
    try {
      await apiRequest(`/api/admin/students/${s.id}`, { method: 'DELETE' });
      onToast(`Deleted student ${s.rollNo}.`);
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleCreatePoll = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const options = pollOpts
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    try {
      await apiRequest('/api/admin/polls', {
        method: 'POST',
        body: JSON.stringify({
          question: pollQ,
          category: pollCat,
          options,
          durationMinutes: Number(pollDuration),
          credits: Number(pollCredits),
        }),
      });
      setPollQ('');
      onToast('Timed poll launched.');
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create poll.');
    }
  };

  const handleCreateModule = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/admin/syllabus', {
        method: 'POST',
        body: JSON.stringify({
          week: Number(modWeek),
          title: modTitle,
          category: modCat,
          difficulty: modDiff,
          summary: modSummary,
          topics: modTopics
            .split('\n')
            .map((t) => t.trim())
            .filter(Boolean),
          outcomes: ['Apply key rules accurately in written and spoken exercises.'],
          credits: Number(modCredits),
          pdfIds: [],
        }),
      });
      setModTitle('');
      setModSummary('');
      setModTopics('');
      onToast('Syllabus unit added.');
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add syllabus unit.');
    }
  };

  const handleCreateTask = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/admin/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: taskTitle,
          description: taskDesc,
          category: taskCat,
          difficulty: taskDiff,
          dueDate: taskDue,
          credits: Number(taskCredits),
        }),
      });
      setTaskTitle('');
      setTaskDesc('');
      onToast('Task assigned to all students.');
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not assign task.');
    }
  };

  const handleCreateTest = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/admin/tests', {
        method: 'POST',
        body: JSON.stringify({
          title: testTitle,
          description: testDesc,
          category: testCat,
          difficulty: testDiff,
          durationMinutes: Number(testDuration),
          creditsPerCorrect: 10,
          bonusCredits: 25,
          questions: testQuestions.map((q) => ({
            prompt: q.prompt,
            options: q.options.filter((o) => o.trim().length > 0),
            correctIndex: q.correctIndex,
          })),
        }),
      });
      setTestTitle('');
      setTestDesc('');
      setTestQuestions([{ prompt: '', options: ['', '', '', ''], correctIndex: 0 }]);
      onToast('Timed test published.');
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create test.');
    }
  };

  const handleUploadPdf = async (e: FormEvent) => {
    e.preventDefault();
    if (!pdfFile) {
      setError('Attach a PDF file first.');
      return;
    }
    setError(null);
    const fd = new FormData();
    fd.append('file', pdfFile);
    fd.append('title', pdfTitle);
    fd.append('category', pdfCat);
    fd.append('difficulty', pdfDiff);
    fd.append('description', pdfDesc);
    try {
      await apiRequest('/api/admin/pdfs', {
        method: 'POST',
        body: fd,
      });
      setPdfTitle('');
      setPdfDesc('');
      setPdfFile(null);
      onToast('PDF uploaded to library.');
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload PDF.');
    }
  };

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'students', label: `Students (${students.length})` },
    { id: 'polls', label: `Polls (${polls.length})` },
    { id: 'syllabus', label: `Syllabus (${modules.length})` },
    { id: 'tasks', label: `Tasks (${tasks.length})` },
    { id: 'tests', label: `Timed Tests (${tests.length})` },
    { id: 'pdfs', label: `PDFs (${pdfs.length})` },
  ];

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 space-y-8">
      <header className="space-y-2 border-b border-[#E5E0D8] pb-6">
        <p className="text-xs text-[#5C564E]">Coordinator Panel · Akshay Dadarya</p>
        <h1 className="font-display text-4xl font-medium text-[#1A1816]">Admin Console</h1>
        <p className="text-sm text-[#5C564E]">
          Conduct timed polls and tests, update the syllabus, assign weekly tasks, manage PDF
          uploads, and oversee student accounts.
        </p>
      </header>

      <div className="flex flex-wrap gap-1 p-1 bg-[#F2EFE9] rounded-md w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setError(null);
            }}
            className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
              tab === t.id
                ? 'bg-white text-[#1A1816] shadow-xs'
                : 'text-[#5C564E] hover:text-[#1A1816]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="px-4 py-3 text-sm text-[#991B1B] bg-[#991B1B]/8 border border-[#991B1B]/20 rounded-md">
          {error}
        </div>
      )}

      {/* STUDENTS TAB */}
      {tab === 'students' && (
        <div className="space-y-4">
          <input
            type="search"
            aria-label="Search students by name, roll number, or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, roll number, or email..."
            className="w-full max-w-md px-4 py-2 text-sm bg-white border border-[#E5E0D8] rounded-md outline-none focus:border-[#1B3B6F]"
          />
          <div className="bg-white border border-[#E5E0D8] rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#E5E0D8] text-xs text-[#5C564E] bg-[#F9F8F6]">
                  <th className="py-3 px-4 font-medium">Roll No.</th>
                  <th className="py-3 px-4 font-medium">Name</th>
                  <th className="py-3 px-4 font-medium">Email</th>
                  <th className="py-3 px-4 font-medium text-right">Streak</th>
                  <th className="py-3 px-4 font-medium text-right">Credits</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E0D8] text-sm">
                {filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F9F8F6]/60">
                    <td className="py-3 px-4 font-mono-nums text-xs text-[#1A1816]">{s.rollNo}</td>
                    <td className="py-3 px-4 font-medium text-[#1A1816]">{s.name}</td>
                    <td className="py-3 px-4 text-[#5C564E]">{s.email}</td>
                    <td className="py-3 px-4 font-mono-nums text-right text-[#8C5A2B]">
                      {s.streak}d
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-right text-[#1B3B6F]">
                      {s.credits}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium">
                      {s.isBanned ? (
                        <span className="text-[#991B1B]">Suspended</span>
                      ) : (
                        <span className="text-[#1E5631]">Active</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void handleToggleBan(s)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-[#E5E0D8] rounded hover:bg-[#F2EFE9] cursor-pointer"
                      >
                        {s.isBanned ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1E5631]" aria-hidden="true" />
                            Unban
                          </>
                        ) : (
                          <>
                            <Ban className="w-3.5 h-3.5 text-[#8C5A2B]" aria-hidden="true" />
                            Ban
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete student ${s.rollNo}`}
                        onClick={() => void handleDeleteStudent(s)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-[#991B1B] border border-[#991B1B]/25 rounded hover:bg-[#991B1B]/8 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* POLLS TAB */}
      {tab === 'polls' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleCreatePoll} className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#1A1816]">Launch Timed Poll</h2>
            <div>
              <label htmlFor="poll-q" className="block text-xs font-medium text-[#1A1816] mb-1">Question</label>
              <input id="poll-q" required value={pollQ} onChange={(e) => setPollQ(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" placeholder="Ask students a question..." />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="poll-cat" className="block text-xs font-medium text-[#1A1816] mb-1">Category</label>
                <input id="poll-cat" value={pollCat} onChange={(e) => setPollCat(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
              <div>
                <label htmlFor="poll-dur" className="block text-xs font-medium text-[#1A1816] mb-1">Timer (min)</label>
                <input id="poll-dur" type="number" min="1" max="10080" required value={pollDuration} onChange={(e) => setPollDuration(e.target.value)} className="w-full px-3 py-2 text-sm font-mono-nums border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
              <div>
                <label htmlFor="poll-pts" className="block text-xs font-medium text-[#1A1816] mb-1">Credits</label>
                <input id="poll-pts" type="number" min="5" max="100" required value={pollCredits} onChange={(e) => setPollCredits(e.target.value)} className="w-full px-3 py-2 text-sm font-mono-nums border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
            </div>
            <div>
              <label htmlFor="poll-opts" className="block text-xs font-medium text-[#1A1816] mb-1">Options (one per line)</label>
              <textarea id="poll-opts" rows={4} required value={pollOpts} onChange={(e) => setPollOpts(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>
            <button type="submit" className="w-full py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md cursor-pointer">
              Create Poll
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {polls.map((p) => (
              <div key={p.id} className="bg-white border border-[#E5E0D8] rounded-lg p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5C564E]">{p.category} · {p.totalVotes} votes · {p.isClosed ? 'Closed' : 'Active'}</p>
                  <p className="font-medium text-[#1A1816] mt-1">{p.question}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {!p.isClosed && (
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/api/admin/polls/${p.id}/close`, { method: 'PATCH' });
                        onToast('Poll closed.');
                        await loadAll();
                        onDataChanged();
                      }}
                      className="px-2.5 py-1 text-xs border border-[#E5E0D8] rounded hover:bg-[#F2EFE9] cursor-pointer"
                    >
                      Close
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Delete poll ${p.question}`}
                    onClick={async () => {
                      await apiRequest(`/api/admin/polls/${p.id}`, { method: 'DELETE' });
                      onToast('Poll deleted.');
                      await loadAll();
                      onDataChanged();
                    }}
                    className="px-2.5 py-1 text-xs text-[#991B1B] border border-[#991B1B]/25 rounded hover:bg-[#991B1B]/8 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SYLLABUS TAB */}
      {tab === 'syllabus' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleCreateModule} className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#1A1816]">Add Syllabus Unit</h2>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="mod-week" className="block text-xs font-medium text-[#1A1816] mb-1">Week</label>
                <input id="mod-week" type="number" min="1" max="52" required value={modWeek} onChange={(e) => setModWeek(e.target.value)} className="w-full px-3 py-2 text-sm font-mono-nums border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
              <div>
                <label htmlFor="mod-diff" className="block text-xs font-medium text-[#1A1816] mb-1">Level</label>
                <select id="mod-diff" value={modDiff} onChange={(e) => setModDiff(e.target.value as Difficulty)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]">
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label htmlFor="mod-pts" className="block text-xs font-medium text-[#1A1816] mb-1">Credits</label>
                <input id="mod-pts" type="number" min="5" max="200" required value={modCredits} onChange={(e) => setModCredits(e.target.value)} className="w-full px-3 py-2 text-sm font-mono-nums border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
            </div>
            <div>
              <label htmlFor="mod-title" className="block text-xs font-medium text-[#1A1816] mb-1">Unit Title</label>
              <input id="mod-title" required value={modTitle} onChange={(e) => setModTitle(e.target.value)} placeholder="e.g., Prepositions & Phrasal Verbs" className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>
            <div>
              <label htmlFor="mod-cat" className="block text-xs font-medium text-[#1A1816] mb-1">Category</label>
              <input id="mod-cat" required value={modCat} onChange={(e) => setModCat(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>
            <div>
              <label htmlFor="mod-sum" className="block text-xs font-medium text-[#1A1816] mb-1">Summary</label>
              <textarea id="mod-sum" rows={2} required value={modSummary} onChange={(e) => setModSummary(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>
            <div>
              <label htmlFor="mod-topics" className="block text-xs font-medium text-[#1A1816] mb-1">Topics (one per line)</label>
              <textarea id="mod-topics" rows={3} required value={modTopics} onChange={(e) => setModTopics(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>
            <button type="submit" className="w-full py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md cursor-pointer">
              Save Syllabus Unit
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {modules.map((m) => (
              <div key={m.id} className="bg-white border border-[#E5E0D8] rounded-lg p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5C564E]">Week {m.week} · {m.category} · {m.difficulty} · {m.credits} pts</p>
                  <p className="font-medium text-[#1A1816] mt-1">{m.title}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/syllabus/${m.id}`, { method: 'DELETE' });
                    onToast('Syllabus unit deleted.');
                    await loadAll();
                    onDataChanged();
                  }}
                  className="px-2.5 py-1 text-xs text-[#991B1B] border border-[#991B1B]/25 rounded hover:bg-[#991B1B]/8 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TASKS TAB */}
      {tab === 'tasks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleCreateTask} className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#1A1816]">Assign New Task</h2>
            <div>
              <label htmlFor="task-title" className="block text-xs font-medium text-[#1A1816] mb-1">Task Title</label>
              <input id="task-title" required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="task-cat" className="block text-xs font-medium text-[#1A1816] mb-1">Category</label>
                <input id="task-cat" required value={taskCat} onChange={(e) => setTaskCat(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
              <div>
                <label htmlFor="task-diff" className="block text-xs font-medium text-[#1A1816] mb-1">Difficulty</label>
                <select id="task-diff" value={taskDiff} onChange={(e) => setTaskDiff(e.target.value as Difficulty)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]">
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="task-due" className="block text-xs font-medium text-[#1A1816] mb-1">Due Date</label>
                <input id="task-due" type="date" required value={taskDue} onChange={(e) => setTaskDue(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
              <div>
                <label htmlFor="task-pts" className="block text-xs font-medium text-[#1A1816] mb-1">Credits</label>
                <input id="task-pts" type="number" min="5" max="200" required value={taskCredits} onChange={(e) => setTaskCredits(e.target.value)} className="w-full px-3 py-2 text-sm font-mono-nums border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
            </div>
            <div>
              <label htmlFor="task-desc" className="block text-xs font-medium text-[#1A1816] mb-1">Instructions</label>
              <textarea id="task-desc" rows={3} required value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>
            <button type="submit" className="w-full py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md cursor-pointer">
              Assign Task
            </button>
          </form>

          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              {tasks.map((t) => (
                <div key={t.id} className="bg-white border border-[#E5E0D8] rounded-lg p-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#5C564E]">Due {t.dueDate} · {t.submissionCount} submitted · {t.credits} pts</p>
                    <p className="font-medium text-[#1A1816] mt-1">{t.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/tasks/${t.id}`, { method: 'DELETE' });
                      onToast('Task removed.');
                      await loadAll();
                      onDataChanged();
                    }}
                    className="px-2.5 py-1 text-xs text-[#991B1B] border border-[#991B1B]/25 rounded hover:bg-[#991B1B]/8 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

            {taskSubs.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#1A1816]">Recent Student Submissions</h3>
                <div className="bg-white border border-[#E5E0D8] rounded-lg divide-y divide-[#E5E0D8]">
                  {taskSubs.slice(0, 8).map((sub) => (
                    <div key={sub.id} className="p-4 text-sm">
                      <p className="font-medium text-[#1A1816]">
                        {sub.studentName} <span className="font-mono-nums text-xs text-[#5C564E]">({sub.rollNo})</span>
                      </p>
                      <p className="text-[#5C564E] mt-1">{sub.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TIMED TESTS TAB */}
      {tab === 'tests' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleCreateTest} className="lg:col-span-6 bg-white border border-[#E5E0D8] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#1A1816]">Conduct Timed Test</h2>
            <div>
              <label htmlFor="test-title" className="block text-xs font-medium text-[#1A1816] mb-1">Test Title</label>
              <input id="test-title" required value={testTitle} onChange={(e) => setTestTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="test-cat" className="block text-xs font-medium text-[#1A1816] mb-1">Topic</label>
                <input id="test-cat" required value={testCat} onChange={(e) => setTestCat(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
              <div>
                <label htmlFor="test-diff" className="block text-xs font-medium text-[#1A1816] mb-1">Level</label>
                <select id="test-diff" value={testDiff} onChange={(e) => setTestDiff(e.target.value as Difficulty)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]">
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label htmlFor="test-dur" className="block text-xs font-medium text-[#1A1816] mb-1">Limit (min)</label>
                <input id="test-dur" type="number" min="1" max="180" required value={testDuration} onChange={(e) => setTestDuration(e.target.value)} className="w-full px-3 py-2 text-sm font-mono-nums border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
            </div>
            <div>
              <label htmlFor="test-desc" className="block text-xs font-medium text-[#1A1816] mb-1">Description</label>
              <input id="test-desc" required value={testDesc} onChange={(e) => setTestDesc(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>

            <div className="space-y-3 pt-2 border-t border-[#E5E0D8]">
              {testQuestions.map((q, qIdx) => (
                <div key={qIdx} className="p-3 bg-[#F9F8F6] rounded-md border border-[#E5E0D8] space-y-2">
                  <input
                    required
                    aria-label={`Question ${qIdx + 1} prompt`}
                    value={q.prompt}
                    onChange={(e) => {
                      const next = [...testQuestions];
                      next[qIdx].prompt = e.target.value;
                      setTestQuestions(next);
                    }}
                    placeholder={`Question ${qIdx + 1}`}
                    className="w-full px-2.5 py-1.5 text-sm bg-white border border-[#E5E0D8] rounded"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => (
                      <input
                        key={optIdx}
                        required={optIdx < 2}
                        value={opt}
                        onChange={(e) => {
                          const next = [...testQuestions];
                          next[qIdx].options[optIdx] = e.target.value;
                          setTestQuestions(next);
                        }}
                        placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                        className="px-2.5 py-1 text-xs bg-white border border-[#E5E0D8] rounded"
                      />
                    ))}
                  </div>
                  <select
                    aria-label={`Correct option for question ${qIdx + 1}`}
                    value={q.correctIndex}
                    onChange={(e) => {
                      const next = [...testQuestions];
                      next[qIdx].correctIndex = Number(e.target.value);
                      setTestQuestions(next);
                    }}
                    className="px-2 py-1 text-xs bg-white border border-[#E5E0D8] rounded"
                  >
                    <option value={0}>Correct: A</option>
                    <option value={1}>Correct: B</option>
                    <option value={2}>Correct: C</option>
                    <option value={3}>Correct: D</option>
                  </select>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setTestQuestions((prev) => [
                    ...prev,
                    { prompt: '', options: ['', '', '', ''], correctIndex: 0 },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1B3B6F] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Question
              </button>
            </div>

            <button type="submit" className="w-full py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md cursor-pointer">
              Publish Timed Test
            </button>
          </form>

          <div className="lg:col-span-6 space-y-5">
            {tests.map((t) => (
              <div key={t.id} className="bg-white border border-[#E5E0D8] rounded-lg p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5C564E]">{t.durationMinutes} min · {t.questionCount} questions · {t.submissionCount} attempts</p>
                  <p className="font-medium text-[#1A1816] mt-1">{t.title}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/tests/${t.id}`, { method: 'DELETE' });
                    onToast('Timed test deleted.');
                    await loadAll();
                    onDataChanged();
                  }}
                  className="px-2.5 py-1 text-xs text-[#991B1B] border border-[#991B1B]/25 rounded hover:bg-[#991B1B]/8 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}

            {testSubs.length > 0 && (
              <div className="bg-white border border-[#E5E0D8] rounded-lg divide-y divide-[#E5E0D8]">
                <p className="px-4 py-3 text-xs font-semibold text-[#1A1816] bg-[#F9F8F6]">Recent Test Attempts</p>
                {testSubs.slice(0, 8).map((sub) => (
                  <div key={sub.id} className="px-4 py-3 text-sm flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-[#1A1816]">{sub.studentName} <span className="font-mono-nums text-xs text-[#5C564E]">({sub.rollNo})</span></p>
                      <p className="text-xs text-[#5C564E]">{sub.testTitle}</p>
                    </div>
                    <span className="font-mono-nums text-xs font-semibold text-[#1B3B6F]">
                      {sub.score}/{sub.total} ({sub.accuracy}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PDF UPLOAD TAB */}
      {tab === 'pdfs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleUploadPdf} className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#1A1816]">Upload Study PDF</h2>
            <p className="text-xs text-[#5C564E]">
              Automatically uploads to Cloudinary when credentials are configured, or stores securely on the server.
            </p>
            <div>
              <label htmlFor="pdf-title" className="block text-xs font-medium text-[#1A1816] mb-1">PDF Title</label>
              <input id="pdf-title" required value={pdfTitle} onChange={(e) => setPdfTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pdf-cat" className="block text-xs font-medium text-[#1A1816] mb-1">Category</label>
                <input id="pdf-cat" required value={pdfCat} onChange={(e) => setPdfCat(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
              </div>
              <div>
                <label htmlFor="pdf-diff" className="block text-xs font-medium text-[#1A1816] mb-1">Level</label>
                <select id="pdf-diff" value={pdfDiff} onChange={(e) => setPdfDiff(e.target.value as 'Easy' | 'Medium' | 'Hard' | 'All Levels')} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]">
                  <option value="All Levels">All Levels</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="pdf-desc" className="block text-xs font-medium text-[#1A1816] mb-1">Description</label>
              <textarea id="pdf-desc" rows={2} value={pdfDesc} onChange={(e) => setPdfDesc(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded-md bg-[#F9F8F6]" />
            </div>
            <div>
              <label htmlFor="pdf-file" className="block text-xs font-medium text-[#1A1816] mb-1">PDF File (max 10 MB)</label>
              <input
                id="pdf-file"
                type="file"
                accept="application/pdf,.pdf"
                required
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-[#5C564E]"
              />
            </div>
            <button type="submit" className="w-full py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md cursor-pointer inline-flex items-center justify-center gap-2">
              <Upload className="w-4 h-4" aria-hidden="true" />
              Upload PDF
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {pdfs.map((p) => (
              <div key={p.id} className="bg-white border border-[#E5E0D8] rounded-lg p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5C564E]">{p.category} · {p.difficulty} · {p.downloadCount} downloads · {p.storageType}</p>
                  <p className="font-medium text-[#1A1816] mt-1">{p.title}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/pdfs/${p.id}`, { method: 'DELETE' });
                    onToast('PDF deleted.');
                    await loadAll();
                    onDataChanged();
                  }}
                  className="px-2.5 py-1 text-xs text-[#991B1B] border border-[#991B1B]/25 rounded hover:bg-[#991B1B]/8 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
