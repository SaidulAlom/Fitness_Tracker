"use client";

import { useEffect, useState } from 'react';
import { fetchWorkouts, computePRs, type PR } from '@/lib/db';

const MUSCLE_COLOR: Record<string, string> = {
  bench: 'var(--neon)', incline: 'var(--neon)', fly: 'var(--neon)', chest: 'var(--neon)', push: 'var(--neon)',
  row: 'var(--orange)', pull: 'var(--orange)', lat: 'var(--orange)', deadlift: 'var(--orange)',
  squat: '#8090ff', leg: '#8090ff', lunge: '#8090ff', calf: '#8090ff', hip: '#8090ff',
  curl: '#4ade80', tri: '#4ade80', dip: '#4ade80', skull: '#4ade80',
  press: '#ffc832', shoulder: '#ffc832', delt: '#ffc832', raise: '#ffc832',
  plank: '#f472b6', crunch: '#f472b6', core: '#f472b6', twist: '#f472b6',
};

function accentFor(exercise: string): string {
  const lower = exercise.toLowerCase();
  for (const [key, color] of Object.entries(MUSCLE_COLOR)) {
    if (lower.includes(key)) return color;
  }
  return 'var(--muted)';
}

export default function PRTracker() {
  const [prs, setPRs] = useState<PR[]>([]);
  const [newPRIds, setNewPRIds] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState('');

  const load = async (highlightNew = false) => {
    const workouts = await fetchWorkouts();
    const computed = computePRs(workouts);

    if (highlightNew) {
      // find which exercises just got a new max vs previous state
      const prevMap = new Map(prs.map(p => [p.exercise.toLowerCase(), p.weight]));
      const fresh = new Set<string>();
      for (const pr of computed) {
        const prev = prevMap.get(pr.exercise.toLowerCase());
        if (prev === undefined || pr.weight > prev) fresh.add(pr.exercise.toLowerCase());
      }
      setNewPRIds(fresh);
      setTimeout(() => setNewPRIds(new Set()), 8000); // clear highlight after 8s
    }

    setPRs(computed);
  };

  useEffect(() => {
    load();
    const onUpdate = () => load(false);
    const onPR = () => load(true);
    window.addEventListener('workoutUpdated', onUpdate);
    window.addEventListener('prUpdated', onPR);
    return () => {
      window.removeEventListener('workoutUpdated', onUpdate);
      window.removeEventListener('prUpdated', onPR);
    };
  }, []);

  const filtered = filter.trim()
    ? prs.filter(p => p.exercise.toLowerCase().includes(filter.toLowerCase()))
    : prs;

  return (
    <section style={{ padding: '80px 0', background: 'var(--black)' }}>
      <div className="container">

        <div className="reveal">
          <div className="section-label">Personal Records</div>
          <h2 className="section-title">Your Best<br /><span className="neon">Ever</span></h2>
          <p className="section-sub">Auto-detected from your workout log. Every time you beat a max, it updates instantly and you get a trophy toast.</p>
        </div>

        {/* Summary stat */}
        {prs.length > 0 && (
          <div className="stats-grid reveal reveal-delay-1" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: '40px' }}>
            <div className="stat-box">
              <div className="stat-icon">🏆</div>
              <div className="stat-val">{prs.length}</div>
              <div className="stat-label">Exercises Tracked</div>
              <div className="stat-change">↑ Personal bests</div>
            </div>
            <div className="stat-box">
              <div className="stat-icon">⚡</div>
              <div className="stat-val">{Math.max(...prs.map(p => p.weight))}kg</div>
              <div className="stat-label">Heaviest Lift</div>
              <div className="stat-change">{prs.find(p => p.weight === Math.max(...prs.map(x => x.weight)))?.exercise}</div>
            </div>
            <div className="stat-box">
              <div className="stat-icon">📅</div>
              <div className="stat-val" style={{ fontSize: '28px' }}>
                {prs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]?.date ?? '—'}
              </div>
              <div className="stat-label">Last PR Set</div>
              <div className="stat-change">Most recent</div>
            </div>
          </div>
        )}

        {/* Filter */}
        {prs.length > 0 && (
          <div className="reveal reveal-delay-2" style={{ marginBottom: '28px', maxWidth: '320px' }}>
            <input
              className="form-input"
              placeholder="Filter exercises…"
              value={filter}
              onChange={e => setFilter(e.target.value)}
              style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '4px', padding: '10px 14px' }}
            />
          </div>
        )}

        {/* PR grid */}
        {prs.length === 0 ? (
          <div className="chart-card reveal reveal-delay-2" style={{ textAlign: 'center', padding: '60px 24px' }}>
            <div style={{ fontSize: '56px', marginBottom: '16px', opacity: .4 }}>🏆</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '8px' }}>No PRs yet</div>
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>Log workouts with a weight to start tracking your personal bests.</p>
          </div>
        ) : (
          <div className="grid-4 reveal reveal-delay-2">
            {filtered.map(pr => {
              const accent = accentFor(pr.exercise);
              const isNew = newPRIds.has(pr.exercise.toLowerCase());
              return (
                <div key={pr.exercise} className="stat-box" style={{
                  border: `1px solid ${isNew ? accent : 'var(--border)'}`,
                  boxShadow: isNew ? `0 0 24px ${accent}33` : 'none',
                  transition: 'all .4s var(--ease-out)',
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                  {isNew && (
                    <div style={{
                      position: 'absolute', top: '10px', right: '10px',
                      background: accent, color: 'var(--black)',
                      fontFamily: 'var(--font-ui)', fontSize: '9px', fontWeight: 700,
                      letterSpacing: '1px', textTransform: 'uppercase',
                      padding: '3px 8px', borderRadius: '2px',
                    }}>New PR!</div>
                  )}
                  <div style={{ fontSize: '24px', marginBottom: '12px' }}>🏋️</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '40px', color: accent, lineHeight: 1, marginBottom: '4px' }}>
                    {pr.weight}<span style={{ fontSize: '18px', color: 'var(--muted)', marginLeft: '2px' }}>kg</span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                    {pr.exercise}
                  </div>
                  {pr.reps && (
                    <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>
                      {pr.reps} reps
                    </div>
                  )}
                  <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--muted)', opacity: .6 }}>
                    {pr.date}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}
