'use client';

import { useActionState } from 'react';
import { signUp, verifyEmail } from '@/lib/auth-actions';
import { getInsforge } from '@/lib/insforge';
import Link from 'next/link';

export default function SignUpPage() {
  const [state, action, pending] = useActionState(signUp, null);
  const [verifyState, verifyAction, verifyPending] = useActionState(verifyEmail, null);

  const handleOAuth = async (provider: 'google' | 'github') => {
    const insforge = getInsforge();
    await insforge.auth.signInWithOAuth({ provider, redirectTo: `${window.location.origin}/progress` });
  };

  /* ── Email verification step ── */
  if (state?.verify) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 50% 40%, rgba(198,241,53,.05) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <Link href="/" style={{ fontFamily: 'var(--font-display)', fontSize: '36px', letterSpacing: '3px', color: 'var(--white)', textDecoration: 'none' }}>
              FORGE<span style={{ color: 'var(--neon)' }}>FIT</span>
            </Link>
          </div>

          <div className="log-form">
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📬</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>Check Your Email</h2>
              <p style={{ color: 'var(--muted)', fontSize: '14px', lineHeight: '1.7' }}>
                We sent a 6-digit code to <strong style={{ color: 'var(--white)' }}>{state.email}</strong>
              </p>
            </div>

            <form action={verifyAction}>
              <input type="hidden" name="email" value={state.email} />
              <div className="form-field" style={{ marginBottom: '24px' }}>
                <label className="form-label">Verification Code</label>
                <input
                  name="otp"
                  type="text"
                  className="form-input"
                  placeholder="1 2 3 4 5 6"
                  maxLength={6}
                  required
                  autoFocus
                  style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px', fontFamily: 'var(--font-display)' }}
                />
              </div>

              {verifyState?.error && (
                <div style={{ background: 'rgba(255,68,68,.1)', border: '1px solid rgba(255,68,68,.3)', borderRadius: '4px', padding: '12px 16px', marginBottom: '20px' }}>
                  <p style={{ color: '#ff6666', fontSize: '13px', fontFamily: 'var(--font-ui)', letterSpacing: '0.5px' }}>⚠ {verifyState.error}</p>
                </div>
              )}

              <button className="log-btn" style={{ width: '100%', justifyContent: 'center', display: 'flex' }} disabled={verifyPending}>
                {verifyPending ? 'Verifying…' : 'Verify & Continue →'}
              </button>
            </form>
          </div>

          <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--muted)', fontSize: '13px' }}>
            Wrong email?{' '}
            <Link href="/sign-up" style={{ color: 'var(--neon)', fontFamily: 'var(--font-ui)', letterSpacing: '1px', textTransform: 'uppercase', fontSize: '11px' }}>
              Start over
            </Link>
          </p>
        </div>
      </div>
    );
  }

  /* ── Registration form ── */
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative', overflow: 'hidden' }}>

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
          <p style={{ color: 'var(--muted)', marginTop: '10px', fontSize: '15px' }}>Start your journey. It's free.</p>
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
              <label className="form-label">Full Name</label>
              <input name="name" type="text" className="form-input" placeholder="Your name" required autoComplete="name" />
            </div>
            <div className="form-field" style={{ marginBottom: '16px' }}>
              <label className="form-label">Email</label>
              <input name="email" type="email" className="form-input" placeholder="you@example.com" required autoComplete="email" />
            </div>
            <div className="form-field" style={{ marginBottom: '24px' }}>
              <label className="form-label">Password</label>
              <input name="password" type="password" className="form-input" placeholder="Min 6 characters" minLength={6} required autoComplete="new-password" />
            </div>

            {state?.error && (
              <div style={{ background: 'rgba(255,68,68,.1)', border: '1px solid rgba(255,68,68,.3)', borderRadius: '4px', padding: '12px 16px', marginBottom: '20px' }}>
                <p style={{ color: '#ff6666', fontSize: '13px', fontFamily: 'var(--font-ui)', letterSpacing: '0.5px' }}>⚠ {state.error}</p>
              </div>
            )}

            <button className="log-btn" style={{ width: '100%', justifyContent: 'center', display: 'flex' }} disabled={pending}>
              {pending ? 'Creating account…' : 'Create Account →'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '20px', color: 'var(--muted)', fontSize: '12px', lineHeight: '1.6' }}>
            By signing up you agree to our{' '}
            <Link href="/terms" style={{ color: 'var(--neon)' }}>Terms</Link>
            {' '}and{' '}
            <Link href="/privacy" style={{ color: 'var(--neon)' }}>Privacy Policy</Link>.
          </p>
        </div>

        {/* Footer link */}
        <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--muted)', fontSize: '14px' }}>
          Already have an account?{' '}
          <Link href="/sign-in" style={{ color: 'var(--neon)', fontFamily: 'var(--font-ui)', letterSpacing: '1px', textTransform: 'uppercase', fontSize: '12px' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
