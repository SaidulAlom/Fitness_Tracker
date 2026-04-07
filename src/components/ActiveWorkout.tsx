"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { addWorkoutsBulk } from '@/lib/db';

/* ── Types ─────────────────────────────────────────────────── */
interface SessionExercise {
  exercise: string;
  sets: number;
  reps: string;
  weight: string;
  estTime: number; // seconds per set
  completedSets: boolean[];
}

interface ActiveSession {
  planName: string;
  exercises: SessionExercise[];
  startedAt: number;
}

/* ── Helpers ───────────────────────────────────────────────── */
const EST_TIME: Record<string, number> = {
  Plank: 60, Crunch: 40, 'Russian Twist': 40, Lunge: 50,
  Squat: 90, Deadlift: 120, 'Bench Press': 90, 'Incline Press': 80,
  'Cable Fly': 60, 'Overhead Press': 80, 'Lateral Raise': 50,
  'Barbell Row': 90, 'Pull-Up': 70, 'Bicep Curl': 60, 'Tricep Dip': 60,
  'Skull Crusher': 60, 'Face Pull': 50, 'Hip Thrust': 70, 'Calf Raise': 50,
  'Leg Press': 80,
};
const REST_BETWEEN_SETS = 60; // seconds

function fmt(s: number) {
  const m = Math.floor(s / 60), sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

function totalEstimated(exercises: SessionExercise[]) {
  return exercises.reduce((acc, e) => acc + e.sets * (e.estTime + REST_BETWEEN_SETS), 0);
}

/* ── Rest Timer ────────────────────────────────────────────── */
function RestTimer({ onDone }: { onDone: () => void }) {
  const [secs, setSecs] = useState(REST_BETWEEN_SETS);
  useEffect(() => {
    if (secs <= 0) { onDone(); return; }
    const t = setTimeout(() => setSecs(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secs, onDone]);
  const pct = ((REST_BETWEEN_SETS - secs) / REST_BETWEEN_SETS) * 100;
  return (
    <div style={{ textAlign: 'center', padding: '20px 0' }}>
      <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>Rest</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '56px', color: secs <= 10 ? 'var(--orange)' : 'var(--neon)', lineHeight: 1 }}>{fmt(secs)}</div>
      <div style={{ height: '4px', background: 'rgba(255,255,255,.08)', borderRadius: '2px', margin: '16px 0 12px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: secs <= 10 ? 'var(--orange)' : 'var(--neon)', borderRadius: '2px', transition: 'width 1s linear' }} />
      </div>
      <button onClick={onDone} className="btn-ghost" style={{ fontSize: '12px', padding: '8px 20px' }}>Skip Rest</button>
    </div>
  );
}

/* ── Elapsed Timer ─────────────────────────────────────────── */
function ElapsedTimer({ startedAt }: { startedAt: number }) {
  const [elapsed, setElapsed] = useState(Math.floor((Date.now() - startedAt) / 1000));
  useEffect(() => {
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(t);
  }, [startedAt]);
  return <span>{fmt(elapsed)}</span>;
}

/* ── Main Session Component ────────────────────────────────── */
export default function ActiveWorkout() {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [activeExIdx, setActiveExIdx] = useState(0);
  const [activeSetIdx, setActiveSetIdx] = useState(0);
  const [resting, setResting] = useState(false);
  const [done, setDone] = useState(false);
  const justFinished = useRef(false);

  // Load session from localStorage
  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem('forgefit_active_session');
        if (!raw) { setSession(null); return; }
        const s: ActiveSession = JSON.parse(raw);
        setSession(s);
        setDone(false);
        setActiveExIdx(0);
        setActiveSetIdx(0);
        setResting(false);
      } catch { setSession(null); }
    };
    load();
    window.addEventListener('sessionStarted', load);
    return () => window.removeEventListener('sessionStarted', load);
  }, []);

  const updateSession = (s: ActiveSession) => {
    setSession({ ...s });
    localStorage.setItem('forgefit_active_session', JSON.stringify(s));
  };

  const completeSet = useCallback(() => {
    if (!session) return;
    const updated = { ...session, exercises: session.exercises.map((e, ei) => ei !== activeExIdx ? e : { ...e, completedSets: e.completedSets.map((v, si) => si === activeSetIdx ? true : v) }) };
    updateSession(updated);

    const ex = updated.exercises[activeExIdx];
    const nextSet = activeSetIdx + 1;

    if (nextSet < ex.sets) {
      // more sets in this exercise → rest then next set
      setResting(true);
      setActiveSetIdx(nextSet);
    } else {
      // exercise done → move to next
      const nextEx = activeExIdx + 1;
      if (nextEx < updated.exercises.length) {
        setResting(true);
        setActiveExIdx(nextEx);
        setActiveSetIdx(0);
      } else {
        // all done
        finishWorkout(updated);
      }
    }
  }, [session, activeExIdx, activeSetIdx]);

  const finishWorkout = async (s: ActiveSession) => {
    const today = new Date().toLocaleDateString();
    const entries = s.exercises.map(e => ({
      exercise: e.exercise,
      sets: String(e.completedSets.filter(Boolean).length),
      reps: e.reps, weight: e.weight, date: today,
    }));
    await addWorkoutsBulk(entries);
    localStorage.removeItem('forgefit_active_session');
    window.dispatchEvent(new CustomEvent('workoutUpdated'));
    setDone(true);
    justFinished.current = true;
  };

  const abandonWorkout = () => {
    localStorage.removeItem('forgefit_active_session');
    setSession(null);
    setDone(false);
  };

  if (!session && !done) return null;
  if (!session) return null;

  /* ── Completion Screen ── */
  if (done) {
    return (
      <div style={{ background: 'var(--dark)', borderTop: '1px solid var(--border)', padding: '60px 0' }}>
        <div className="container" style={{ maxWidth: '600px', textAlign: 'center' }}>
          <div style={{ fontSize: '72px', marginBottom: '24px' }}>🏆</div>
          <div className="section-label" style={{ justifyContent: 'center', display: 'flex' }}>Workout Complete</div>
          <h2 className="section-title">Session<br /><span className="neon">Crushed!</span></h2>
          <p style={{ color: 'var(--muted)', fontSize: '15px', marginBottom: '32px' }}>Your workout has been saved to your log. Check your progress above.</p>
          <a href="/progress" className="btn-primary" style={{ display: 'inline-flex' }}>View Progress →</a>
        </div>
      </div>
    );
  }

  const ex = session.exercises[activeExIdx];
  const totalSets = session.exercises.reduce((a, e) => a + e.sets, 0);
  const completedSets = session.exercises.reduce((a, e) => a + e.completedSets.filter(Boolean).length, 0);
  const overallPct = Math.round((completedSets / totalSets) * 100);
  const estTotal = totalEstimated(session.exercises);

  return (
    <div style={{ background: 'var(--dark)', borderTop: '1px solid var(--border)', padding: '60px 0' }}>
      <div className="container">

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
          <div>
            <div className="section-label">Active Session</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,48px)', textTransform: 'uppercase', lineHeight: 1 }}>
              {session.planName} <span className="neon">Day 1</span>
            </h2>
          </div>
          <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: 'var(--neon)' }}>
                <ElapsedTimer startedAt={session.startedAt} />
              </div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>Elapsed</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: 'var(--muted)' }}>{fmt(estTotal)}</div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>Est. Total</div>
            </div>
            <button onClick={abandonWorkout} className="btn-ghost" style={{ fontSize: '12px', padding: '8px 16px', borderColor: 'rgba(255,80,80,.3)', color: '#ff5050' }}>
              End Session
            </button>
          </div>
        </div>

        {/* Overall progress bar */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-ui)', fontSize: '12px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>
            <span>Overall Progress</span>
            <span className="neon">{completedSets} / {totalSets} sets</span>
          </div>
          <div style={{ height: '6px', background: 'rgba(255,255,255,.06)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${overallPct}%`, background: 'var(--neon)', borderRadius: '3px', transition: 'width .5s var(--ease-out)' }} />
          </div>
        </div>

        <div className="grid-2" style={{ gap: '24px', alignItems: 'start' }}>

          {/* Exercise list sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {session.exercises.map((e, ei) => {
              const exDone = e.completedSets.every(Boolean);
              const exActive = ei === activeExIdx;
              return (
                <div key={ei} style={{
                  background: exActive ? 'rgba(198,241,53,.06)' : 'var(--card)',
                  border: `1px solid ${exActive ? 'rgba(198,241,53,.3)' : exDone ? 'rgba(255,255,255,.08)' : 'var(--border)'}`,
                  borderRadius: '8px', padding: '16px 20px',
                  opacity: exDone && !exActive ? 0.5 : 1,
                  transition: 'all .3s',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {exDone
                        ? <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'var(--neon)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: 'var(--black)', fontWeight: 700 }}>✓</span>
                        : <span style={{ width: '22px', height: '22px', borderRadius: '50%', border: `2px solid ${exActive ? 'var(--neon)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '13px', color: exActive ? 'var(--neon)' : 'var(--muted)' }}>{ei + 1}</span>
                      }
                      <span style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{e.exercise}</span>
                    </div>
                    <span style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'var(--muted)' }}>
                      {e.sets} × {e.reps}{e.weight ? ` @ ${e.weight}kg` : ''}
                    </span>
                  </div>
                  {/* Set dots */}
                  <div style={{ display: 'flex', gap: '6px', paddingLeft: '32px' }}>
                    {e.completedSets.map((done, si) => (
                      <div key={si} style={{
                        width: '28px', height: '28px', borderRadius: '4px',
                        background: done ? 'var(--neon)' : exActive && si === activeSetIdx ? 'rgba(198,241,53,.15)' : 'rgba(255,255,255,.04)',
                        border: `1px solid ${done ? 'var(--neon)' : exActive && si === activeSetIdx ? 'rgba(198,241,53,.4)' : 'var(--border)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--font-ui)', fontSize: '11px',
                        color: done ? 'var(--black)' : exActive && si === activeSetIdx ? 'var(--neon)' : 'var(--muted)',
                        fontWeight: done ? 700 : 400,
                        transition: 'all .2s',
                      }}>
                        {done ? '✓' : si + 1}
                      </div>
                    ))}
                    <span style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--muted)', alignSelf: 'center', marginLeft: '4px' }}>
                      ~{fmt(e.estTime * e.sets + REST_BETWEEN_SETS * (e.sets - 1))}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active exercise panel */}
          <div style={{ background: 'var(--card)', border: '1px solid rgba(198,241,53,.2)', borderRadius: '12px', padding: '36px', position: 'sticky', top: '100px' }}>
            {resting ? (
              <RestTimer onDone={() => setResting(false)} />
            ) : (
              <>
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--neon)', marginBottom: '8px' }}>
                  Exercise {activeExIdx + 1} of {session.exercises.length}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px,4vw,52px)', textTransform: 'uppercase', lineHeight: 1, marginBottom: '24px' }}>
                  {ex.exercise}
                </h3>

                {/* Stats row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px', marginBottom: '28px' }}>
                  {[
                    { label: 'Set', val: `${activeSetIdx + 1} / ${ex.sets}` },
                    { label: 'Reps', val: ex.reps },
                    { label: 'Weight', val: ex.weight ? `${ex.weight} kg` : 'BW' },
                  ].map(({ label, val }) => (
                    <div key={label} style={{ background: 'rgba(255,255,255,.04)', border: '1px solid var(--border)', borderRadius: '6px', padding: '14px', textAlign: 'center' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: 'var(--neon)', lineHeight: 1 }}>{val}</div>
                      <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginTop: '4px' }}>{label}</div>
                    </div>
                  ))}
                </div>

                {/* Est time for this set */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '28px', color: 'var(--muted)', fontSize: '13px', fontFamily: 'var(--font-ui)', letterSpacing: '1px' }}>
                  <span>⏱</span>
                  <span>~{fmt(ex.estTime)} per set · {fmt(REST_BETWEEN_SETS)} rest</span>
                </div>

                <button
                  className="log-btn"
                  style={{ width: '100%', justifyContent: 'center', display: 'flex', fontSize: '16px', padding: '18px' }}
                  onClick={completeSet}
                >
                  ✓ Complete Set {activeSetIdx + 1}
                </button>

                {activeSetIdx > 0 && (
                  <p style={{ textAlign: 'center', marginTop: '12px', fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'var(--muted)', letterSpacing: '1px' }}>
                    {ex.completedSets.filter(Boolean).length} set{ex.completedSets.filter(Boolean).length !== 1 ? 's' : ''} done
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
