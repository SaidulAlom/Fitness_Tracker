'use client';

import { useActionState } from 'react';
import { sendResetEmail, resetPassword } from '@/lib/auth-actions';
import Link from 'next/link';

function BgLayer() {
  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 50% 40%, rgba(198,241,53,.05) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(198,241,53,.03) 1px, transparent 1px), linear-gradient(90deg, rgba(198,241,53,.03) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
        maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)',
      }} />
    </>
  );
}

function Logo() {
  return (
    <div style={{ textAlign: 'center', marginBottom: '40px' }}>
      <Link href="/" style={{ fontFamily: 'var(--font-display)', fontSize: '36px', letterSpacing: '3px', color: 'var(--white)', textDecoration: 'none' }}>
        FORGE<span style={{ color: 'var(--neon)' }}>FIT</span>
      </Link>
    </div>
  );
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div style={{ background: 'rgba(255,68,68,.1)', border: '1px solid rgba(255,68,68,.3)', borderRadius: '4px', padding: '12px 16px', marginBottom: '20px' }}>
      <p style={{ color: '#ff6666', fontSize: '13px', fontFamily: 'var(--font-ui)', letterSpacing: '0.5px' }}>⚠ {msg}</p>
    </div>
  );
}

export default function ForgotPasswordPage() {
  const [sendState, sendAction, sendPending] = useActionState(sendResetEmail, null);
  const [resetState, resetAction, resetPending] = useActionState(resetPassword, null);

  /* ── Step 2: enter code + new password ── */
  if (sendState?.sent) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative', overflow: 'hidden' }}>
        <BgLayer />
        <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }}>
          <Logo />
          <div className="log-form">
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔑</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>Reset Password</h2>
              <p style={{ color: 'var(--muted)', fontSize: '14px', lineHeight: '1.7' }}>
                Enter the code sent to <strong style={{ color: 'var(--white)' }}>{sendState.email}</strong>
              </p>
            </div>

            <form action={resetAction}>
              <input type="hidden" name="email" value={sendState.email} />
              <div className="form-field" style={{ marginBottom: '16px' }}>
                <label className="form-label">Reset Code</label>
                <input
                  name="code"
                  type="text"
                  className="form-input"
                  placeholder="1 2 3 4 5 6"
                  maxLength={6}
                  required
                  autoFocus
                  style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px', fontFamily: 'var(--font-display)' }}
                />
              </div>
              <div className="form-field" style={{ marginBottom: '24px' }}>
                <label className="form-label">New Password</label>
                <input name="password" type="password" className="form-input" placeholder="Min 6 characters" minLength={6} required autoComplete="new-password" />
              </div>

              {resetState?.error && <ErrorBox msg={resetState.error} />}

              <button className="log-btn" style={{ width: '100%', justifyContent: 'center', display: 'flex' }} disabled={resetPending}>
                {resetPending ? 'Resetting…' : 'Set New Password →'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  /* ── Step 1: enter email ── */
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative', overflow: 'hidden' }}>
      <BgLayer />
      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }}>
        <Logo />
        <div className="log-form">
          <div style={{ marginBottom: '28px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>Forgot Password</h2>
            <p style={{ color: 'var(--muted)', fontSize: '14px', lineHeight: '1.7' }}>Enter your email and we'll send you a reset code.</p>
          </div>

          <form action={sendAction}>
            <div className="form-field" style={{ marginBottom: '24px' }}>
              <label className="form-label">Email</label>
              <input name="email" type="email" className="form-input" placeholder="you@example.com" required autoComplete="email" />
            </div>

            {sendState?.error && <ErrorBox msg={sendState.error} />}

            <button className="log-btn" style={{ width: '100%', justifyContent: 'center', display: 'flex' }} disabled={sendPending}>
              {sendPending ? 'Sending…' : 'Send Reset Code →'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--muted)', fontSize: '14px' }}>
          Remembered it?{' '}
          <Link href="/sign-in" style={{ color: 'var(--neon)', fontFamily: 'var(--font-ui)', letterSpacing: '1px', textTransform: 'uppercase', fontSize: '12px' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
