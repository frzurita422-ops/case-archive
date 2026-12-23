'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import '@/components/dashboard/dashboard.css';
import { BrandWordmark } from '@/components/BrandWordmark';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { loadGlobalTheme } from '@/lib/globalTheme';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    loadGlobalTheme('clinical-sage');
    if (typeof window === 'undefined') return;
    const handlePageShow = () => {
      setGoogleBusy(false);
      setBusy(false);
    };
    window.addEventListener('pageshow', handlePageShow);
    const params = new URLSearchParams(window.location.search);
    const isSignupMode = params.get('mode') === 'signup';
    const errParam = params.get('error');
    const errDesc = params.get('error_description');
    let t: number | undefined;
    if (isSignupMode || errParam) {
      const message = errParam
        ? errDesc ||
          (errParam === 'confirmation_failed'
            ? 'Sign-in could not be completed. Please try again.'
            : errParam)
        : null;
      t = window.setTimeout(() => {
        if (isSignupMode) setMode('signup');
        if (message) setError(message);
      }, 0);
    }
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      if (t !== undefined) window.clearTimeout(t);
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    setGoogleBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const nextParam =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next') || '/dashboard'
          : '/dashboard';
      const redirectTo =
        typeof window !== 'undefined'
          ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextParam)}`
          : undefined;
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (oauthErr) {
        setError(oauthErr.message);
        setGoogleBusy(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
      setGoogleBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const nextParam =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next') || '/dashboard'
          : '/dashboard';

      if (mode === 'login') {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
          return;
        }
        router.push(nextParam);
        router.refresh();
      } else {
        // Instant server-side signup so the new account signs in and lands straight on /dashboard
        const signupRes = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: email.trim(),
            password,
            fullName: fullName.trim(),
          }),
        });
        const signupJson = (await signupRes.json()) as {
          ok?: boolean;
          error?: string;
          fallbackClientSignup?: boolean;
        };

        if (signupRes.ok && signupJson.ok) {
          const { error: loginErr } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (loginErr) {
            setError(loginErr.message);
            return;
          }
          router.replace('/dashboard');
          router.refresh();
          return;
        }

        if (!signupJson.fallbackClientSignup) {
          setError(signupJson.error || 'Could not create account.');
          return;
        }

        // Fallback if server admin key is not configured in this environment
        const emailRedirectTo =
          typeof window !== 'undefined'
            ? `${window.location.origin}/auth/callback?next=/dashboard`
            : undefined;
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo,
            data: {
              full_name: fullName.trim(),
            },
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        if (data.session) {
          router.replace('/dashboard');
          router.refresh();
          return;
        }
        setNotice(
          'Account created! Click the confirmation link sent to your inbox to enter your Dashboard.'
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="home-shell saas-shell">
      <header className="home-topbar">
        <Link href="/dashboard" className="wordmark-link" title="Return to Case Archive Dashboard">
          <BrandWordmark title="CASE ARCHIVE" subtitle="TRAINING PORTAL" />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link href="/dashboard" className="btn btn-secondary btn-sm">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <section className="saas-auth-wrap">
        <article className="paper-card saas-auth-card">
          <div className="card-band">
            <div>
              <span className="micro-label">CASE ARCHIVE SAAS</span>
              <strong style={{ display: 'block', fontSize: '16px' }}>
                {mode === 'login' ? 'Sign In to Your Dashboard' : 'Create a Learner Account'}
              </strong>
            </div>
            <div className="saas-auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`saas-tab-btn ${mode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`saas-tab-btn ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
              >
                Sign Up
              </button>
            </div>
          </div>

          <div className="card-body">
            <p className="saas-muted" style={{ marginTop: 0, marginBottom: '16px' }}>
              {mode === 'login'
                ? 'Access your assigned Case Studies, Dashboard Library, and role workspace.'
                : 'Self-signup creates a Learner account. Admins can upgrade accounts to Instructor or Admin inside the Dashboard.'}
            </p>

            {error && <div className="saas-alert saas-alert-error">{error}</div>}
            {notice && <div className="saas-alert saas-alert-ok">{notice}</div>}

            <button
              type="button"
              className="btn btn-secondary"
              disabled={busy || googleBusy}
              onClick={handleGoogleSignIn}
              style={{
                width: '100%',
                justifyContent: 'center',
                gap: '10px',
                background: '#ffffff',
                color: '#1f2937',
                border: '1px solid var(--border-subtle)',
                fontWeight: 600,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                />
              </svg>
              <span>
                {googleBusy
                  ? 'Redirecting to Google…'
                  : mode === 'login'
                    ? 'Sign in with Google'
                    : 'Sign up with Google'}
              </span>
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                margin: '16px 0',
              }}
            >
              <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
              <span className="micro-label">OR CONTINUE WITH EMAIL</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
            </div>

            <form onSubmit={handleSubmit} className="saas-form" method="post" autoComplete="on">
              {mode === 'signup' && (
                <label className="saas-field" htmlFor="auth-fullname">
                  <span className="micro-label">FULL NAME</span>
                  <input
                    id="auth-fullname"
                    name="name"
                    type="text"
                    className="saas-input"
                    placeholder="e.g., Ana Morales"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </label>
              )}

              <label className="saas-field" htmlFor="auth-email">
                <span className="micro-label">EMAIL ADDRESS</span>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  className="saas-input"
                  placeholder="you@company.com"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>

              <label className="saas-field" htmlFor="auth-password">
                <span className="micro-label">PASSWORD</span>
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  className="saas-input"
                  placeholder="At least 6 characters"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </label>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={busy}
                style={{ width: '100%', justifyContent: 'center', marginTop: '6px' }}
              >
                {busy
                  ? mode === 'login'
                    ? 'Signing in…'
                    : 'Creating account…'
                  : mode === 'login'
                    ? 'Enter Dashboard →'
                    : 'Create Account →'}
              </button>
            </form>
          </div>
        </article>
      </section>

      <footer className="home-footer">
        <span className="micro-label">CASE ARCHIVE · GUIDED TRAINING PORTAL</span>
        <span className="micro-label">SUPABASE AUTH · ROLE-BASED SAAS WORKSPACE</span>
      </footer>
    </main>
  );
}
