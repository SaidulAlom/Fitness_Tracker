"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addWorkout } from '@/lib/db';

/* ── Exercise data ──────────────────────────────────────────── */
interface Exercise {
  name: string;
  muscle: string;
  diff: 'easy' | 'medium' | 'hard';
  icon: string;
  bg: string;
  sets: string;
  reps: string;
  rest: string;
  tips: string[];
  muscles: string[];
}

const EXERCISES: Exercise[] = [
  {
    name: 'Bench Press', muscle: 'chest', diff: 'medium', icon: '🏋️', bg: '#1a1210',
    sets: '3–5', reps: '5–12', rest: '90–120s',
    muscles: ['Pectorals', 'Anterior Deltoid', 'Triceps'],
    tips: [
      'Retract and depress your scapulae before unracking.',
      'Keep your feet flat on the floor and drive through them.',
      'Bar path should arc slightly — touch just below the nipple line.',
      'Grip just outside shoulder-width; wrists stacked over elbows.',
    ],
  },
  {
    name: 'Pull-Up', muscle: 'back', diff: 'medium', icon: '💪', bg: '#101318',
    sets: '3–4', reps: '5–12', rest: '90s',
    muscles: ['Latissimus Dorsi', 'Biceps', 'Rear Deltoid'],
    tips: [
      'Start from a dead hang with arms fully extended.',
      'Drive elbows down and back — think "elbows to hips".',
      'Avoid kipping; control the eccentric for max lat engagement.',
      'Chin clears the bar at the top — no half reps.',
    ],
  },
  {
    name: 'Squat', muscle: 'legs', diff: 'medium', icon: '🦵', bg: '#121510',
    sets: '3–5', reps: '5–10', rest: '2–3 min',
    muscles: ['Quadriceps', 'Glutes', 'Hamstrings', 'Erectors'],
    tips: [
      'Brace your core hard before descending — 360° pressure.',
      'Knees track over toes; don\'t let them cave inward.',
      'Break parallel — hip crease below the top of the knee.',
      'Drive the floor away on the way up, not just your hips.',
    ],
  },
  {
    name: 'Overhead Press', muscle: 'shoulders', diff: 'hard', icon: '🔝', bg: '#111218',
    sets: '3–4', reps: '5–10', rest: '90–120s',
    muscles: ['Anterior Deltoid', 'Medial Deltoid', 'Triceps', 'Upper Traps'],
    tips: [
      'Grip just outside shoulder-width; elbows slightly in front of bar.',
      'Squeeze glutes and abs — no lumbar hyperextension.',
      'Press in a straight vertical line; head moves back then forward.',
      'Lock out fully at the top — shrug the traps at lockout.',
    ],
  },
  {
    name: 'Bicep Curl', muscle: 'arms', diff: 'easy', icon: '💯', bg: '#121018',
    sets: '3–4', reps: '10–15', rest: '60s',
    muscles: ['Biceps Brachii', 'Brachialis', 'Brachioradialis'],
    tips: [
      'Keep elbows pinned to your sides throughout the movement.',
      'Supinate the wrist at the top for peak contraction.',
      'Lower slowly — 3-second eccentric builds more size.',
      'Avoid swinging; if you swing, the weight is too heavy.',
    ],
  },
  {
    name: 'Plank', muscle: 'core', diff: 'easy', icon: '🧘', bg: '#101510',
    sets: '3', reps: '30–60s', rest: '45s',
    muscles: ['Rectus Abdominis', 'Transverse Abdominis', 'Obliques', 'Glutes'],
    tips: [
      'Elbows directly under shoulders; forearms parallel.',
      'Squeeze glutes and quads — body is a rigid plank.',
      'Don\'t let hips sag or pike; neutral spine throughout.',
      'Breathe steadily; don\'t hold your breath.',
    ],
  },
  {
    name: 'Deadlift', muscle: 'back', diff: 'hard', icon: '⚡', bg: '#101318',
    sets: '3–5', reps: '3–8', rest: '2–3 min',
    muscles: ['Erector Spinae', 'Glutes', 'Hamstrings', 'Traps', 'Lats'],
    tips: [
      'Bar over mid-foot; hinge to grip — don\'t squat it.',
      'Lat engagement: "protect your armpits" before pulling.',
      'Drive the floor away; hips and shoulders rise at the same rate.',
      'Lock out by squeezing glutes — don\'t hyperextend the lower back.',
    ],
  },
  {
    name: 'Incline Press', muscle: 'chest', diff: 'medium', icon: '📐', bg: '#1a1210',
    sets: '3–4', reps: '8–12', rest: '90s',
    muscles: ['Upper Pectorals', 'Anterior Deltoid', 'Triceps'],
    tips: [
      '30–45° incline hits upper chest without over-recruiting delts.',
      'Same scapular setup as flat bench — retract and depress.',
      'Control the descent; don\'t bounce off the chest.',
      'Expect to use ~20% less weight than flat bench.',
    ],
  },
  {
    name: 'Leg Press', muscle: 'legs', diff: 'easy', icon: '🦿', bg: '#121510',
    sets: '3–4', reps: '10–15', rest: '90s',
    muscles: ['Quadriceps', 'Glutes', 'Hamstrings'],
    tips: [
      'Feet shoulder-width; higher placement = more glutes/hams.',
      'Lower until knees reach ~90° — don\'t let lower back round.',
      'Never lock out knees explosively at the top.',
      'Push through the full foot, not just the toes.',
    ],
  },
  {
    name: 'Lateral Raise', muscle: 'shoulders', diff: 'easy', icon: '🦅', bg: '#111218',
    sets: '3–4', reps: '12–20', rest: '60s',
    muscles: ['Medial Deltoid', 'Supraspinatus'],
    tips: [
      'Slight forward lean and bend in the elbow reduces impingement.',
      'Lead with the elbow, not the wrist — think "pouring a jug".',
      'Stop at shoulder height; going higher recruits traps instead.',
      'Use lighter weight and slow eccentrics for better isolation.',
    ],
  },
  {
    name: 'Tricep Dip', muscle: 'arms', diff: 'medium', icon: '🤸', bg: '#121018',
    sets: '3–4', reps: '8–15', rest: '60–90s',
    muscles: ['Triceps', 'Anterior Deltoid', 'Lower Pectorals'],
    tips: [
      'Stay upright to bias triceps; lean forward to hit lower chest.',
      'Lower until upper arms are parallel to the floor.',
      'Don\'t flare elbows excessively — keep them tracking back.',
      'Add weight via belt once bodyweight becomes easy.',
    ],
  },
  {
    name: 'Russian Twist', muscle: 'core', diff: 'medium', icon: '🌀', bg: '#101510',
    sets: '3', reps: '20–30', rest: '45s',
    muscles: ['Obliques', 'Rectus Abdominis', 'Hip Flexors'],
    tips: [
      'Lean back ~45° and lift feet off the floor for more challenge.',
      'Rotate from the torso, not just the arms.',
      'Touch the weight to the floor on each side for full ROM.',
      'Keep lower back neutral — don\'t round excessively.',
    ],
  },
  {
    name: 'Barbell Row', muscle: 'back', diff: 'medium', icon: '🔄', bg: '#101318',
    sets: '3–4', reps: '6–10', rest: '90s',
    muscles: ['Latissimus Dorsi', 'Rhomboids', 'Rear Deltoid', 'Biceps'],
    tips: [
      'Hinge to ~45°; keep back flat and chest up.',
      'Pull bar to lower sternum — elbows drive back and up.',
      'Squeeze shoulder blades together at the top.',
      'Control the descent; don\'t let the bar crash down.',
    ],
  },
  {
    name: 'Lunge', muscle: 'legs', diff: 'easy', icon: '🚶', bg: '#121510',
    sets: '3', reps: '10–12 each', rest: '60s',
    muscles: ['Quadriceps', 'Glutes', 'Hamstrings', 'Calves'],
    tips: [
      'Step far enough that front shin stays vertical at the bottom.',
      'Back knee hovers just above the floor — don\'t slam it.',
      'Keep torso upright; don\'t lean forward.',
      'Drive through the front heel to return to standing.',
    ],
  },
  {
    name: 'Face Pull', muscle: 'shoulders', diff: 'easy', icon: '🎯', bg: '#111218',
    sets: '3–4', reps: '15–20', rest: '60s',
    muscles: ['Rear Deltoid', 'Rotator Cuff', 'Rhomboids', 'Middle Traps'],
    tips: [
      'Set cable at upper-chest to eye height.',
      'Pull to your face — hands end beside your ears.',
      'Externally rotate at the top; elbows stay high.',
      'Use light weight; this is a health exercise, not an ego lift.',
    ],
  },
  {
    name: 'Hip Thrust', muscle: 'legs', diff: 'easy', icon: '🍑', bg: '#121510',
    sets: '3–4', reps: '10–15', rest: '90s',
    muscles: ['Glutes', 'Hamstrings', 'Hip Flexors'],
    tips: [
      'Upper back rests on bench; bar padded across hip crease.',
      'Drive through heels; squeeze glutes hard at the top.',
      'Chin tucked — don\'t hyperextend the neck.',
      'Full hip extension at the top; hold 1s for max contraction.',
    ],
  },
  {
    name: 'Calf Raise', muscle: 'legs', diff: 'easy', icon: '👟', bg: '#121510',
    sets: '4', reps: '15–25', rest: '45s',
    muscles: ['Gastrocnemius', 'Soleus'],
    tips: [
      'Full range of motion — deep stretch at the bottom.',
      'Pause 1s at the top; calves respond well to peak contraction.',
      'Straight leg = gastrocnemius; bent knee = soleus.',
      'Calves are stubborn — high volume and frequency works best.',
    ],
  },
  {
    name: 'Skull Crusher', muscle: 'arms', diff: 'medium', icon: '💀', bg: '#121018',
    sets: '3–4', reps: '10–12', rest: '60–90s',
    muscles: ['Triceps Long Head', 'Triceps Lateral Head'],
    tips: [
      'Lower bar to forehead — elbows stay pointed at the ceiling.',
      'Keep upper arms perpendicular to the floor throughout.',
      'Use an EZ-bar to reduce wrist strain.',
      'Superset with close-grip bench for a brutal tricep finisher.',
    ],
  },
  {
    name: 'Cable Fly', muscle: 'chest', diff: 'easy', icon: '🪢', bg: '#1a1210',
    sets: '3', reps: '12–15', rest: '60s',
    muscles: ['Pectorals', 'Anterior Deltoid'],
    tips: [
      'Slight bend in elbows — maintain it throughout.',
      'Think "hugging a tree"; arc the hands together.',
      'Cables keep tension at the peak — squeeze hard at the centre.',
      'Adjust pulley height: high = lower chest, low = upper chest.',
    ],
  },
  {
    name: 'Crunch', muscle: 'core', diff: 'easy', icon: '🔥', bg: '#101510',
    sets: '3', reps: '15–25', rest: '45s',
    muscles: ['Rectus Abdominis', 'Obliques'],
    tips: [
      'Curl the ribcage toward the pelvis — not a sit-up.',
      'Hands lightly behind head; don\'t pull on the neck.',
      'Exhale fully at the top for maximum contraction.',
      'Slow and controlled beats fast and sloppy every time.',
    ],
  },
];

