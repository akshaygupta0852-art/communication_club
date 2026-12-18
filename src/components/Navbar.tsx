import { useState, useRef, useEffect } from 'react';
import { Menu, X, Flame, ChevronDown, LogOut, Shield, LayoutDashboard, ClipboardList, Timer } from 'lucide-react';
import type { StudentPublic, UserRole } from '../types';

export type AppView =
  | 'home'
  | 'curriculum'
  | 'library'
  | 'practice'
  | 'polls'
  | 'tests'
  | 'leaderboard'
  | 'admin';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  role: UserRole | null;
  student: StudentPublic | null;
  onOpenAuth: (initialTab?: 'login' | 'signup' | 'admin') => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'library', label: 'Library' },
  { id: 'practice', label: 'Practice' },
  { id: 'polls', label: 'Polls' },
  { id: 'leaderboard', label: 'Leaderboard' },
];

export function Navbar({
  activeView,
  onNavigate,
  role,
  student,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F9F8F6]/95 backdrop-blur-sm border-b border-[#E5E0D8]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-semibold tracking-tight text-[#1A1816] hover:text-[#1B3B6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Communication Club
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5C564E]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1B3B6F] font-semibold'
                    : 'hover:text-[#1A1816]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#1B3B6F]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action / Account button */}
        <div className="flex items-center gap-3 shrink-0">
          {!role ? (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium bg-white border border-[#E5E0D8] hover:border-[#1B3B6F]/40 rounded-md text-[#1A1816] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {role === 'admin' ? (
                  <>
                    <Shield className="w-4 h-4 text-[#1B3B6F]" aria-hidden="true" />
                    <span>Admin</span>
                  </>
                ) : (
                  <>
                    <span className="font-mono-nums text-xs text-[#8C5A2B] inline-flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                      {student?.streak ?? 1}
                    </span>
                    <span className="max-w-[110px] truncate">{student?.name.split(' ')[0]}</span>
                  </>
                )}
                <ChevronDown className="w-3.5 h-3.5 text-[#5C564E]" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 bg-white border border-[#E5E0D8] rounded-md shadow-lg py-2 z-50"
                >
                  {role === 'student' && student && (
                    <div className="px-4 py-2.5 border-b border-[#E5E0D8]">
                      <p className="text-sm font-semibold text-[#1A1816] truncate">{student.name}</p>
                      <p className="text-xs font-mono-nums text-[#5C564E] mt-0.5">
                        {student.rollNo} · {student.credits} pts
                      </p>
                    </div>
                  )}
                  {role === 'admin' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleNav('admin')}
                      className="w-full px-4 py-2 text-left text-sm text-[#1A1816] hover:bg-[#F2EFE9] flex items-center gap-2.5 cursor-pointer"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#1B3B6F]" aria-hidden="true" />
                      Admin Console
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNav('tests')}
                    className="w-full px-4 py-2 text-left text-sm text-[#1A1816] hover:bg-[#F2EFE9] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Timer className="w-4 h-4 text-[#5C564E]" aria-hidden="true" />
                    Timed Tests
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNav('polls')}
                    className="w-full px-4 py-2 text-left text-sm text-[#1A1816] hover:bg-[#F2EFE9] flex items-center gap-2.5 cursor-pointer"
                  >
                    <ClipboardList className="w-4 h-4 text-[#5C564E]" aria-hidden="true" />
                    Polls & Tasks
                  </button>
                  <div className="my-1 border-t border-[#E5E0D8]" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-[#991B1B] hover:bg-[#F2EFE9] flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#E5E0D8] text-[#1A1816] hover:bg-[#F2EFE9] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E0D8] bg-[#F9F8F6] px-5 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer ${
                activeView === item.id
                  ? 'bg-[#1B3B6F]/10 text-[#1B3B6F] font-semibold'
                  : 'text-[#1A1816] hover:bg-[#F2EFE9]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNav('tests')}
            className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer ${
              activeView === 'tests'
                ? 'bg-[#1B3B6F]/10 text-[#1B3B6F] font-semibold'
                : 'text-[#1A1816] hover:bg-[#F2EFE9]'
            }`}
          >
            Timed Tests
          </button>
          {role === 'admin' && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="w-full text-left px-3 py-2.5 rounded-md text-sm font-semibold text-[#1B3B6F] hover:bg-[#F2EFE9] cursor-pointer"
            >
              Admin Console
            </button>
          )}
          {!role && (
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('login');
                }}
                className="w-full py-2.5 text-sm font-medium text-white bg-[#1B3B6F] rounded-md cursor-pointer"
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
