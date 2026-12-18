import { useEffect, useState, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2, X } from 'lucide-react';
import { apiRequest, setAuthToken } from './api';
import { Navbar, type AppView } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { HomeView } from './components/HomeView';
import { CurriculumView } from './components/CurriculumView';
import { LibraryView } from './components/LibraryView';
import { PracticeView } from './components/PracticeView';
import { PollsAndTasksView } from './components/PollsAndTasksView';
import { TestsView } from './components/TestsView';
import { LeaderboardView } from './components/LeaderboardView';
import { AdminConsole } from './components/AdminConsole';
import type {
  ClubOverviewStats,
  LeaderboardEntry,
  PdfResource,
  PollItem,
  StudentPublic,
  SyllabusModule,
  TaskItem,
  TimedTestPublic,
  UserRole,
} from './types';

gsap.registerPlugin(ScrollTrigger);

const VALID_VIEWS: AppView[] = [
  'home',
  'curriculum',
  'library',
  'practice',
  'polls',
  'tests',
  'leaderboard',
  'admin',
];

function getInitialView(): AppView {
  const param = new URLSearchParams(window.location.search).get('view') as AppView | null;
  if (param && VALID_VIEWS.includes(param) && param !== 'admin') {
    return param;
  }
  return 'home';
}

export default function App() {
  const [view, setView] = useState<AppView>(getInitialView);
  const [role, setRole] = useState<UserRole | null>(null);
  const [student, setStudent] = useState<StudentPublic | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'signup' | 'admin'>('login');

  const [stats, setStats] = useState<ClubOverviewStats | null>(null);
  const [modules, setModules] = useState<SyllabusModule[]>([]);
  const [pdfs, setPdfs] = useState<PdfResource[]>([]);
  const [polls, setPolls] = useState<PollItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [tests, setTests] = useState<TimedTestPublic[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const [toast, setToast] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const loadClubData = useCallback(async () => {
    try {
      const [ovRes, modRes, pdfRes, pollRes, taskRes, testRes, lbRes] = await Promise.all([
        apiRequest<ClubOverviewStats>('/api/overview'),
        apiRequest<{ modules: SyllabusModule[] }>('/api/syllabus'),
        apiRequest<{ pdfs: PdfResource[] }>('/api/pdfs'),
        apiRequest<{ polls: PollItem[] }>('/api/polls'),
        apiRequest<{ tasks: TaskItem[] }>('/api/tasks'),
        apiRequest<{ tests: TimedTestPublic[] }>('/api/tests'),
        apiRequest<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard'),
      ]);
      setStats(ovRes);
      setModules(modRes.modules);
      setPdfs(pdfRes.pdfs);
      setPolls(pollRes.polls);
      setTasks(taskRes.tasks);
      setTests(testRes.tests);
      setLeaderboard(lbRes.leaderboard);
    } catch {
      // Quietly keep previous state on transient fetch failures
    }
  }, []);

  useEffect(() => {
    void loadClubData();
  }, [loadClubData]);

  // GSAP subtle entrance & scroll choreography respecting reduced motion
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!mainRef.current) return;

    const ctx = gsap.context(() => {
      if (view === 'home') {
        gsap.from('.gsap-hero', {
          y: 18,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
        gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
          gsap.from(el, {
            y: 20,
            opacity: 0,
            duration: 0.55,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          });
        });
      }
    }, mainRef);

    return () => ctx.revert();
  }, [view]);

  const handleNavigate = (nextView: AppView) => {
    if (nextView === 'admin' && role !== 'admin') {
      setAuthInitialTab('admin');
      setAuthModalOpen(true);
      return;
    }
    setView(nextView);
    const url = nextView === 'home' ? '/' : `/?view=${nextView}`;
    window.history.replaceState({}, '', url);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenAuth = (tab: 'login' | 'signup' | 'admin' = 'login') => {
    setAuthInitialTab(tab);
    setAuthModalOpen(true);
  };

  const handleStudentAuth = (payload: { token: string; user: StudentPublic; message?: string }) => {
    setAuthToken(payload.token);
    setRole('student');
    setStudent(payload.user);
    if (payload.message) showToast(payload.message);
    void loadClubData();
  };

  const handleAdminAuth = (payload: { token: string; adminName: string; message?: string }) => {
    setAuthToken(payload.token);
    setRole('admin');
    setStudent(null);
    setView('admin');
    if (payload.message) showToast(payload.message);
    void loadClubData();
  };

  const handleLogout = () => {
    setAuthToken(null);
    setRole(null);
    setStudent(null);
    if (view === 'admin') setView('home');
    showToast('Signed out.');
    void loadClubData();
  };

  const handleUserUpdate = (updated: StudentPublic, toastMsg?: string) => {
    setStudent(updated);
    if (toastMsg) showToast(toastMsg);
    void loadClubData();
  };

  const activePoll = polls.find((p) => !p.isClosed) ?? polls[0] ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#1A1816]">
      <Navbar
        activeView={view}
        onNavigate={handleNavigate}
        role={role}
        student={student}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      <main ref={mainRef} className="flex-1">
        {view === 'home' && (
          <HomeView
            stats={stats}
            topLeaders={leaderboard}
            activePoll={activePoll}
            student={student}
            onNavigate={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {view === 'curriculum' && (
          <CurriculumView
            modules={modules}
            pdfs={pdfs}
            student={student}
            onUserUpdate={handleUserUpdate}
            onRequireAuth={() => handleOpenAuth('login')}
          />
        )}

        {view === 'library' && (
          <LibraryView pdfs={pdfs} onRefresh={() => void loadClubData()} />
        )}

        {view === 'practice' && (
          <PracticeView
            student={student}
            onUserUpdate={handleUserUpdate}
            onRequireAuth={() => handleOpenAuth('login')}
          />
        )}

        {view === 'polls' && (
          <PollsAndTasksView
            polls={polls}
            tasks={tasks}
            student={student}
            onRefresh={() => void loadClubData()}
            onUserUpdate={handleUserUpdate}
            onRequireAuth={() => handleOpenAuth('login')}
          />
        )}

        {view === 'tests' && (
          <TestsView
            tests={tests}
            student={student}
            onRefresh={() => void loadClubData()}
            onUserUpdate={handleUserUpdate}
            onRequireAuth={() => handleOpenAuth('login')}
          />
        )}

        {view === 'leaderboard' && (
          <LeaderboardView entries={leaderboard} student={student} />
        )}

        {view === 'admin' && role === 'admin' && (
          <AdminConsole
            onDataChanged={() => void loadClubData()}
            onToast={showToast}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenAdmin={() => {
          if (role === 'admin') {
            handleNavigate('admin');
          } else {
            handleOpenAuth('admin');
          }
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialTab={authInitialTab}
        onClose={() => setAuthModalOpen(false)}
        onStudentAuth={handleStudentAuth}
        onAdminAuth={handleAdminAuth}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-5 z-50 max-w-sm bg-[#1A1816] text-white px-4 py-3 rounded-md shadow-lg flex items-center gap-2.5 text-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#8FB3E8] shrink-0" aria-hidden="true" />
          <span className="flex-1">{toast}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
