"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchCustomPlans, saveCustomPlan, deleteCustomPlan, type CustomPlan, type PlanExercise } from '@/lib/db';

/* ── Shared helpers ─────────────────────────────────────────── */
const EST_TIME: Record<string, number> = {
  Plank: 60, Crunch: 40, 'Russian Twist': 40, Lunge: 50,
  Squat: 90, Deadlift: 120, 'Bench Press': 90, 'Incline Press': 80,
  'Cable Fly': 60, 'Overhead Press': 80, 'Lateral Raise': 50,
  'Barbell Row': 90, 'Pull-Up': 70, 'Bicep Curl': 60, 'Tricep Dip': 60,
};

const FEATURED_PLANS: Record<string, PlanExercise[]> = {
  'Weight Loss': [
    { exercise: 'Squat',         sets: 4, reps: '15',  weight: '40' },
    { exercise: 'Lunge',         sets: 3, reps: '12',  weight: '20' },
    { exercise: 'Plank',         sets: 3, reps: '45s', weight: '' },
    { exercise: 'Crunch',        sets: 3, reps: '20',  weight: '' },
    { exercise: 'Russian Twist', sets: 3, reps: '20',  weight: '10' },
  ],
  'Muscle Gain': [
    { exercise: 'Bench Press',    sets: 4, reps: '8',  weight: '80' },
    { exercise: 'Incline Press',  sets: 3, reps: '10', weight: '60' },
    { exercise: 'Cable Fly',      sets: 3, reps: '12', weight: '20' },
    { exercise: 'Overhead Press', sets: 4, reps: '8',  weight: '50' },
    { exercise: 'Lateral Raise',  sets: 3, reps: '15', weight: '12' },
  ],
  'Raw Strength': [
    { exercise: 'Squat',          sets: 5, reps: '5', weight: '100' },
    { exercise: 'Bench Press',    sets: 5, reps: '5', weight: '90' },
    { exercise: 'Deadlift',       sets: 3, reps: '5', weight: '120' },
    { exercise: 'Barbell Row',    sets: 4, reps: '6', weight: '70' },
    { exercise: 'Overhead Press', sets: 3, reps: '6', weight: '55' },
  ],
};

type PrebuiltMeta = {
  icon: string; label: string; title: string; desc: string;
  meta: { val: string; label: string }[];
  cardClass: string; accentColor: string;
  exercises: PlanExercise[];
};

