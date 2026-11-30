import React, { useState } from 'react';
import { ArrowLeft, Check, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { AppRoute } from '../types/studio';

interface LoginPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, authError, clearAuthError } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailMode, setEmailMode] = useState<'signin' | 'signup'>('signin');

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    clearAuthError();
    try {
      await signInWithGoogle();
      onNavigate('dashboard');
    } catch {
      // handled in context
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    clearAuthError();
    try {
      if (emailMode === 'signin') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password);
      }
      onNavigate('dashboard');
    } catch {
      // handled in context
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col justify-between p-6">
      <div className="max-w-5xl w-full mx-auto">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to home</span>
        </button>
      </div>

      <main className="max-w-md w-full mx-auto my-10">
        <div className="rounded-xl bg-white border border-slate-200/80 p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-6">
            <img src="/icon.svg" alt="" className="h-9 w-9 rounded-lg" />
            <div>
              <h1 className="font-display text-xl font-bold text-slate-900">
                Listing Launch Studio AI
              </h1>
              <p className="text-xs text-slate-500">Creator Workspace Access</p>
            </div>
          </div>

          <h2 className="font-display text-lg font-semibold text-slate-900">
            Sign in to your studio
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Use your Google account to securely access your saved digital product profiles, AI
            listing generators, and Cloud Firestore content library.
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
            >
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleGoogleSignIn()}
            className="mt-6 w-full inline-flex items-center justify-center gap-3 rounded-lg bg-[#0F172A] px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.2-4.8 9.2-7.3 0-.5-.1-.9-.1-1.3H12z"
              />
            </svg>
            <span>{submitting ? 'Signing in...' : 'Continue with Google'}</span>
          </button>

          <div className="mt-6 flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            <span>or use email &amp; password</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={(e) => void handleEmailSubmit(e)} className="mt-4 space-y-3">
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
            <input
              type="password"
              required
              minLength={6}
              autoComplete={emailMode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (6+ characters)"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
            >
              {submitting
                ? 'Please wait...'
                : emailMode === 'signin'
                  ? 'Sign in with Email'
                  : 'Create Account with Email'}
            </button>
            <p className="text-center text-xs text-slate-500">
              {emailMode === 'signin' ? (
                <>
                  New here?{' '}
                  <button
                    type="button"
                    onClick={() => setEmailMode('signup')}
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setEmailMode('signin')}
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <Check className="h-3.5 w-3.5 text-blue-700 shrink-0 mt-0.5" />
              <span>Includes 3 sample Etsy, TPT &amp; KDP products to test right away</span>
            </div>
            <div className="flex items-start gap-2">
              <Shield className="h-3.5 w-3.5 text-blue-700 shrink-0 mt-0.5" />
              <span>Private owner-only Cloud Firestore storage &amp; verified API access</span>
            </div>
          </div>
        </div>
      </main>

      <div className="text-center text-xs text-slate-400">
        Listing Launch Studio AI · Etsy, TPT &amp; Amazon KDP Workspace
      </div>
    </div>
  );
};