/* ── Helpers ────────────────────────────────────────────────── */
const DIFF_CLASS: Record<string, string> = { easy: 'diff-easy', medium: 'diff-medium', hard: 'diff-hard' };
const DIFF_LABEL: Record<string, string> = { easy: 'Beginner', medium: 'Intermediate', hard: 'Advanced' };
const MUSCLE_COLOR: Record<string, string> = {
  chest: 'var(--neon)', back: 'var(--orange)', legs: '#8090ff',
  shoulders: '#ffc832', arms: '#4ade80', core: '#f472b6',
};

/* ── Modal ──────────────────────────────────────────────────── */
function ExerciseModal({ ex, onClose }: { ex: Exercise; onClose: () => void }) {
  const router = useRouter();
  const [logging, setLogging] = useState(false);
  const [logged, setLogged] = useState(false);
  const accent = MUSCLE_COLOR[ex.muscle] ?? 'var(--neon)';

  // Default sets/reps from recommendation (take the first number of each range)
  const defaultSets = ex.sets.split('–')[0];
  const defaultReps = ex.reps.split('–')[0];

  const handleLog = async () => {
    setLogging(true);
    await addWorkout({
      exercise: ex.name,
      sets: defaultSets,
      reps: defaultReps,
      weight: '',
      date: new Date().toLocaleDateString(),
    });
    window.dispatchEvent(new CustomEvent('workoutUpdated'));
    window.dispatchEvent(new CustomEvent('showToast', { detail: `✅ ${ex.name} logged!` }));
    setLogging(false);
    setLogged(true);
  };

  const handleLogAndGo = async () => {
    await handleLog();
    onClose();
    router.push('/progress#log');
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(0,0,0,.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', backdropFilter: 'blur(6px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: 'var(--card)', border: `1px solid ${accent}33`, borderRadius: '12px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', animation: 'modalIn .2s var(--ease-out)' }}>

        {/* Hero */}
        <div style={{ background: ex.bg, padding: '40px 36px 32px', borderRadius: '12px 12px 0 0', position: 'relative' }}>
          <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '20px', background: 'none', color: 'var(--muted)', fontSize: '22px', lineHeight: 1 }}>✕</button>
          <div style={{ fontSize: '52px', marginBottom: '16px' }}>{ex.icon}</div>
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: accent, marginBottom: '6px' }}>{ex.muscle}</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px,5vw,52px)', textTransform: 'uppercase', lineHeight: 1, color: 'var(--white)', marginBottom: '16px' }}>{ex.name}</h2>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="tag">{ex.muscle}</span>
            <span className={`tag ${DIFF_CLASS[ex.diff]}`}>{DIFF_LABEL[ex.diff]}</span>
            {ex.muscles.map(m => <span key={m} style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', letterSpacing: '1px', textTransform: 'uppercase', padding: '3px 8px', borderRadius: '2px', background: 'rgba(255,255,255,.05)', color: 'var(--muted)' }}>{m}</span>)}
          </div>
        </div>

        <div style={{ padding: '32px 36px' }}>

          {/* Prescription */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px', marginBottom: '32px' }}>
            {[
              { label: 'Sets', val: ex.sets },
              { label: 'Reps', val: ex.reps },
              { label: 'Rest', val: ex.rest },
            ].map(({ label, val }) => (
              <div key={label} style={{ background: 'rgba(255,255,255,.04)', border: '1px solid var(--border)', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', color: accent, lineHeight: 1, marginBottom: '4px' }}>{val}</div>
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Form tips */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--white)', marginBottom: '16px' }}>Form Tips</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {ex.tips.map((tip, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '18px', color: accent, lineHeight: 1.4, minWidth: '20px' }}>{i + 1}</span>
                  <span style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: 1.7 }}>{tip}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Log it */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '24px' }}>
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '12px' }}>
              Quick log — {defaultSets} sets × {defaultReps} reps
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                className="log-btn"
                onClick={handleLog}
                disabled={logging || logged}
                style={{ flex: 1, minWidth: '140px', justifyContent: 'center', display: 'flex', opacity: logged ? .6 : 1 }}
              >
                {logged ? '✓ Logged' : logging ? 'Logging…' : '+ Log It'}
              </button>
              <button
                className="btn-ghost"
                onClick={handleLogAndGo}
                disabled={logging}
                style={{ flex: 1, minWidth: '140px', justifyContent: 'center' }}
              >
                Log & View Progress →
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────── */
export default function Library() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selected, setSelected] = useState<Exercise | null>(null);

  const filtered = activeFilter === 'all'
    ? EXERCISES
    : EXERCISES.filter(e => e.muscle === activeFilter || e.diff === activeFilter);

  return (
    <>
      <section id="library" className="section" style={{ background: 'var(--dark)' }}>
        <div className="container">
          <div className="reveal">
            <div className="section-label">Exercise Library</div>
            <h2 className="section-title">Every <span className="neon">Move</span><br />Explained</h2>
            <p className="section-sub">Click any exercise for form tips, set/rep recommendations, and a one-tap log shortcut.</p>
          </div>

          <div className="filter-bar reveal reveal-delay-1">
            {[
              { key: 'all',       label: 'All Muscles' },
              { key: 'chest',     label: 'Chest' },
              { key: 'back',      label: 'Back' },
              { key: 'legs',      label: 'Legs' },
              { key: 'shoulders', label: 'Shoulders' },
              { key: 'arms',      label: 'Arms' },
              { key: 'core',      label: 'Core' },
            ].map(f => (
              <button key={f.key} className={`filter-btn${activeFilter === f.key ? ' active' : ''}`} onClick={() => setActiveFilter(f.key)}>{f.label}</button>
            ))}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
              {[
                { key: 'easy',   label: 'Beginner' },
                { key: 'medium', label: 'Intermediate' },
                { key: 'hard',   label: 'Advanced' },
              ].map(f => (
                <button key={f.key} className={`filter-btn${activeFilter === f.key ? ' active' : ''}`} onClick={() => setActiveFilter(f.key)}>{f.label}</button>
              ))}
            </div>
          </div>

          <div className="grid-4 reveal reveal-delay-2">
            {filtered.length === 0 ? (
              <div style={{ gridColumn: '1/-1' }} className="empty-state">
                <div className="empty-icon">🔍</div>
                <div className="empty-title">No exercises found</div>
                <div className="empty-sub">Try a different filter</div>
              </div>
            ) : filtered.map(ex => (
              <div
                key={ex.name}
                className="ex-card"
                onClick={() => setSelected(ex)}
                style={{ cursor: 'pointer' }}
              >
                <div className="ex-thumb" style={{ background: ex.bg, fontSize: '52px' }}>
                  {ex.icon}
                </div>
                <div className="ex-body">
                  <div className="ex-name">{ex.name}</div>
                  <div className="ex-muscle">{ex.muscle.charAt(0).toUpperCase() + ex.muscle.slice(1)}</div>
                  <div className="ex-tags">
                    <span className="tag">{ex.muscle}</span>
                    <span className={`tag ${DIFF_CLASS[ex.diff]}`}>{ex.diff}</span>
                  </div>
                  <div style={{ marginTop: '12px', fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '1px', color: 'var(--muted)', textTransform: 'uppercase' }}>
                    {ex.sets} sets · {ex.reps} reps
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {selected && <ExerciseModal ex={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
