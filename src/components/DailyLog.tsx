"use client";

import { useState, useEffect, useRef } from 'react';
import { fetchWorkouts, addWorkout, deleteWorkout, clearWorkouts, computePRs, type Workout } from '@/lib/db';
import RestTimer from './RestTimer';

const EXERCISES = [
  { name: 'Bench Press',      muscle: 'Chest',     icon: '🏋️' },
  { name: 'Incline Press',    muscle: 'Chest',     icon: '📐' },
  { name: 'Pull-Up',          muscle: 'Back',      icon: '💪' },
  { name: 'Deadlift',         muscle: 'Back',      icon: '⚡' },
  { name: 'Barbell Row',      muscle: 'Back',      icon: '🔄' },
  { name: 'Squat',            muscle: 'Legs',      icon: '🦵' },
  { name: 'Leg Press',        muscle: 'Legs',      icon: '🦿' },
  { name: 'Lunge',            muscle: 'Legs',      icon: '🚶' },
  { name: 'Overhead Press',   muscle: 'Shoulders', icon: '🔝' },
  { name: 'Lateral Raise',    muscle: 'Shoulders', icon: '🦅' },
  { name: 'Bicep Curl',       muscle: 'Arms',      icon: '💯' },
  { name: 'Tricep Dip',       muscle: 'Arms',      icon: '🤸' },
  { name: 'Skull Crusher',    muscle: 'Arms',      icon: '💀' },
  { name: 'Plank',            muscle: 'Core',      icon: '🧘' },
  { name: 'Russian Twist',    muscle: 'Core',      icon: '🌀' },
  { name: 'Crunch',           muscle: 'Core',      icon: '🔥' },
  { name: 'Cable Fly',        muscle: 'Chest',     icon: '🪢' },
  { name: 'Face Pull',        muscle: 'Shoulders', icon: '🎯' },
  { name: 'Hip Thrust',       muscle: 'Legs',      icon: '🍑' },
  { name: 'Calf Raise',       muscle: 'Legs',      icon: '👟' },
];

const MUSCLE_COLOR: Record<string, string> = {
  Chest: 'var(--neon)', Back: 'var(--orange)', Legs: '#8090ff',
  Shoulders: '#ffc832', Arms: '#4ade80', Core: '#f472b6',
};

function ExerciseDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const filtered = query.trim()
    ? EXERCISES.filter(e => e.name.toLowerCase().includes(query.toLowerCase()) || e.muscle.toLowerCase().includes(query.toLowerCase()))
    : EXERCISES;

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    (listRef.current?.querySelector(`[data-idx="${cursor}"]`) as HTMLElement)?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  const select = (name: string) => { onChange(name); setQuery(''); setOpen(false); };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) { if (e.key === 'ArrowDown' || e.key === 'Enter') setOpen(true); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor(c => Math.min(c + 1, filtered.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor(c => Math.max(c - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (filtered[cursor]) select(filtered[cursor].name); }
    else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <input type="text" className="form-input" placeholder="Search exercise…"
          value={open ? query : value}
          onChange={e => { setQuery(e.target.value); setCursor(0); setOpen(true); }}
          onFocus={() => setOpen(true)} onKeyDown={handleKeyDown} autoComplete="off"
          style={{ paddingRight: '36px' }} />
        <span style={{ position: 'absolute', right: '12px', top: '50%', transform: `translateY(-50%) rotate(${open ? 180 : 0}deg)`, transition: 'transform .2s', color: 'var(--muted)', fontSize: '12px', pointerEvents: 'none' }}>▼</span>
      </div>
      {open && (
        <div ref={listRef} style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, zIndex: 500, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', maxHeight: '260px', overflowY: 'auto', boxShadow: '0 16px 48px rgba(0,0,0,.6)', animation: 'modalIn .15s var(--ease-out)' }}>
          {filtered.length === 0
            ? <div style={{ padding: '20px', textAlign: 'center', color: 'var(--muted)', fontSize: '13px' }}>No exercises found</div>
            : filtered.map((ex, i) => (
              <div key={ex.name} data-idx={i} onMouseDown={() => select(ex.name)} onMouseEnter={() => setCursor(i)}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', cursor: 'pointer', background: cursor === i ? 'rgba(198,241,53,.07)' : 'transparent', borderBottom: i < filtered.length - 1 ? '1px solid rgba(255,255,255,.04)' : 'none' }}>
                <span style={{ fontSize: '18px', width: '24px', textAlign: 'center' }}>{ex.icon}</span>
                <span style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '14px', textTransform: 'uppercase', flex: 1 }}>{ex.name}</span>
                <span style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: MUSCLE_COLOR[ex.muscle], background: `${MUSCLE_COLOR[ex.muscle]}18`, padding: '3px 8px', borderRadius: '2px' }}>{ex.muscle}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function ConfirmModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div onClick={onCancel} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.75)', backdropFilter: 'blur(6px)' }} />
      <div style={{ position: 'relative', zIndex: 1, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '40px 36px', maxWidth: '420px', width: '100%', textAlign: 'center', boxShadow: '0 32px 80px rgba(0,0,0,.6)', animation: 'modalIn .25s var(--ease-out)' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255,80,80,.1)', border: '1px solid rgba(255,80,80,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', margin: '0 auto 24px' }}>🗑️</div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--white)', marginBottom: '12px' }}>Clear All Workouts?</h3>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', marginBottom: '32px' }}>
          This will permanently delete every logged exercise. This action <strong style={{ color: 'var(--white)' }}>cannot be undone</strong>.
        </p>
        <div style={{ height: '1px', background: 'var(--border)', marginBottom: '28px' }} />
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={onCancel} className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
          <button onClick={onConfirm}
            style={{ flex: 1, padding: '13px', borderRadius: '2px', fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase', background: 'rgba(255,80,80,.15)', color: '#ff5050', border: '1px solid rgba(255,80,80,.35)', cursor: 'pointer', transition: 'all .2s' }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#ff5050'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,80,80,.15)'; (e.currentTarget as HTMLButtonElement).style.color = '#ff5050'; }}>
            Yes, Clear All
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Grouped log ────────────────────────────────────────────── */
function formatDateHeader(dateStr: string): string {
  // dateStr may be locale string like "1/15/2025" or ISO "2025-01-15"
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const sameDay = (a: Date, b: Date) =>
    a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  if (sameDay(d, today)) return 'Today';
  if (sameDay(d, yesterday)) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
}

function groupByDate(workouts: Workout[]): { date: string; items: Workout[] }[] {
  const map = new Map<string, Workout[]>();
  for (const w of workouts) {
    const key = w.date;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(w);
  }
  // Sort groups newest-first by parsing the date
  return Array.from(map.entries())
    .sort(([a], [b]) => {
      const da = new Date(a).getTime();
      const db = new Date(b).getTime();
      // fallback to string compare if dates are locale strings
      return isNaN(da) || isNaN(db) ? b.localeCompare(a) : db - da;
    })
    .map(([date, items]) => ({ date, items }));
}

function GroupedLog({ workouts, onDelete }: { workouts: Workout[]; onDelete: (id: string) => void }) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  if (!workouts.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🏋️</div>
        <div className="empty-title">No Workouts Yet</div>
        <div className="empty-sub">Log your first exercise above and start your journey!</div>
      </div>
    );
  }

  const groups = groupByDate(workouts);
  const toggle = (date: string) =>
    setCollapsed(prev => {
      const next = new Set(prev);
      next.has(date) ? next.delete(date) : next.add(date);
      return next;
    });

  return (
    <div style={{ marginTop: '8px' }}>
      {groups.map(({ date, items }) => {
        const isCollapsed = collapsed.has(date);
        const totalSets = items.reduce((acc, w) => acc + (parseInt(w.sets) || 1), 0);
        return (
          <div key={date} style={{ marginBottom: '8px' }}>
            {/* Date header */}
            <button
              onClick={() => toggle(date)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'rgba(255,255,255,.03)', border: '1px solid var(--border)',
                borderRadius: isCollapsed ? '6px' : '6px 6px 0 0',
                padding: '10px 16px', cursor: 'pointer', transition: 'background .2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(198,241,53,.05)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,.03)')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--white)' }}>
                  {formatDateHeader(date)}
                </span>
                <span style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '1px', color: 'var(--muted)' }}>
                  {items.length} exercise{items.length !== 1 ? 's' : ''} · {totalSets} sets
                </span>
              </div>
              <span style={{ color: 'var(--neon)', fontSize: '12px', transition: 'transform .2s', display: 'inline-block', transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)' }}>▾</span>
            </button>

            {/* Exercises for this date */}
            {!isCollapsed && (
              <div style={{ border: '1px solid var(--border)', borderTop: 'none', borderRadius: '0 0 6px 6px', overflow: 'hidden' }}>
                {items.map((w, i) => (
                  <div
                    key={w.id}
                    className="log-item"
                    style={{
                      padding: '12px 16px',
                      borderBottom: i < items.length - 1 ? '1px solid var(--border)' : 'none',
                      margin: 0,
                    }}
                  >
                    <div className="log-num" style={{ width: '32px', height: '32px', fontSize: '14px' }}>{i + 1}</div>
                    <div style={{ flex: 1 }}>
                      <div className="log-name" style={{ fontSize: '15px' }}>{w.exercise}</div>
                      <div className="log-details">
                        {w.sets ? `${w.sets} sets` : ''}
                        {w.reps ? ` × ${w.reps}` : ''}
                        {w.weight ? ` @ ${w.weight}kg` : ''}
                      </div>
                    </div>
                    <button className="log-del" onClick={() => onDelete(w.id)} title="Delete">✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function DailyLog() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [exercise, setExercise] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timerExercise, setTimerExercise] = useState<string | null>(null);

  const load = async () => {
    const w = await fetchWorkouts();
    setWorkouts(w);
    window.dispatchEvent(new CustomEvent('workoutUpdated'));
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!exercise.trim()) { window.dispatchEvent(new CustomEvent('showToast', { detail: '⚠️ Please enter an exercise name' })); return; }
    setLoading(true);

    // snapshot PRs before adding
    const prsBefore = computePRs(workouts);
    const prevPR = prsBefore.find(p => p.exercise.toLowerCase() === exercise.trim().toLowerCase());

    const entry = await addWorkout({ exercise: exercise.trim(), sets, reps, weight, date: new Date().toLocaleDateString() });
    if (entry) {
      const updated = [...workouts, entry];
      setWorkouts(updated);
      window.dispatchEvent(new CustomEvent('workoutUpdated'));

      // check if this is a new PR
      const kg = parseFloat(weight);
      if (!isNaN(kg) && kg > 0 && (!prevPR || kg > prevPR.weight)) {
        window.dispatchEvent(new CustomEvent('showToast', { detail: `🏆 New PR! ${exercise.trim()} — ${kg}kg` }));
        window.dispatchEvent(new CustomEvent('prUpdated'));
      } else {
        window.dispatchEvent(new CustomEvent('showToast', { detail: '✅ Exercise logged!' }));
      }
      setTimerExercise(exercise.trim());
    }
    setExercise(''); setSets(''); setReps(''); setWeight('');
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    await deleteWorkout(id);
    setWorkouts(w => w.filter(x => x.id !== id));
    window.dispatchEvent(new CustomEvent('workoutUpdated'));
    window.dispatchEvent(new CustomEvent('showToast', { detail: '🗑️ Entry removed' }));
  };

  const exportData = (format: 'csv' | 'json') => {
    if (!workouts.length) return;
    let content: string;
    let mime: string;
    let ext: string;
    if (format === 'csv') {
      const rows = workouts.map(w =>
        [w.date, w.exercise, w.sets, w.reps, w.weight].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
      );
      content = ['Date,Exercise,Sets,Reps,Weight(kg)', ...rows].join('\n');
      mime = 'text/csv';
      ext = 'csv';
    } else {
      content = JSON.stringify(workouts, null, 2);
      mime = 'application/json';
      ext = 'json';
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = `workout-history.${ext}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleClear = async () => {
    await clearWorkouts();
    setWorkouts([]);
    setShowConfirm(false);
    window.dispatchEvent(new CustomEvent('workoutUpdated'));
    window.dispatchEvent(new CustomEvent('showToast', { detail: '🧹 Log cleared' }));
  };

  return (
    <>
      {showConfirm && <ConfirmModal onConfirm={handleClear} onCancel={() => setShowConfirm(false)} />}
      {timerExercise !== null && <RestTimer exercise={timerExercise} onClose={() => setTimerExercise(null)} />}
      <section id="log" className="section">
        <div className="container">
          <div className="reveal">
            <div className="section-label">Daily Log</div>
            <h2 className="section-title">Log Your<br /><span className="neon">Session</span></h2>
            <p className="section-sub">Add every set, rep, and minute. Your data is synced to your account — accessible anywhere.</p>
          </div>
          <div className="log-form reveal reveal-delay-1">
            <div className="form-row">
              <div className="form-field">
                <label className="form-label">Exercise</label>
                <ExerciseDropdown value={exercise} onChange={setExercise} />
              </div>
              <div className="form-field">
                <label className="form-label">Sets</label>
                <input type="number" className="form-input" placeholder="4" min="1" max="99" value={sets} onChange={e => setSets(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()} />
              </div>
              <div className="form-field">
                <label className="form-label">Reps / Duration</label>
                <input type="text" className="form-input" placeholder="12 or 30min" value={reps} onChange={e => setReps(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()} />
              </div>
              <div className="form-field">
                <label className="form-label">Weight (kg)</label>
                <input type="number" className="form-input" placeholder="80" min="0" value={weight} onChange={e => setWeight(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <button className="log-btn" onClick={handleAdd} disabled={loading}>{loading ? 'Saving…' : '+ Log Exercise'}</button>
              {workouts.length > 0 && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="btn-ghost" onClick={() => exportData('csv')} title="Export as CSV">⬇ CSV</button>
                  <button className="btn-ghost" onClick={() => exportData('json')} title="Export as JSON">⬇ JSON</button>
                  <button className="btn-ghost" onClick={() => setShowConfirm(true)} style={{ borderColor: 'rgba(255,80,80,.3)', color: '#ff5050' }}>🗑 Clear All</button>
                </div>
              )}
            </div>
            <GroupedLog workouts={workouts} onDelete={handleDelete} />
          </div>
        </div>
      </section>
    </>
  );
}
