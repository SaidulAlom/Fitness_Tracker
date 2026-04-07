"use client";

import { useEffect, useRef, useState } from 'react';
import { fetchBodyEntries, addBodyEntry, deleteBodyEntry, type BodyEntry } from '@/lib/db';
import { Chart, LineController, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler } from 'chart.js';

Chart.register(LineController, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const EMPTY: Omit<BodyEntry, 'id'> = { date: '', weight: '', body_fat: '', chest: '', waist: '', hips: '' };

type Metric = 'weight' | 'body_fat' | 'chest' | 'waist' | 'hips';

const METRICS: { key: Metric; label: string; color: string }[] = [
  { key: 'weight',   label: 'Weight (kg)',  color: '#c6f135' },
  { key: 'body_fat', label: 'Body Fat %',   color: '#ff6b2b' },
  { key: 'chest',    label: 'Chest (cm)',   color: '#8090ff' },
  { key: 'waist',    label: 'Waist (cm)',   color: '#ffc832' },
  { key: 'hips',     label: 'Hips (cm)',    color: '#4ade80' },
];

export default function BodyTracker() {
  const [entries, setEntries] = useState<BodyEntry[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [active, setActive] = useState<Metric>('weight');
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart<'line', (number | null)[], string> | null>(null);

  const load = async () => setEntries(await fetchBodyEntries());

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!chartRef.current) return;
    chartInstance.current?.destroy();

    const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    const labels = sorted.map(e => e.date);
    const values = sorted.map(e => parseFloat(e[active]) || null);
    const meta = METRICS.find(m => m.key === active)!;

    chartInstance.current = new Chart(chartRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: meta.label,
          data: values,
          borderColor: meta.color,
          backgroundColor: `${meta.color}18`,
          pointBackgroundColor: meta.color,
          pointRadius: 5,
          tension: 0.35,
          fill: true,
          spanGaps: true,
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.y ?? '—'} ${meta.label.split(' ').slice(1).join(' ')}` } }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,.05)' }, ticks: { color: '#666' } },
          y: { grid: { color: 'rgba(255,255,255,.05)' }, ticks: { color: '#666' }, beginAtZero: false }
        }
      }
    });

    return () => { chartInstance.current?.destroy(); };
  }, [entries, active]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date) return;
    const entry = await addBodyEntry(form);
    if (entry) { setEntries(prev => [...prev, entry].sort((a, b) => a.date.localeCompare(b.date))); }
    setForm(EMPTY);
  };

  const handleDelete = async (id: string) => {
    await deleteBodyEntry(id);
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  const latest = entries.length ? entries[entries.length - 1] : null;

  return (
    <section style={{ padding: '80px 0', background: 'var(--black)' }}>
      <div className="container">
        <div className="reveal">
          <div className="section-label">Body Tracker</div>
          <h2 className="section-title">Measure Your<br /><span className="neon">Progress</span></h2>
          <p className="section-sub">Log weight, body fat %, and measurements over time. Watch the trend line tell your story.</p>
        </div>

        {/* Latest snapshot */}
        {latest && (
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 32 }}>
            {METRICS.map(m => {
              const val = latest[m.key];
              return val ? (
                <div key={m.key} className="stat-box" style={{ flex: '1 1 140px', minWidth: 120 }}>
                  <div className="stat-val" style={{ fontSize: 32, color: m.color }}>{val}</div>
                  <div className="stat-label">{m.label}</div>
                </div>
              ) : null;
            })}
          </div>
        )}

        {/* Chart */}
        <div className="chart-card reveal reveal-delay-1" style={{ marginBottom: 32 }}>
          <div className="chart-header">
            <div className="chart-title">Trend Line</div>
            <div className="chart-tabs">
              {METRICS.map(m => (
                <button
                  key={m.key}
                  className={`chart-tab${active === m.key ? ' active' : ''}`}
                  style={active === m.key ? { background: `${m.color}18`, color: m.color, borderColor: `${m.color}4d` } : {}}
                  onClick={() => setActive(m.key)}
                >
                  {m.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
          {entries.length === 0
            ? <div className="empty-state"><div className="empty-icon">📏</div><div className="empty-title">No data yet</div><div className="empty-sub">Log your first entry below</div></div>
            : <canvas ref={chartRef} height={220} />
          }
        </div>

        {/* Log form */}
        <div className="log-form reveal reveal-delay-2">
          <div className="chart-title" style={{ marginBottom: 24 }}>Log Entry</div>
          <form onSubmit={handleSubmit}>
            <div className="form-row" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
              {[
                { key: 'date',     label: 'Date',         type: 'date' },
                { key: 'weight',   label: 'Weight (kg)',  type: 'number' },
                { key: 'body_fat', label: 'Body Fat %',   type: 'number' },
                { key: 'chest',    label: 'Chest (cm)',   type: 'number' },
                { key: 'waist',    label: 'Waist (cm)',   type: 'number' },
                { key: 'hips',     label: 'Hips (cm)',    type: 'number' },
              ].map(f => (
                <div key={f.key} className="form-field">
                  <label className="form-label">{f.label}</label>
                  <input
                    className="form-input"
                    type={f.type}
                    step="0.1"
                    value={(form as any)[f.key]}
                    onChange={ev => setForm(p => ({ ...p, [f.key]: ev.target.value }))}
                    required={f.key === 'date'}
                  />
                </div>
              ))}
            </div>
            <button type="submit" className="log-btn">Save Entry</button>
          </form>

          {/* History list */}
          {entries.length > 0 && (
            <div className="log-list">
              {[...entries].reverse().map((e, i) => (
                <div key={e.id} className="log-item">
                  <div className="log-num">{entries.length - i}</div>
                  <div>
                    <div className="log-name">{e.date}</div>
                    <div className="log-details">
                      {[
                        e.weight   && `${e.weight} kg`,
                        e.body_fat && `${e.body_fat}% BF`,
                        e.chest    && `Chest ${e.chest}`,
                        e.waist    && `Waist ${e.waist}`,
                        e.hips     && `Hips ${e.hips}`,
                      ].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                  <button className="log-del" onClick={() => handleDelete(e.id)}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
