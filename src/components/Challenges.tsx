"use client";

import { useState, useEffect, useRef } from 'react';
import { fetchChallenges, upsertChallenge } from '@/lib/db';

export default function Challenges() {
  const [data, setData] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchChallenges().then(setData);
  }, []);

  const d7 = data['7'] || 0;
  const d30 = data['30'] || 0;
  const pushup = data['pushup'] || 0;

  const todayStr = new Date().toISOString().slice(0, 10);

  // Returns days between two YYYY-MM-DD strings
  const daysBetween = (a: string, b: string) =>
    Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);

  // On load: auto-reset any challenge where last log was 2+ days ago
  useEffect(() => {
    const checked: Record<string, number> = { ...data };
    let changed = false;
    for (const days of [7, 30]) {
      const key = String(days);
      const lastDate = data[`${key}_lastDate`] ? String(data[`${key}_lastDate`]) : null;
      if (lastDate && daysBetween(lastDate, todayStr) > 1 && (data[key] || 0) > 0) {
        checked[key] = 0;
        checked[`${key}_lastDate`] = 0;
        changed = true;
        upsertChallenge(key, 0);
        upsertChallenge(`${key}_lastDate`, 0);
      }
    }
    if (changed) setData(checked);
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const [modalOpen, setModalOpen] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const openModal = () => {
    setInputVal(pushup > 0 ? String(pushup) : '');
    setModalOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const closeModal = () => setModalOpen(false);

  const submitMax = async () => {
    const val = Math.min(Math.max(parseInt(inputVal, 10) || 0, 0), 100);
    const newData = { ...data, pushup: val };
    setData(newData);
    closeModal();
    await upsertChallenge('pushup', val);
    const msg = val >= 100 ? '🏆 Challenge complete! 100 push-ups!' : `💪 Max updated to ${val} reps!`;
    window.dispatchEvent(new CustomEvent('showToast', { detail: msg }));
  };

  const markChallengeDay = async (days: number) => {
    const key = String(days);
    const lastDate = data[`${key}_lastDate`] ? String(data[`${key}_lastDate`]) : null;
    const current = data[key] || 0;

    // Already logged today
    if (lastDate === todayStr) {
      window.dispatchEvent(new CustomEvent('showToast', { detail: '✅ Already logged today!' }));
      return;
    }

    // Missed a day — reset first, then count today as day 1
    const missed = lastDate && daysBetween(lastDate, todayStr) > 1;
    const newVal = missed ? 1 : Math.min(current + 1, days);

    const newData = { ...data, [key]: newVal, [`${key}_lastDate`]: todayStr as any };
    setData(newData);
    await upsertChallenge(key, newVal);
    await upsertChallenge(`${key}_lastDate`, todayStr as any);

    const msg = missed
      ? `💔 Missed a day — restarting! Day 1 of ${days} logged.`
      : newVal >= days
      ? `🏆 Challenge complete! All ${days} days done!`
      : `🔥 Day ${newVal} of ${days} complete! Keep it up!`;
    window.dispatchEvent(new CustomEvent('showToast', { detail: msg }));
  };

  const resetChallenge = async (days: number) => {
    const key = String(days);
    const newData = { ...data, [key]: 0, [`${key}_lastDate`]: 0 as any };
    setData(newData);
    await upsertChallenge(key, 0);
    await upsertChallenge(`${key}_lastDate`, 0);
    window.dispatchEvent(new CustomEvent('showToast', { detail: `🔄 ${days}-day challenge reset!` }));
  };

  const renderDots = (total: number, done: number) => {
    const max = Math.min(total, 30);
    const dots = [];
    for (let i = 1; i <= max; i++) {
      if (i <= done) {
        dots.push(<div key={i} className="day-dot done">✓</div>);
      } else if (i === done + 1) {
        dots.push(<div key={i} className="day-dot today">{i}</div>);
      } else {
        dots.push(<div key={i} className="day-dot">{i}</div>);
      }
    }
    return dots;
  };

  return (
    <section id="challenges" className="section">
      <div className="container">
        <div className="reveal">
          <div className="section-label">Challenges</div>
          <h2 className="section-title">Push Your<br /><span className="orange">Limits</span></h2>
          <p className="section-sub">Structured challenges that build discipline and deliver results. Check off each day. Never break the chain.</p>
        </div>

        <div className="grid-3 reveal reveal-delay-1">
          <div className="challenge-card featured">
            <div className="challenge-badge">Active</div>
            <div className="challenge-days">7</div>
            <div className="challenge-unit">Day Challenge</div>
            <div className="challenge-title">Core Ignition</div>
            <p className="challenge-desc">7 days of targeted core work — planks, crunches, leg raises — 20 minutes per day.</p>
            <div className="challenge-prog">
              <div className="challenge-prog-label">
                <span>Progress</span>
                <span className="neon">{d7} / 7 Days</span>
              </div>
              <div className="challenge-prog-track">
                <div className="challenge-prog-fill" style={{ width: `${(d7/7)*100}%` }}></div>
              </div>
            </div>
            {data['7_lastDate'] && data['7_lastDate'] !== todayStr as any && daysBetween(String(data['7_lastDate']), todayStr) > 1 && (
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '1px', color: '#ff5050', marginBottom: '12px' }}>
                ⚠️ Missed a day — next log will restart
              </div>
            )}
            <div className="challenge-days-dots">
              {renderDots(7, d7)}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => markChallengeDay(7)}>Mark Today Done ✓</button>
              {d7 > 0 && (
                <button
                  onClick={() => resetChallenge(7)}
                  title="Reset challenge"
                  style={{
                    background: 'rgba(255,80,80,.08)',
                    border: '1px solid rgba(255,80,80,.25)',
                    color: '#ff5050',
                    borderRadius: '4px',
                    padding: '0 16px',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '12px',
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    transition: 'all .2s',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,80,80,.18)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,80,80,.08)'; }}
                >↺ Reset</button>
              )}
            </div>
          </div>

          <div className="challenge-card">
            <div className="challenge-days" style={{ color: 'var(--orange)' }}>30</div>
            <div className="challenge-unit">Day Challenge</div>
            <div className="challenge-title">Total Body Reset</div>
            <p className="challenge-desc">Full-body conditioning for 30 straight days. Cardio, strength, and mobility combined.</p>
            <div className="challenge-prog">
              <div className="challenge-prog-label">
                <span>Progress</span>
                <span style={{ color: 'var(--orange)' }}>{d30} / 30 Days</span>
              </div>
              <div className="challenge-prog-track">
                <div className="challenge-prog-fill" style={{ width: `${(d30/30)*100}%`, background: 'var(--orange)' }}></div>
              </div>
            </div>
            {data['30_lastDate'] && data['30_lastDate'] !== todayStr as any && daysBetween(String(data['30_lastDate']), todayStr) > 1 && (
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '1px', color: '#ff5050', marginBottom: '12px' }}>
                ⚠️ Missed a day — next log will restart
              </div>
            )}
            <div className="challenge-days-dots">
              {renderDots(30, d30)}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => markChallengeDay(30)}>Mark Today Done ✓</button>
              {d30 > 0 && (
                <button
                  onClick={() => resetChallenge(30)}
                  title="Reset challenge"
                  style={{
                    background: 'rgba(255,80,80,.08)',
                    border: '1px solid rgba(255,80,80,.25)',
                    color: '#ff5050',
                    borderRadius: '4px',
                    padding: '0 16px',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '12px',
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    transition: 'all .2s',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,80,80,.18)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,80,80,.08)'; }}
                >↺ Reset</button>
              )}
            </div>
          </div>

          <div className="challenge-card">
            <div className="challenge-days" style={{ color: '#8090ff' }}>100</div>
            <div className="challenge-unit">Rep Challenge</div>
            <div className="challenge-title">100 Push-Up<br />Protocol</div>
            <p className="challenge-desc">Work up to 100 consecutive push-ups in 6 weeks using a progressive daily plan.</p>
            <div className="challenge-prog">
              <div className="challenge-prog-label">
                <span>Current Max</span>
                <span style={{ color: '#8090ff' }}>{pushup} / 100 reps</span>
              </div>
              <div className="challenge-prog-track">
                <div className="challenge-prog-fill" style={{ width: `${pushup}%`, background: '#8090ff' }}></div>
              </div>
            </div>
            <button className="btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: '24px' }} onClick={openModal}>
              {pushup === 0 ? 'Join Challenge' : 'Log New Max'}
            </button>
          </div>
        </div>
      </div>

      {/* Push-up max modal */}
      {modalOpen && (
        <div
          onClick={closeModal}
          style={{
            position: 'fixed', inset: 0, zIndex: 9990,
            background: 'rgba(0,0,0,.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '24px',
            animation: 'modalBgIn .2s ease both',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '40px 36px 32px',
              width: '100%', maxWidth: '420px',
              position: 'relative',
              animation: 'modalIn .25s var(--ease-out) both',
            }}
          >
            {/* Close */}
            <button
              onClick={closeModal}
              style={{ position: 'absolute', top: '16px', right: '18px', background: 'none', color: 'var(--muted)', fontSize: '20px', lineHeight: 1 }}
            >✕</button>

            {/* Icon + heading */}
            <div style={{ fontSize: '48px', marginBottom: '16px', textAlign: 'center' }}>💪</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '36px', textTransform: 'uppercase', textAlign: 'center', lineHeight: 1, marginBottom: '8px' }}>
              Push-Up <span style={{ color: '#8090ff' }}>Max</span>
            </div>
            <p style={{ fontFamily: 'var(--font-ui)', fontSize: '13px', letterSpacing: '1px', color: 'var(--muted)', textAlign: 'center', marginBottom: '32px' }}>
              Enter your current max consecutive reps
            </p>

            {/* Current best pill */}
            {pushup > 0 && (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'rgba(128,144,255,.08)', border: '1px solid rgba(128,144,255,.25)',
                borderRadius: '6px', padding: '10px 16px', marginBottom: '20px',
              }}>
                <span style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>Current best</span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: '#8090ff', lineHeight: 1 }}>{pushup} <span style={{ fontSize: '14px', color: 'var(--muted)' }}>reps</span></span>
              </div>
            )}

            {/* Input */}
            <div style={{ position: 'relative', marginBottom: '24px' }}>
              <input
                ref={inputRef}
                type="number"
                min="0" max="100"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') submitMax(); if (e.key === 'Escape') closeModal(); }}
                placeholder="e.g. 35"
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,.04)',
                  border: '1px solid rgba(128,144,255,.4)',
                  borderRadius: '6px',
                  padding: '16px 56px 16px 18px',
                  fontFamily: 'var(--font-display)',
                  fontSize: '32px',
                  color: 'var(--white)',
                  textAlign: 'center',
                  outline: 'none',
                  transition: 'border-color .2s',
                }}
                onFocus={e => (e.target.style.borderColor = '#8090ff')}
                onBlur={e => (e.target.style.borderColor = 'rgba(128,144,255,.4)')}
              />
              <span style={{
                position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)',
                fontFamily: 'var(--font-ui)', fontSize: '12px', letterSpacing: '2px',
                textTransform: 'uppercase', color: 'var(--muted)',
              }}>reps</span>
            </div>

            {/* Progress preview bar */}
            {(() => {
              const preview = Math.min(Math.max(parseInt(inputVal) || 0, 0), 100);
              return preview > 0 ? (
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>
                    <span>Progress to 100</span>
                    <span style={{ color: '#8090ff' }}>{preview}%</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,.06)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${preview}%`, background: '#8090ff', borderRadius: '3px', transition: 'width .3s var(--ease-out)' }} />
                  </div>
                </div>
              ) : null;
            })()}

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={closeModal} className="btn-ghost" style={{ flex: 1, justifyContent: 'center', padding: '13px' }}>Cancel</button>
              <button
                onClick={submitMax}
                disabled={!inputVal.trim()}
                style={{
                  flex: 2,
                  background: inputVal.trim() ? '#8090ff' : 'rgba(128,144,255,.2)',
                  color: inputVal.trim() ? 'var(--black)' : 'var(--muted)',
                  fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '13px',
                  letterSpacing: '2px', textTransform: 'uppercase',
                  padding: '13px', borderRadius: '4px',
                  transition: 'all .2s', cursor: inputVal.trim() ? 'pointer' : 'not-allowed',
                }}
              >
                Save Max
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
