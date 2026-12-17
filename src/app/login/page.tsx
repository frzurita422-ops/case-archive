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
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    loadGlobalTheme('clinical-sage');
  }, []);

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
          // Immediately take newly created account straight to /dashboard
          router.replace('/dashboard');
          router.refresh();
          return;
        }
        // If Supabase requires email confirmation before issuing a session, try immediate sign-in
        // fallback or prompt user to click their confirmation link (which now redirects to /dashboard).
        const { data: signInData } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInData?.session) {
          router.replace('/dashboard');
          router.refresh();
          return;
        }
        setNotice(
          'Account created! Click the confirmation link sent to your inbox—it will take you straight into your Dashboard.'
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
        <Link href="/" className="wordmark-link" title="Return to Case Archive Landing Page">
          <BrandWordmark title="CASE ARCHIVE" subtitle="TRAINING PORTAL" />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link href="/" className="btn btn-secondary btn-sm">
            ← Landing Page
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
