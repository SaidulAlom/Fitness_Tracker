"use client";

import { useEffect, useRef, useState } from 'react';
import { fetchMeals, addMeal, deleteMeal, fetchWorkouts, type Meal } from '@/lib/db';
import { Chart, DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = { name: '', calories: '', protein: '', carbs: '', fat: '', date: today() };

const MACRO_GOALS = { calories: 2500, protein: 180, carbs: 280, fat: 70 };

function MacroRing({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pct = Math.min(Math.round((value / goal) * 100), 100);

  useEffect(() => {
    if (!ref.current) return;
    const c = new Chart(ref.current, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [value, Math.max(goal - value, 0)],
          backgroundColor: [color, 'rgba(255,255,255,.06)'],
          borderWidth: 0,
          hoverOffset: 0,
        }]
      },
      options: {
        responsive: false,
        cutout: '72%',
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        animation: { duration: 800 },
      }
    });
    return () => c.destroy();
  }, [value, goal, color]);

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto 12px' }}>
        <canvas ref={ref} width={100} height={100} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '22px', color, lineHeight: 1 }}>{pct}%</span>
        </div>
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: 'var(--white)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginTop: '4px' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--muted)', opacity: .6 }}>/ {goal}</div>
    </div>
  );
}

export default function NutritionTracker() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [caloriesBurned, setCaloriesBurned] = useState(0);
  const [viewDate, setViewDate] = useState(today());

  const load = async (date: string) => {
    const [m, workouts] = await Promise.all([fetchMeals(date), fetchWorkouts()]);
    setMeals(m);
    setCaloriesBurned(workouts.length * 220);
  };

  useEffect(() => { load(viewDate); }, [viewDate]);

  const totals = meals.reduce(
    (acc, m) => ({ calories: acc.calories + m.calories, protein: acc.protein + m.protein, carbs: acc.carbs + m.carbs, fat: acc.fat + m.fat }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const net = totals.calories - caloriesBurned;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const entry = await addMeal({
      date: form.date,
      name: form.name.trim(),
      calories: parseInt(form.calories) || 0,
      protein: parseFloat(form.protein) || 0,
      carbs: parseFloat(form.carbs) || 0,
      fat: parseFloat(form.fat) || 0,
    });
    if (entry && entry.date === viewDate) setMeals(p => [...p, entry]);
    setForm(f => ({ ...EMPTY, date: f.date }));
  };

  const handleDelete = async (id: string) => {
    await deleteMeal(id);
    setMeals(p => p.filter(m => m.id !== id));
  };

  return (
    <section style={{ padding: '80px 0', background: 'var(--dark)' }}>
      <div className="container">

        <div className="reveal">
          <div className="section-label">Nutrition</div>
          <h2 className="section-title">Fuel Your<br /><span className="neon">Engine</span></h2>
          <p className="section-sub">Log meals and track macros. See how your intake stacks up against calories burned.</p>
        </div>

        {/* Date picker + net balance */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }} className="reveal reveal-delay-1">
          <div className="form-field" style={{ flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
            <label className="form-label" style={{ margin: 0, whiteSpace: 'nowrap' }}>Viewing</label>
            <input className="form-input" type="date" value={viewDate}
              onChange={e => setViewDate(e.target.value)}
              style={{ width: 'auto', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '4px', padding: '8px 12px' }} />
          </div>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            {[
              { label: 'Consumed', val: totals.calories, color: 'var(--neon)' },
              { label: 'Burned', val: caloriesBurned, color: 'var(--orange)' },
              { label: net >= 0 ? 'Surplus' : 'Deficit', val: Math.abs(net), color: net > 0 ? '#ff5050' : '#4ade80' },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', color: s.color, lineHeight: 1 }}>{s.val}</div>
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginTop: '4px' }}>{s.label} kcal</div>
              </div>
            ))}
          </div>
        </div>

        {/* Macro rings */}
        <div className="chart-card reveal reveal-delay-2" style={{ marginBottom: '32px' }}>
          <div className="chart-header">
            <div className="chart-title">Daily Macros</div>
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'var(--muted)', letterSpacing: '1px' }}>vs daily goal</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '24px', padding: '8px 0' }}>
            <MacroRing label="Calories" value={totals.calories} goal={MACRO_GOALS.calories} color="#c6f135" />
            <MacroRing label="Protein g" value={Math.round(totals.protein)} goal={MACRO_GOALS.protein} color="#ff6b2b" />
            <MacroRing label="Carbs g"   value={Math.round(totals.carbs)}   goal={MACRO_GOALS.carbs}   color="#8090ff" />
            <MacroRing label="Fat g"     value={Math.round(totals.fat)}     goal={MACRO_GOALS.fat}     color="#ffc832" />
          </div>
        </div>

        <div className="grid-2 reveal reveal-delay-3" style={{ alignItems: 'start' }}>

          {/* Log form */}
          <div className="log-form">
            <div className="chart-title" style={{ marginBottom: '24px' }}>Log a Meal</div>
            <form onSubmit={handleSubmit}>
              <div className="form-field" style={{ marginBottom: '16px' }}>
                <label className="form-label">Meal / Food</label>
                <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Chicken & Rice" required />
              </div>
              <div className="form-row" style={{ gridTemplateColumns: 'repeat(2,1fr)', marginBottom: '16px' }}>
                <div className="form-field">
                  <label className="form-label">Date</label>
                  <input className="form-input" type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
                </div>
                <div className="form-field">
                  <label className="form-label">Calories (kcal)</label>
                  <input className="form-input" type="number" min="0" value={form.calories} onChange={e => setForm(p => ({ ...p, calories: e.target.value }))} placeholder="0" />
                </div>
              </div>
              <div className="form-row" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: '20px' }}>
                {(['protein', 'carbs', 'fat'] as const).map(macro => (
                  <div key={macro} className="form-field">
                    <label className="form-label">{macro.charAt(0).toUpperCase() + macro.slice(1)} (g)</label>
                    <input className="form-input" type="number" min="0" step="0.1" value={(form as any)[macro]}
                      onChange={e => setForm(p => ({ ...p, [macro]: e.target.value }))} placeholder="0" />
                  </div>
                ))}
              </div>
              <button type="submit" className="log-btn">Log Meal</button>
            </form>
          </div>

          {/* Meal list */}
          <div className="log-form">
            <div className="chart-title" style={{ marginBottom: '24px' }}>
              {viewDate === today() ? "Today's Meals" : `Meals — ${viewDate}`}
            </div>
            {meals.length === 0 ? (
              <div className="empty-state" style={{ padding: '40px 0' }}>
                <div className="empty-icon">🥗</div>
                <div className="empty-title">No meals logged</div>
                <div className="empty-sub">Log your first meal on the left</div>
              </div>
            ) : (
              <div className="log-list">
                {meals.map((m, i) => (
                  <div key={m.id} className="log-item">
                    <div className="log-num">{i + 1}</div>
                    <div style={{ flex: 1 }}>
                      <div className="log-name">{m.name}</div>
                      <div className="log-details" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <span style={{ color: 'var(--neon)' }}>{m.calories} kcal</span>
                        {m.protein > 0 && <span>P: {m.protein}g</span>}
                        {m.carbs > 0   && <span>C: {m.carbs}g</span>}
                        {m.fat > 0     && <span>F: {m.fat}g</span>}
                      </div>
                    </div>
                    <button className="log-del" onClick={() => handleDelete(m.id)}>✕</button>
                  </div>
                ))}
                {/* Daily totals row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0 0', borderTop: '1px solid var(--border)', marginTop: '4px' }}>
                  <span style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--muted)' }}>Total</span>
                  <div style={{ display: 'flex', gap: '16px', fontFamily: 'var(--font-ui)', fontSize: '13px' }}>
                    <span style={{ color: 'var(--neon)' }}>{totals.calories} kcal</span>
                    <span>P: {Math.round(totals.protein)}g</span>
                    <span>C: {Math.round(totals.carbs)}g</span>
                    <span>F: {Math.round(totals.fat)}g</span>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
