import { useState, useEffect, type FormEvent } from 'react';
import { X, Shield, UserCheck, KeyRound } from 'lucide-react';
import { apiRequest } from '../api';
import type { StudentPublic } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  initialTab: 'login' | 'signup' | 'admin';
  onClose: () => void;
  onStudentAuth: (payload: { token: string; user: StudentPublic; message?: string }) => void;
  onAdminAuth: (payload: { token: string; adminName: string; message?: string }) => void;
}

export function AuthModal({
  isOpen,
  initialTab,
  onClose,
  onStudentAuth,
  onAdminAuth,
}: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'signup' | 'admin'>(initialTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Login fields
  const [loginRoll, setLoginRoll] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup fields
  const [signupRoll, setSignupRoll] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  // Admin fields
  const [adminNeedsSetup, setAdminNeedsSetup] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirm, setAdminConfirm] = useState('');

  useEffect(() => {
    setTab(initialTab);
    setError(null);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (isOpen && tab === 'admin') {
      apiRequest<{ needsSetup: boolean }>('/api/auth/admin/status')
        .then((res) => setAdminNeedsSetup(res.needsSetup))
        .catch(() => setAdminNeedsSetup(false));
    }
  }, [isOpen, tab]);

  if (!isOpen) return null;

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: StudentPublic; streakIncremented?: boolean; streakBonus?: number }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ rollNo: loginRoll, password: loginPassword }),
        },
      );
      const msg = res.streakIncremented
        ? `Welcome back, ${res.user.name}! Daily streak updated (+${res.streakBonus ?? 10} credits).`
        : `Welcome back, ${res.user.name}.`;
      onStudentAuth({ token: res.token, user: res.user, message: msg });
      setLoginPassword('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: StudentPublic; message?: string }>(
        '/api/auth/signup',
        {
          method: 'POST',
          body: JSON.stringify({
            rollNo: signupRoll,
            name: signupName,
            email: signupEmail,
            password: signupPassword,
          }),
        },
      );
      onStudentAuth({ token: res.token, user: res.user, message: res.message });
      setSignupPassword('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (adminNeedsSetup && adminPassword !== adminConfirm) {
      setError('Admin passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const endpoint = adminNeedsSetup ? '/api/auth/admin/setup' : '/api/auth/admin/login';
      const res = await apiRequest<{ token: string; adminName: string; message?: string }>(
        endpoint,
        {
          method: 'POST',
          body: JSON.stringify({ password: adminPassword }),
        },
      );
      onAdminAuth({
        token: res.token,
        adminName: res.adminName,
        message: res.message || 'Signed into the Admin Console.',
      });
      setAdminPassword('');
      setAdminConfirm('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1816]/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-[#E5E0D8] rounded-lg shadow-xl overflow-hidden">
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h2 id="auth-modal-title" className="font-display text-2xl font-semibold text-[#1A1816]">
              {tab === 'login'
                ? 'Student Sign In'
                : tab === 'signup'
                  ? 'Join Communication Club'
                  : adminNeedsSetup
                    ? 'Claim Admin Access'
                    : 'Admin Console Login'}
            </h2>
            <p className="text-sm text-[#5C564E] mt-1">
              {tab === 'login'
                ? 'Use your college roll number and password.'
                : tab === 'signup'
                  ? 'Every roll number and email must be unique.'
                  : adminNeedsSetup
                    ? 'One-time setup: create a secure admin password to manage polls, syllabus, tests, and students.'
                    : 'Enter the club coordinator password.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close authentication modal"
            onClick={onClose}
            className="p-1.5 text-[#5C564E] hover:text-[#1A1816] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented mode tabs */}
        <div className="px-6">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2EFE9] rounded-md">
            {(
              [
                { id: 'login', label: 'Sign In' },
                { id: 'signup', label: 'Sign Up' },
                { id: 'admin', label: 'Admin' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setError(null);
                }}
                className={`py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                  tab === t.id
                    ? 'bg-white text-[#1A1816] shadow-xs'
                    : 'text-[#5C564E] hover:text-[#1A1816]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {error && (
            <div
              role="alert"
              className="mb-4 px-3.5 py-2.5 text-sm text-[#991B1B] bg-[#991B1B]/8 border border-[#991B1B]/20 rounded-md"
            >
              {error}
            </div>
          )}

          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-roll" className="block text-sm font-medium text-[#1A1816] mb-1">
                  Roll Number
                </label>
                <input
                  id="login-roll"
                  type="text"
                  required
                  value={loginRoll}
                  onChange={(e) => setLoginRoll(e.target.value)}
                  placeholder="0612CS2610007"
                  className="w-full px-3.5 py-2.5 text-sm font-mono-nums bg-[#F9F8F6] border border-[#E5E0D8] rounded-md text-[#1A1816] focus:bg-white focus:border-[#1B3B6F] outline-none"
                />
              </div>
              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-[#1A1816] mb-1">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-[#E5E0D8] rounded-md text-[#1A1816] focus:bg-white focus:border-[#1B3B6F] outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              <p className="text-xs text-center text-[#5C564E] pt-1">
                New member?{' '}
                <button
                  type="button"
                  onClick={() => setTab('signup')}
                  className="text-[#1B3B6F] font-medium hover:underline cursor-pointer"
                >
                  Create your student account
                </button>
              </p>
            </form>
          )}

          {tab === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-3.5">
              <div>
                <label htmlFor="signup-roll" className="block text-sm font-medium text-[#1A1816] mb-1">
                  Roll Number
                </label>
                <input
                  id="signup-roll"
                  type="text"
                  required
                  value={signupRoll}
                  onChange={(e) => setSignupRoll(e.target.value)}
                  placeholder="0612CS2610007"
                  className="w-full px-3.5 py-2 text-sm font-mono-nums bg-[#F9F8F6] border border-[#E5E0D8] rounded-md text-[#1A1816] focus:bg-white focus:border-[#1B3B6F] outline-none"
                />
              </div>
              <div>
                <label htmlFor="signup-name" className="block text-sm font-medium text-[#1A1816] mb-1">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder="e.g., Rahul Verma"
                  className="w-full px-3.5 py-2 text-sm bg-[#F9F8F6] border border-[#E5E0D8] rounded-md text-[#1A1816] focus:bg-white focus:border-[#1B3B6F] outline-none"
                />
              </div>
              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-[#1A1816] mb-1">
                  College Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="w-full px-3.5 py-2 text-sm bg-[#F9F8F6] border border-[#E5E0D8] rounded-md text-[#1A1816] focus:bg-white focus:border-[#1B3B6F] outline-none"
                />
              </div>
              <div>
                <label htmlFor="signup-password" className="block text-sm font-medium text-[#1A1816] mb-1">
                  Password (min 6 characters)
                </label>
                <input
                  id="signup-password"
                  type="password"
                  required
                  minLength={6}
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full px-3.5 py-2 text-sm bg-[#F9F8F6] border border-[#E5E0D8] rounded-md text-[#1A1816] focus:bg-white focus:border-[#1B3B6F] outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] disabled:opacity-60 rounded-md transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}

          {tab === 'admin' && (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              {adminNeedsSetup && (
                <div className="px-3.5 py-2.5 text-xs text-[#1B3B6F] bg-[#1B3B6F]/6 border border-[#1B3B6F]/20 rounded-md leading-relaxed">
                  First-run mode: no <code className="font-mono-nums">ADMIN_PASSWORD</code> env variable is configured yet.
                  The password you set now is hashed with bcrypt and locked for future sign-ins.
                </div>
              )}
              <div>
                <label htmlFor="admin-password" className="block text-sm font-medium text-[#1A1816] mb-1">
                  {adminNeedsSetup ? 'Set Admin Password (min 6 chars)' : 'Admin Password'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={adminNeedsSetup ? 6 : 1}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder={adminNeedsSetup ? 'Choose your coordinator password' : 'Enter admin password'}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-[#E5E0D8] rounded-md text-[#1A1816] focus:bg-white focus:border-[#1B3B6F] outline-none"
                />
              </div>
              {adminNeedsSetup && (
                <div>
                  <label htmlFor="admin-confirm" className="block text-sm font-medium text-[#1A1816] mb-1">
                    Confirm Admin Password
                  </label>
                  <input
                    id="admin-confirm"
                    type="password"
                    required
                    minLength={6}
                    value={adminConfirm}
                    onChange={(e) => setAdminConfirm(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-[#E5E0D8] rounded-md text-[#1A1816] focus:bg-white focus:border-[#1B3B6F] outline-none"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-sm font-medium text-white bg-[#1B3B6F] hover:bg-[#142D57] disabled:opacity-60 rounded-md transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {adminNeedsSetup ? (
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Shield className="w-4 h-4" aria-hidden="true" />
                )}
                {loading
                  ? 'Verifying...'
                  : adminNeedsSetup
                    ? 'Claim Admin Password'
                    : 'Open Admin Console'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