const PREBUILT_EXTRA: PrebuiltMeta[] = [
  {
    icon: '🫸', label: 'Split', title: 'Push Day', cardClass: 'plan-muscle', accentColor: '#ff6b2b',
    desc: 'Chest, shoulders and triceps blasted in one session. Classic PPL push day for hypertrophy.',
    meta: [{ val: 'PPL', label: 'Split' }, { val: '4x', label: 'Per Week' }, { val: 'Inter', label: 'Level' }],
    exercises: [
      { exercise: 'Bench Press',    sets: 4, reps: '8',  weight: '80' },
      { exercise: 'Incline Press',  sets: 3, reps: '10', weight: '60' },
      { exercise: 'Cable Fly',      sets: 3, reps: '12', weight: '20' },
      { exercise: 'Overhead Press', sets: 4, reps: '8',  weight: '50' },
      { exercise: 'Lateral Raise',  sets: 3, reps: '15', weight: '12' },
      { exercise: 'Tricep Dip',     sets: 3, reps: '12', weight: '' },
    ],
  },
  {
    icon: '🫷', label: 'Split', title: 'Pull Day', cardClass: 'plan-strength', accentColor: '#8090ff',
    desc: 'Back and biceps focused. Build width and thickness with rows, pull-ups and curls.',
    meta: [{ val: 'PPL', label: 'Split' }, { val: '4x', label: 'Per Week' }, { val: 'Inter', label: 'Level' }],
    exercises: [
      { exercise: 'Pull-Up',     sets: 4, reps: '8',  weight: '' },
      { exercise: 'Barbell Row', sets: 4, reps: '8',  weight: '70' },
      { exercise: 'Cable Fly',   sets: 3, reps: '12', weight: '15' },
      { exercise: 'Bicep Curl',  sets: 4, reps: '12', weight: '16' },
      { exercise: 'Face Pull',   sets: 3, reps: '15', weight: '20' },
    ],
  },
  {
    icon: '🦵', label: 'Split', title: 'Leg Day', cardClass: 'plan-weight', accentColor: '#c6f135',
    desc: "Quads, hamstrings, glutes and calves. The session everyone skips — don't be that person.",
    meta: [{ val: 'PPL', label: 'Split' }, { val: '2x', label: 'Per Week' }, { val: 'All', label: 'Levels' }],
    exercises: [
      { exercise: 'Squat',      sets: 5, reps: '8',  weight: '90' },
      { exercise: 'Deadlift',   sets: 4, reps: '6',  weight: '110' },
      { exercise: 'Lunge',      sets: 3, reps: '12', weight: '30' },
      { exercise: 'Leg Press',  sets: 3, reps: '15', weight: '120' },
      { exercise: 'Calf Raise', sets: 4, reps: '20', weight: '60' },
    ],
  },
  {
    icon: '🥊', label: 'Cardio', title: 'HIIT Blast', cardClass: 'plan-muscle', accentColor: '#ff6b2b',
    desc: 'Short, savage intervals. 20 minutes of maximum effort to torch calories and spike your VO2 max.',
    meta: [{ val: '4', label: 'Weeks' }, { val: '3x', label: 'Per Week' }, { val: 'All', label: 'Levels' }],
    exercises: [
      { exercise: 'Squat',         sets: 4, reps: '20',  weight: '' },
      { exercise: 'Lunge',         sets: 3, reps: '16',  weight: '' },
      { exercise: 'Crunch',        sets: 3, reps: '25',  weight: '' },
      { exercise: 'Russian Twist', sets: 3, reps: '30',  weight: '' },
      { exercise: 'Plank',         sets: 4, reps: '30s', weight: '' },
    ],
  },
  {
    icon: '🧘', label: 'Recovery', title: 'Core & Mobility', cardClass: 'plan-strength', accentColor: '#4ade80',
    desc: 'Low-impact core work and mobility drills. Perfect as an active recovery day or morning routine.',
    meta: [{ val: 'Daily', label: 'Frequency' }, { val: '30', label: 'Minutes' }, { val: 'All', label: 'Levels' }],
    exercises: [
      { exercise: 'Plank',         sets: 3, reps: '60s', weight: '' },
      { exercise: 'Crunch',        sets: 3, reps: '20',  weight: '' },
      { exercise: 'Russian Twist', sets: 3, reps: '20',  weight: '' },
      { exercise: 'Hip Thrust',    sets: 3, reps: '15',  weight: '40' },
      { exercise: 'Face Pull',     sets: 3, reps: '15',  weight: '15' },
    ],
  },
  {
    icon: '🌱', label: 'Beginner', title: 'Full Body', cardClass: 'plan-weight', accentColor: '#ffc832',
    desc: 'Three full-body sessions per week. Master the fundamentals before adding load or complexity.',
    meta: [{ val: '6', label: 'Weeks' }, { val: '3x', label: 'Per Week' }, { val: 'Beginner', label: 'Level' }],
    exercises: [
      { exercise: 'Squat',          sets: 3, reps: '12', weight: '30' },
      { exercise: 'Bench Press',    sets: 3, reps: '10', weight: '40' },
      { exercise: 'Barbell Row',    sets: 3, reps: '10', weight: '35' },
      { exercise: 'Overhead Press', sets: 3, reps: '10', weight: '25' },
      { exercise: 'Bicep Curl',     sets: 2, reps: '12', weight: '12' },
      { exercise: 'Tricep Dip',     sets: 2, reps: '12', weight: '' },
    ],
  },
];

const ICONS = ['🏋️','🔥','💪','⚡','🎯','🏃','🧘','🥊','🚴','🤸'];

const EMPTY_EX: PlanExercise = { exercise: '', sets: 3, reps: '10', weight: '' };

function startSession(name: string, exercises: PlanExercise[], router: ReturnType<typeof useRouter>) {
  const session = {
    planName: name,
    startedAt: Date.now(),
    exercises: exercises.map(e => ({
      ...e,
      estTime: EST_TIME[e.exercise] ?? 60,
      completedSets: Array(e.sets).fill(false),
    })),
  };
  localStorage.setItem('forgefit_active_session', JSON.stringify(session));
  localStorage.setItem('forgefit_pending_toast', `🚀 ${name} started! Complete each set below.`);
  router.push('/progress');
}

