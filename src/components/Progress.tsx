"use client";

import { useEffect, useRef, useState, useCallback } from 'react';
import { fetchWorkouts, type Workout } from '@/lib/db';
import { Chart, BarController, DoughnutController, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';

Chart.register(BarController, DoughnutController, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

type Range = '7D' | '30D' | '90D';

const RANGE_DAYS: Record<Range, number> = { '7D': 7, '30D': 30, '90D': 90 };

/* Build volume buckets from workouts for a given range.
   7D  → 7 bars, one per day-of-week label (Mon…Sun)
   30D → weeks within the last 30 days (up to 5 buckets)
   90D → weeks within the last 90 days (up to 13 buckets) */
function buildVolume(workouts: Workout[], range: Range): { labels: string[]; data: number[] } {
  const days = RANGE_DAYS[range];
  const now = new Date();
  now.setHours(23, 59, 59, 999);
  const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  const inRange = workouts.filter(w => {
    const d = new Date(w.date);
    return !isNaN(d.getTime()) && d >= cutoff && d <= now;
  });

  if (range === '7D') {
    const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const buckets = [0, 0, 0, 0, 0, 0, 0];
    inRange.forEach(w => {
      const sets = Math.max(parseInt(w.sets) || 1, 1);
      const day = new Date(w.date).getDay(); // 0=Sun
      buckets[day === 0 ? 6 : day - 1] += sets;
    });
    return { labels: DAY_LABELS, data: buckets };
  }

  // 30D / 90D — bucket by ISO week, keep chronological order
  const weekMap = new Map<string, number>();
  inRange.forEach(w => {
    const d = new Date(w.date);
    const sets = Math.max(parseInt(w.sets) || 1, 1);
    // ISO week key: YYYY-Www
    const jan4 = new Date(d.getFullYear(), 0, 4);
    const weekNum = Math.ceil(((d.getTime() - jan4.getTime()) / 86400000 + jan4.getDay() + 1) / 7);
    const key = `${d.getFullYear()}-W${String(weekNum).padStart(2, '0')}`;
    weekMap.set(key, (weekMap.get(key) ?? 0) + sets);
  });

  const sorted = Array.from(weekMap.entries()).sort(([a], [b]) => a.localeCompare(b));
  return {
    labels: sorted.map(([k]) => k.replace(/^\d{4}-/, '')), // strip year → "W03"
    data: sorted.map(([, v]) => v),
  };
}

function computeStreak(workouts: Workout[]): number {
  // Collect unique calendar days that have at least one workout
  const days = new Set<string>();
  for (const w of workouts) {
    const d = new Date(w.date);
    if (isNaN(d.getTime())) continue;
    // Normalise to YYYY-MM-DD so locale strings and ISO strings both unify
    days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
  }
  if (!days.size) return 0;

  // Walk backwards from today; count consecutive days that appear in the set
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  let streak = 0;

  while (true) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
    if (!days.has(key)) {
      // Allow today to be missing (user hasn't trained yet today) — skip once
      if (streak === 0) { cursor.setDate(cursor.getDate() - 1); continue; }
      break;
    }
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function buildMuscle(workouts: Workout[], range: Range) {
  const days = RANGE_DAYS[range];
  const now = new Date();
  now.setHours(23, 59, 59, 999);
  const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const mus = { Chest: 0, Back: 0, Legs: 0, Arms: 0, Core: 0, Shoulders: 0 };

  workouts.forEach(w => {
    const d = new Date(w.date);
    if (isNaN(d.getTime()) || d < cutoff || d > now) return;
    const sets = Math.max(parseInt(w.sets) || 1, 1);
    const name = w.exercise.toLowerCase();
    if (name.includes('bench') || name.includes('push') || name.includes('chest') || name.includes('pec') || name.includes('fly')) mus.Chest += sets;
    else if (name.includes('row') || name.includes('pull') || name.includes('back') || name.includes('lat') || name.includes('chin')) mus.Back += sets;
    else if (name.includes('squat') || name.includes('leg') || name.includes('calf') || name.includes('lunge') || name.includes('deadlift')) mus.Legs += sets;
    else if (name.includes('curl') || name.includes('tri') || name.includes('bi') || name.includes('arm')) mus.Arms += sets;
    else if (name.includes('core') || name.includes('abs') || name.includes('crunch') || name.includes('plank')) mus.Core += sets;
    else if (name.includes('shoulder') || name.includes('press') || name.includes('delt')) mus.Shoulders += sets;
    else mus.Core += 1;
  });
  return mus;
}

export default function Progress() {
  const [stats, setStats] = useState({ workouts: 0, calories: 0, minutes: 0, streak: 0 });
  const [range, setRange] = useState<Range>('7D');
  const [volData, setVolData] = useState<{ labels: string[]; data: number[] }>({ labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], data: [0,0,0,0,0,0,0] });
  const [muscle, setMuscle] = useState({ Chest: 0, Back: 0, Legs: 0, Arms: 0, Core: 0, Shoulders: 0 });

  const workoutsRef = useRef<Workout[]>([]);
  const volumeChartRef = useRef<HTMLCanvasElement>(null);
  const muscleChartRef = useRef<HTMLCanvasElement>(null);

  const recompute = useCallback((workouts: Workout[], r: Range) => {
    setVolData(buildVolume(workouts, r));
    setMuscle(buildMuscle(workouts, r));
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const workouts = await fetchWorkouts();
        workoutsRef.current = workouts;
        const count = workouts.length;
        setStats({ workouts: count, calories: count * 220, minutes: count * 45, streak: computeStreak(workouts) });
        recompute(workouts, range);
      } catch { /* keep defaults */ }
    };
    load();
    window.addEventListener('workoutUpdated', load);
    return () => window.removeEventListener('workoutUpdated', load);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // When range tab changes, recompute from cached workouts — no refetch
  useEffect(() => {
    if (workoutsRef.current.length > 0) recompute(workoutsRef.current, range);
  }, [range, recompute]);

  // Volume bar chart
  useEffect(() => {
    Chart.defaults.color = '#888';
    Chart.defaults.font = { family: "'Barlow Condensed', sans-serif" };
    if (!volumeChartRef.current) return;

    const inst = new Chart(volumeChartRef.current, {
      type: 'bar',
      data: {
        labels: volData.labels,
        datasets: [{
          label: 'Sets',
          data: volData.data,
          backgroundColor: (ctx: any) => {
            if (!ctx.chart.ctx) return 'rgba(198,241,53,.8)';
            const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 200);
            g.addColorStop(0, 'rgba(198,241,53,.8)');
            g.addColorStop(1, 'rgba(198,241,53,.1)');
            return g;
          },
          borderColor: 'var(--neon)',
          borderWidth: 1,
          borderRadius: 4,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,.05)' }, ticks: { color: '#666' } },
          y: { grid: { color: 'rgba(255,255,255,.05)' }, ticks: { color: '#666' }, beginAtZero: true }
        }
      }
    });
    return () => inst.destroy();
  }, [volData]);

  // Muscle doughnut chart
  useEffect(() => {
    if (!muscleChartRef.current) return;
    const musData = [muscle.Chest, muscle.Back, muscle.Legs, muscle.Arms, muscle.Core, muscle.Shoulders];
    const hasData = musData.some(v => v > 0);

    const inst = new Chart(muscleChartRef.current, {
      type: 'doughnut',
      data: {
        labels: hasData ? ['Chest', 'Back', 'Legs', 'Arms', 'Core', 'Shoulders'] : ['No Data'],
        datasets: [{
          data: hasData ? musData : [1],
          backgroundColor: hasData ? ['#c6f135', '#ff6b2b', '#8090ff', '#ffc832', '#4ade80', '#f472b6'] : ['rgba(255,255,255,0.05)'],
          borderColor: 'var(--card)',
          borderWidth: 3,
          hoverOffset: 8,
        }]
      },
      options: {
        responsive: true,
        cutout: '65%',
        plugins: { legend: { position: 'bottom', labels: { padding: 16, font: { size: 12 }, color: '#888' } } }
      }
    });
    return () => inst.destroy();
  }, [muscle]);

  const total = Object.values(muscle).reduce((a, b) => a + b, 0);
  const pct = (v: number) => total === 0 ? 0 : Math.round((v / total) * 100);

  const CHART_TITLE: Record<Range, string> = { '7D': 'Weekly Volume', '30D': 'Monthly Volume', '90D': '90-Day Volume' };

  return (
    <section id="progress" className="section">
      <div className="container">
        <div className="reveal">
          <div className="section-label">Progress Tracker</div>
          <h2 className="section-title">Numbers<br />Don't <span className="neon">Lie</span></h2>
          <p className="section-sub">Track every metric that matters. Visualize your transformation week by week, month by month.</p>
        </div>

        <div className="stats-grid reveal reveal-delay-1">
          <div className="stat-box">
            <div className="stat-icon">🏋️</div>
            <div className="stat-val">{stats.workouts}</div>
            <div className="stat-label">Workouts Done</div>
            <div className="stat-change">↑ All time</div>
          </div>
          <div className="stat-box">
            <div className="stat-icon">🔥</div>
            <div className="stat-val">{stats.calories}</div>
            <div className="stat-label">Calories Burned</div>
            <div className="stat-change">↑ Estimated</div>
          </div>
          <div className="stat-box">
            <div className="stat-icon">⏱️</div>
            <div className="stat-val">{stats.minutes}</div>
            <div className="stat-label">Minutes Active</div>
            <div className="stat-change">↑ Total time</div>
          </div>
          <div className="stat-box">
            <div className="stat-icon">🎯</div>
            <div className="stat-val">{stats.streak}</div>
            <div className="stat-label">Day Streak</div>
            <div className="stat-change">🔥 Keep going!</div>
          </div>
        </div>

        <div className="grid-2 reveal reveal-delay-2">
          <div className="chart-card">
            <div className="chart-header">
              <div className="chart-title">{CHART_TITLE[range]}</div>
              <div className="chart-tabs">
                {(['7D', '30D', '90D'] as Range[]).map(r => (
                  <button
                    key={r}
                    className={`chart-tab${range === r ? ' active' : ''}`}
                    onClick={() => setRange(r)}
                  >{r}</button>
                ))}
              </div>
            </div>
            <canvas ref={volumeChartRef} height="200" />
          </div>

          <div className="chart-card">
            <div className="chart-header">
              <div className="chart-title">Muscle Focus</div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '1px', color: 'var(--muted)', textTransform: 'uppercase' }}>{range}</div>
            </div>
            <canvas ref={muscleChartRef} height="200" />
            <div style={{ marginTop: '24px' }}>
              {(['Chest', 'Back', 'Legs', 'Arms'] as const).map((m, i) => {
                const colors = ['var(--neon)', 'var(--orange)', '#8090ff', 'var(--neon)'];
                return (
                  <div key={m} className="prog-bar-wrap">
                    <div className="prog-bar-top"><span>{m}</span><span className="neon">{pct(muscle[m])}%</span></div>
                    <div className="prog-bar-track"><div className="prog-bar-fill" style={{ width: `${pct(muscle[m])}%`, background: colors[i] }} /></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
