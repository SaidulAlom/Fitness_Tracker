'use client';

import { useActionState } from 'react';
import { signIn } from '@/lib/auth-actions';
import { getInsforge } from '@/lib/insforge';
import Link from 'next/link';

export default function SignInPage() {
  const [state, action, pending] = useActionState(signIn, null);

  const handleOAuth = async (provider: 'google' | 'github') => {
    const insforge = getInsforge();
    await insforge.auth.signInWithOAuth({ provider, redirectTo: `${window.location.origin}/progress` });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative', overflow: 'hidden' }}>

      {/* Background */}
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 50% 40%, rgba(198,241,53,.05) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(198,241,53,.03) 1px, transparent 1px), linear-gradient(90deg, rgba(198,241,53,.03) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
        maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)',
      }} />

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <Link href="/" style={{ fontFamily: 'var(--font-display)', fontSize: '36px', letterSpacing: '3px', color: 'var(--white)', textDecoration: 'none' }}>
            FORGE<span style={{ color: 'var(--neon)' }}>FIT</span>
          </Link>
          <p style={{ color: 'var(--muted)', marginTop: '10px', fontSize: '15px' }}>Welcome back. Let's get to work.</p>
        </div>

        {/* Card */}
        <div className="log-form">

          {/* OAuth */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
            <button onClick={() => handleOAuth('google')} className="btn-ghost" style={{ flex: 1, justifyContent: 'center', gap: '8px', padding: '12px' }}>
              <span>G</span> Google
            </button>
            <button onClick={() => handleOAuth('github')} className="btn-ghost" style={{ flex: 1, justifyContent: 'center', gap: '8px', padding: '12px' }}>
              <span>⌥</span> GitHub
            </button>
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            <span style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>or</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
          </div>

          {/* Form */}
          <form action={action}>
            <div className="form-field" style={{ marginBottom: '16px' }}>
              <label className="form-label">Email</label>
              <input name="email" type="email" className="form-input" placeholder="you@example.com" required autoComplete="email" />
            </div>
            <div className="form-field" style={{ marginBottom: '8px' }}>
              <label className="form-label">Password</label>
              <input name="password" type="password" className="form-input" placeholder="••••••••" required autoComplete="current-password" />
            </div>

            <div style={{ textAlign: 'right', marginBottom: '24px' }}>
              <Link href="/forgot-password" style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', letterSpacing: '1px', color: 'var(--muted)', textTransform: 'uppercase' }}>
                Forgot password?
              </Link>
            </div>

            {state?.error && (
              <div style={{ background: 'rgba(255,68,68,.1)', border: '1px solid rgba(255,68,68,.3)', borderRadius: '4px', padding: '12px 16px', marginBottom: '20px' }}>
                <p style={{ color: '#ff6666', fontSize: '13px', fontFamily: 'var(--font-ui)', letterSpacing: '0.5px' }}>⚠ {state.error}</p>
              </div>
            )}

            <button className="log-btn" style={{ width: '100%', justifyContent: 'center', display: 'flex' }} disabled={pending}>
              {pending ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>
        </div>

        {/* Footer link */}
        <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--muted)', fontSize: '14px' }}>
          No account?{' '}
          <Link href="/sign-up" style={{ color: 'var(--neon)', fontFamily: 'var(--font-ui)', letterSpacing: '1px', textTransform: 'uppercase', fontSize: '12px' }}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
