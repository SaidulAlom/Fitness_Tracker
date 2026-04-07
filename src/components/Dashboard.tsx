"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchWorkouts, fetchMeals, computePRs, fetchCustomPlans, type Workout, type PR, type CustomPlan } from '@/lib/db';

const today = () => new Date().toISOString().slice(0, 10);

function computeStreak(workouts: Workout[]): number {
  const days = new Set<string>();
  for (const w of workouts) {
    const d = new Date(w.date);
    if (!isNaN(d.getTime())) days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
  }
  if (!days.size) return 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  let streak = 0;
  while (true) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
    if (!days.has(key)) {
      if (streak === 0) { cursor.setDate(cursor.getDate() - 1); continue; }
      break;
    }
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

const MACRO_GOALS = { calories: 2500 };

export default function Dashboard() {
  const [streak, setStreak] = useState(0);
  const [todayWorkouts, setTodayWorkouts] = useState<Workout[]>([]);
  const [prs, setPRs] = useState<PR[]>([]);
  const [caloriesIn, setCaloriesIn] = useState(0);
  const [caloriesBurned, setCaloriesBurned] = useState(0);
  const [plan, setPlan] = useState<CustomPlan | null>(null);
  const [totalWorkouts, setTotalWorkouts] = useState(0);

  useEffect(() => {
    const load = async () => {
      const [workouts, meals, plans] = await Promise.all([
        fetchWorkouts(),
        fetchMeals(today()),
        fetchCustomPlans(),
      ]);

      const todayStr = today();
      const todayW = workouts.filter(w => w.date === todayStr);

      setStreak(computeStreak(workouts));
      setTodayWorkouts(todayW);
      setPRs(computePRs(workouts).slice(0, 3));
      setCaloriesIn(meals.reduce((s, m) => s + m.calories, 0));
      setCaloriesBurned(workouts.length * 220);
      setPlan(plans[plans.length - 1] ?? null);
      setTotalWorkouts(workouts.length);
    };
    load();
    window.addEventListener('workoutUpdated', load);
    return () => window.removeEventListener('workoutUpdated', load);
  }, []);

  const net = caloriesIn - caloriesBurned;
  const calPct = Math.min(Math.round((caloriesIn / MACRO_GOALS.calories) * 100), 100);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <section style={{ padding: '40px 0 80px', background: 'var(--dark)', minHeight: '100vh' }}>
      <div className="container">

        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <div className="section-label">{greeting()}</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(36px,5vw,64px)', textTransform: 'uppercase', lineHeight: 1, marginBottom: '8px' }}>
            Today's <span className="neon">Overview</span>
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '14px' }}>
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        {/* Top stat row */}
        <div className="stats-grid" style={{ marginBottom: '32px' }}>
          <div className="stat-box">
            <div className="stat-icon">🔥</div>
            <div className="stat-val">{streak}</div>
            <div className="stat-label">Day Streak</div>
            <div className="stat-change">{streak > 0 ? '🔥 Keep it up!' : 'Start today!'}</div>
          </div>
          <div className="stat-box">
            <div className="stat-icon">🏋️</div>
            <div className="stat-val">{todayWorkouts.length}</div>
            <div className="stat-label">Sets Today</div>
            <div className="stat-change">↑ {totalWorkouts} all time</div>
          </div>
          <div className="stat-box">
            <div className="stat-icon">🥗</div>
            <div className="stat-val">{caloriesIn}</div>
            <div className="stat-label">Kcal Consumed</div>
            <div className="stat-change" style={{ color: calPct >= 100 ? '#ff5050' : '#4ade80' }}>
              {calPct}% of {MACRO_GOALS.calories} goal
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-icon">{net > 0 ? '📈' : '📉'}</div>
            <div className="stat-val" style={{ color: net > 0 ? '#ff5050' : '#4ade80', fontSize: 'clamp(28px,3vw,44px)' }}>
              {net > 0 ? '+' : ''}{net}
            </div>
            <div className="stat-label">Calorie Balance</div>
            <div className="stat-change" style={{ color: net > 0 ? '#ff5050' : '#4ade80' }}>
              {net > 0 ? 'Surplus' : net < 0 ? 'Deficit' : 'Balanced'}
            </div>
          </div>
        </div>

        {/* Bottom two-col */}
        <div className="grid-2" style={{ alignItems: 'start' }}>

          {/* Today's Plan */}
          <div className="chart-card">
            <div className="chart-header">
              <div className="chart-title">Today's Plan</div>
              <Link href="/plans" style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--neon)' }}>
                All Plans →
              </Link>
            </div>
            {plan ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
                  <span style={{ fontSize: '32px' }}>{plan.icon}</span>
                  <div>
                    <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '18px', textTransform: 'uppercase', letterSpacing: '1px' }}>{plan.name}</div>
                    <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '2px' }}>{plan.description}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {plan.exercises.slice(0, 5).map((ex, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'rgba(255,255,255,.03)', borderRadius: '4px', border: '1px solid var(--border)' }}>
                      <span style={{ fontFamily: 'var(--font-ui)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>{ex.exercise}</span>
                      <span style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'var(--muted)' }}>{ex.sets}×{ex.reps}{ex.weight ? ` @ ${ex.weight}` : ''}</span>
                    </div>
                  ))}
                  {plan.exercises.length > 5 && (
                    <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--muted)', textAlign: 'center', paddingTop: '4px' }}>
                      +{plan.exercises.length - 5} more exercises
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="empty-state" style={{ padding: '32px 0' }}>
                <div className="empty-icon">📋</div>
                <div className="empty-title">No plan yet</div>
                <div className="empty-sub">Create a custom plan to see it here</div>
                <Link href="/plans" className="log-btn" style={{ display: 'inline-block', marginTop: '16px', padding: '10px 24px' }}>Browse Plans</Link>
              </div>
            )}
          </div>

          {/* Recent PRs */}
          <div className="chart-card">
            <div className="chart-header">
              <div className="chart-title">Recent PRs</div>
              <Link href="/progress" style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--neon)' }}>
                All PRs →
              </Link>
            </div>
            {prs.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px 0' }}>
                <div className="empty-icon">🏆</div>
                <div className="empty-title">No PRs yet</div>
                <div className="empty-sub">Log workouts with weight to track bests</div>
                <Link href="/progress#log" className="log-btn" style={{ display: 'inline-block', marginTop: '16px', padding: '10px 24px' }}>Log Workout</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {prs.map(pr => (
                  <div key={pr.exercise} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 16px', background: 'rgba(255,255,255,.03)', borderRadius: '6px', border: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '24px' }}>🏋️</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>{pr.exercise}</div>
                      <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>{pr.date}{pr.reps ? ` · ${pr.reps} reps` : ''}</div>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: 'var(--neon)', lineHeight: 1 }}>
                      {pr.weight}<span style={{ fontSize: '14px', color: 'var(--muted)' }}>kg</span>
                    </div>
                  </div>
                ))}
                <Link href="/progress" style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--muted)', textAlign: 'center', paddingTop: '4px', display: 'block' }}>
                  View all personal records →
                </Link>
              </div>
            )}
          </div>

        </div>

        {/* Quick links */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '32px' }}>
          {[
            { href: '/progress#log', label: '+ Log Workout' },
            { href: '/progress', label: '📊 Full Progress' },
            { href: '/challenges', label: '🎯 Challenges' },
            { href: '/library', label: '📚 Exercise Library' },
          ].map(({ href, label }) => (
            <Link key={href} href={href} className="btn-ghost" style={{ fontSize: '12px', padding: '10px 20px' }}>{label}</Link>
          ))}
        </div>

      </div>
    </section>
  );
}