/* ── Builder Modal ──────────────────────────────────────────── */
function BuilderModal({ onClose, onSaved }: { onClose: () => void; onSaved: (p: CustomPlan) => void }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🏋️');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState<PlanExercise[]>([{ ...EMPTY_EX }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const addRow = () => setExercises(p => [...p, { ...EMPTY_EX }]);
  const removeRow = (i: number) => setExercises(p => p.filter((_, idx) => idx !== i));
  const updateRow = (i: number, field: keyof PlanExercise, val: string) =>
    setExercises(p => p.map((e, idx) => idx !== i ? e : { ...e, [field]: field === 'sets' ? parseInt(val) || 1 : val }));

  const handleSave = async () => {
    if (!name.trim()) { setError('Plan name is required.'); return; }
    const valid = exercises.filter(e => e.exercise.trim());
    if (!valid.length) { setError('Add at least one exercise.'); return; }
    setSaving(true);
    const saved = await saveCustomPlan({ name: name.trim(), icon, description, exercises: valid });
    setSaving(false);
    if (saved) { onSaved(saved); onClose(); }
    else setError('Failed to save. Try again.');
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(0,0,0,.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', padding: '40px' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <div className="section-label" style={{ marginBottom: '4px' }}>Plan Builder</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', textTransform: 'uppercase', lineHeight: 1 }}>
              New <span className="neon">Plan</span>
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', color: 'var(--muted)', fontSize: '24px', lineHeight: 1 }}>✕</button>
        </div>

        {/* Name + Icon */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', marginBottom: '20px' }}>
          <div className="form-field">
            <label className="form-label">Plan Name</label>
            <input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Push Day A" />
          </div>
          <div className="form-field">
            <label className="form-label">Icon</label>
            <select className="form-input" value={icon} onChange={e => setIcon(e.target.value)} style={{ fontSize: '20px' }}>
              {ICONS.map(ic => <option key={ic} value={ic}>{ic}</option>)}
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="form-field" style={{ marginBottom: '28px' }}>
          <label className="form-label">Description (optional)</label>
          <input className="form-input" value={description} onChange={e => setDescription(e.target.value)} placeholder="What's this plan for?" />
        </div>

        {/* Exercises */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <label className="form-label" style={{ margin: 0 }}>Exercises</label>
            <button onClick={addRow} className="btn-ghost" style={{ fontSize: '12px', padding: '6px 14px' }}>+ Add Exercise</button>
          </div>

          {/* Header row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px 70px 80px 32px', gap: '8px', marginBottom: '8px', padding: '0 4px' }}>
            {['Exercise', 'Sets', 'Reps', 'Weight', ''].map(h => (
              <div key={h} className="form-label" style={{ margin: 0 }}>{h}</div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {exercises.map((ex, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 60px 70px 80px 32px', gap: '8px', alignItems: 'center' }}>
                <input className="form-input" value={ex.exercise} onChange={e => updateRow(i, 'exercise', e.target.value)} placeholder="Bench Press" />
                <input className="form-input" type="number" min="1" max="20" value={ex.sets} onChange={e => updateRow(i, 'sets', e.target.value)} style={{ textAlign: 'center' }} />
                <input className="form-input" value={ex.reps} onChange={e => updateRow(i, 'reps', e.target.value)} placeholder="10" style={{ textAlign: 'center' }} />
                <input className="form-input" value={ex.weight} onChange={e => updateRow(i, 'weight', e.target.value)} placeholder="kg / BW" style={{ textAlign: 'center' }} />
                <button onClick={() => removeRow(i)} style={{ background: 'none', color: 'var(--muted)', fontSize: '16px', padding: '4px' }}
                  disabled={exercises.length === 1}>✕</button>
              </div>
            ))}
          </div>
        </div>

        {error && <p style={{ color: '#ff5050', fontFamily: 'var(--font-ui)', fontSize: '13px', marginBottom: '16px' }}>{error}</p>}

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} className="btn-ghost" style={{ fontSize: '13px' }}>Cancel</button>
          <button onClick={handleSave} className="log-btn" disabled={saving}>{saving ? 'Saving…' : 'Save Plan'}</button>
        </div>
      </div>
    </div>
  );
}

/* ── Custom Plan Card ───────────────────────────────────────── */
function CustomPlanCard({ plan, onStart, onDelete }: { plan: CustomPlan; onStart: () => void; onDelete: () => void }) {
  return (
    <div className="plan-card" style={{ background: 'linear-gradient(135deg,#111 0%,#0a0a0a 100%)', border: '1px solid var(--border)', position: 'relative' }}>
      <button onClick={onDelete} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', color: 'var(--muted)', fontSize: '16px', padding: '4px 8px', borderRadius: '4px', transition: 'all .2s' }}
        onMouseEnter={e => (e.currentTarget.style.color = '#ff5050')}
        onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}>✕</button>
      <div className="plan-icon">{plan.icon}</div>
      <div className="plan-label">Custom Plan</div>
      <div className="plan-title" style={{ fontSize: 'clamp(24px,3vw,36px)' }}>{plan.name}</div>
      {plan.description && <p className="plan-desc">{plan.description}</p>}
      <div className="plan-meta">
        <div className="plan-meta-item"><strong>{plan.exercises.length}</strong> Exercises</div>
        <div className="plan-meta-item"><strong>{plan.exercises.reduce((a, e) => a + e.sets, 0)}</strong> Total Sets</div>
      </div>
      <div className="plan-exercises">
        {plan.exercises.map(e => <span key={e.exercise} className="plan-ex-tag">{e.exercise}</span>)}
      </div>
      <button className="plan-btn" style={{ background: 'rgba(198,241,53,.12)', color: 'var(--neon)', border: '1px solid rgba(198,241,53,.3)' }}
        onClick={onStart}>Start Plan →</button>
    </div>
  );
}

/* ── Main Component ─────────────────────────────────────────── */
export default function Plans() {
  const router = useRouter();
  const [customPlans, setCustomPlans] = useState<CustomPlan[]>([]);
  const [showBuilder, setShowBuilder] = useState(false);

  useEffect(() => {
    fetchCustomPlans().then(setCustomPlans);
  }, []);

  const handleDelete = async (id: string) => {
    await deleteCustomPlan(id);
    setCustomPlans(p => p.filter(pl => pl.id !== id));
  };

  return (
    <>
      <section id="plans" className="section">
        <div className="container">
          <div className="reveal">
            <div className="section-label">Workout Plans</div>
            <h2 className="section-title">Choose Your<br /><span className="neon">Mission</span></h2>
            <p className="section-sub">Science-backed plans engineered for your specific goal — or build your own from scratch.</p>
          </div>

          {/* Featured plans */}
          <div className="grid-3 reveal reveal-delay-1">
            <div className="plan-card plan-weight">
              <div className="plan-icon">🔥</div>
              <div className="plan-label">Goal</div>
              <div className="plan-title">Weight<br />Loss</div>
              <p className="plan-desc">High-intensity circuits designed to maximize calorie burn and boost your metabolism around the clock.</p>
              <div className="plan-meta">
                <div className="plan-meta-item"><strong>8</strong> Weeks</div>
                <div className="plan-meta-item"><strong>5x</strong> Per Week</div>
                <div className="plan-meta-item"><strong>All</strong> Levels</div>
              </div>
              <div className="plan-exercises">
                {FEATURED_PLANS['Weight Loss'].map(e => <span key={e.exercise} className="plan-ex-tag">{e.exercise}</span>)}
              </div>
              <button className="plan-btn" onClick={() => startSession('Weight Loss', FEATURED_PLANS['Weight Loss'], router)}>Start Plan →</button>
            </div>

            <div className="plan-card plan-muscle">
              <div className="plan-icon">💪</div>
              <div className="plan-label">Goal</div>
              <div className="plan-title">Muscle<br />Gain</div>
              <p className="plan-desc">Progressive overload hypertrophy program targeting every major muscle group for maximum growth.</p>
              <div className="plan-meta">
                <div className="plan-meta-item"><strong>12</strong> Weeks</div>
                <div className="plan-meta-item"><strong>4x</strong> Per Week</div>
                <div className="plan-meta-item"><strong>Inter</strong> Level</div>
              </div>
              <div className="plan-exercises">
                {FEATURED_PLANS['Muscle Gain'].map(e => <span key={e.exercise} className="plan-ex-tag">{e.exercise}</span>)}
              </div>
              <button className="plan-btn" onClick={() => startSession('Muscle Gain', FEATURED_PLANS['Muscle Gain'], router)}>Start Plan →</button>
            </div>

            <div className="plan-card plan-strength">
              <div className="plan-icon">⚡</div>
              <div className="plan-label">Goal</div>
              <div className="plan-title">Raw<br />Strength</div>
              <p className="plan-desc">Powerlifting-inspired protocol centered on the big three — squat, bench, deadlift — for elite force production.</p>
              <div className="plan-meta">
                <div className="plan-meta-item"><strong>16</strong> Weeks</div>
                <div className="plan-meta-item"><strong>3x</strong> Per Week</div>
                <div className="plan-meta-item"><strong>Adv</strong> Level</div>
              </div>
              <div className="plan-exercises">
                {FEATURED_PLANS['Raw Strength'].map(e => <span key={e.exercise} className="plan-ex-tag">{e.exercise}</span>)}
              </div>
              <button className="plan-btn" onClick={() => startSession('Raw Strength', FEATURED_PLANS['Raw Strength'], router)}>Start Plan →</button>
            </div>
          </div>

          {/* More prebuilt plans */}
          <div style={{ marginTop: '64px' }} className="reveal reveal-delay-2">
            <div style={{ marginBottom: '32px' }}>
              <div className="section-label">More Plans</div>
              <h2 className="section-title" style={{ marginBottom: 0 }}>Expand Your<br /><span className="neon">Arsenal</span></h2>
            </div>
            <div className="grid-3">
              {PREBUILT_EXTRA.map(p => (
                <div key={p.title} className={`plan-card ${p.cardClass}`}>
                  <div className="plan-icon">{p.icon}</div>
                  <div className="plan-label">{p.label}</div>
                  <div className="plan-title" style={{ fontSize: 'clamp(28px,3vw,40px)' }}>{p.title}</div>
                  <p className="plan-desc">{p.desc}</p>
                  <div className="plan-meta">
                    {p.meta.map(m => (
                      <div key={m.label} className="plan-meta-item"><strong>{m.val}</strong> {m.label}</div>
                    ))}
                  </div>
                  <div className="plan-exercises">
                    {p.exercises.map(e => <span key={e.exercise} className="plan-ex-tag">{e.exercise}</span>)}
                  </div>
                  <button className="plan-btn" onClick={() => startSession(p.title, p.exercises, router)}>Start Plan →</button>
                </div>
              ))}
            </div>
          </div>

          {/* Custom plans */}
          <div style={{ marginTop: '80px' }} className="reveal reveal-delay-2">
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '40px' }}>
              <div>
                <div className="section-label">My Plans</div>
                <h2 className="section-title" style={{ marginBottom: 0 }}>Custom<br /><span className="neon">Builds</span></h2>
              </div>
              <button className="btn-primary" onClick={() => setShowBuilder(true)}>+ Build a Plan</button>
            </div>

            {customPlans.length === 0 ? (
              <div className="chart-card" style={{ textAlign: 'center', padding: '60px 24px' }}>
                <div style={{ fontSize: '56px', marginBottom: '16px', opacity: .4 }}>🛠️</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '8px' }}>No custom plans yet</div>
                <p style={{ color: 'var(--muted)', fontSize: '14px', marginBottom: '24px' }}>Build a plan tailored exactly to your goals.</p>
                <button className="btn-primary" onClick={() => setShowBuilder(true)}>+ Build a Plan</button>
              </div>
            ) : (
              <div className="grid-3">
                {customPlans.map(plan => (
                  <CustomPlanCard
                    key={plan.id}
                    plan={plan}
                    onStart={() => startSession(plan.name, plan.exercises, router)}
                    onDelete={() => handleDelete(plan.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {showBuilder && (
        <BuilderModal
          onClose={() => setShowBuilder(false)}
          onSaved={plan => setCustomPlans(p => [...p, plan])}
        />
      )}
    </>
  );
}
