import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { isAuthenticated, login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [uname, setUname] = useState('');
  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const isSignup = mode === 'signup';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isSignup) {
        await register(uname, email, pwd);
      } else {
        await login(email, pwd);
      }
      navigate('/planner');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential?: string) => {
    if (!credential) {
      setError('Google did not return a valid credential token.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle(credential);
      navigate('/planner');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <header className="h-16 px-4 sm:px-8 border-b border-[#222222] flex items-center justify-between">
        <Logo to="/" />
        <Link
          to={isSignup ? '/login' : '/signup'}
          className="text-xs font-mono uppercase tracking-wider text-[#9E9E9E] hover:text-white transition-colors"
        >
          {isSignup ? 'Sign In' : 'Create Account'}
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#111111] border border-[#222222] p-6 sm:p-8">
          <div className="mb-6">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FF1F2D] mb-2">
              {isSignup ? 'New Account' : 'Welcome Back'}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {isSignup ? 'Start your daily log' : 'Sign in to DAYLOG'}
            </h1>
            <p className="text-xs text-[#9E9E9E] mt-1.5">
              {isSignup
                ? '7 default routine anchors will be seeded automatically.'
                : 'Pick up where you left off with today’s plan.'}
            </p>
          </div>

          {error && (
            <div className="mb-5 border border-[#FF1F2D] bg-[#FF1F2D]/10 text-[#FF1F2D] px-3 py-2.5 text-xs font-mono">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <label
                  htmlFor="auth-uname"
                  className="block text-[11px] font-mono uppercase tracking-wider text-[#9E9E9E] mb-1.5"
                >
                  Name
                </label>
                <input
                  id="auth-uname"
                  type="text"
                  required
                  value={uname}
                  onChange={(e) => setUname(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full bg-black border border-[#222222] focus:border-white px-3 py-2.5 text-sm text-white outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-[11px] font-mono uppercase tracking-wider text-[#9E9E9E] mb-1.5"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-black border border-[#222222] focus:border-white px-3 py-2.5 text-sm font-mono text-white outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-pwd"
                className="block text-[11px] font-mono uppercase tracking-wider text-[#9E9E9E] mb-1.5"
              >
                Password
              </label>
              <input
                id="auth-pwd"
                type="password"
                required
                minLength={isSignup ? 6 : 1}
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                placeholder={isSignup ? 'Minimum 6 characters' : 'Enter password'}
                className="w-full bg-black border border-[#222222] focus:border-white px-3 py-2.5 text-sm font-mono text-white outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-[#FF1F2D] hover:bg-[#e01522] text-white text-xs font-mono font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          {/* OR Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#222222]" />
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#9E9E9E]">
              OR
            </span>
            <div className="h-px flex-1 bg-[#222222]" />
          </div>

          {GOOGLE_CLIENT_ID ? (
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={(res) => handleGoogleSuccess(res.credential)}
                onError={() => setError('Google Sign-In was cancelled or failed.')}
                theme="filled_black"
                size="large"
                width="100%"
                text={isSignup ? 'signup_with' : 'continue_with'}
              />
            </div>
          ) : (
            <div className="border border-[#222222] bg-black px-3 py-2.5 text-center">
              <p className="text-[11px] font-mono text-[#9E9E9E]">
                Continue with Google is disabled in local dev.
              </p>
              <p className="text-[10px] font-mono text-[#666666] mt-1">
                Set <code className="text-white">VITE_GOOGLE_CLIENT_ID</code> in{' '}
                <code className="text-white">frontend/.env</code> to enable it.
              </p>
            </div>
          )}

          <p className="mt-6 text-center text-xs text-[#9E9E9E]">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <Link
              to={isSignup ? '/login' : '/signup'}
              className="text-white underline underline-offset-4 hover:text-[#FF1F2D]"
            >
              {isSignup ? 'Sign In' : 'Sign Up'}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
