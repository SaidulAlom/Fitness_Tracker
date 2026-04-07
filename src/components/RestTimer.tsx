"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const DEFAULT_DURATIONS: Record<string, number> = {
  "Bench Press": 120, "Incline Press": 120, "Deadlift": 180, "Squat": 180,
  "Leg Press": 120, "Pull-Up": 90, "Barbell Row": 120, "Overhead Press": 120,
  "Lateral Raise": 60, "Bicep Curl": 60, "Tricep Dip": 60, "Skull Crusher": 60,
  "Lunge": 90, "Hip Thrust": 90, "Calf Raise": 60, "Face Pull": 60,
  "Cable Fly": 60, "Plank": 60, "Russian Twist": 60, "Crunch": 60,
};
const FALLBACK = 90;

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start(); osc.stop(ctx.currentTime + 0.4);
  } catch { /* ignore */ }
}

interface Props {
  exercise: string;
  onClose: () => void;
}

export default function RestTimer({ exercise, onClose }: Props) {
  const suggested = DEFAULT_DURATIONS[exercise] ?? FALLBACK;
  const [total, setTotal] = useState(suggested);
  const [remaining, setRemaining] = useState(suggested);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [editing, setEditing] = useState(false);
  const [inputVal, setInputVal] = useState(String(suggested));
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clear = () => { if (intervalRef.current) clearInterval(intervalRef.current); };

  const start = useCallback(() => {
    if (done) return;
    setRunning(true);
  }, [done]);

  const pause = () => setRunning(false);

  const reset = () => {
    clear();
    setRunning(false);
    setDone(false);
    setRemaining(total);
  };

  useEffect(() => {
    if (!running) { clear(); return; }
    intervalRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          clearInterval(intervalRef.current!);
          setRunning(false);
          setDone(true);
          beep();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return clear;
  }, [running]);

  const applyEdit = () => {
    const v = Math.max(5, Math.min(600, parseInt(inputVal) || suggested));
    setTotal(v);
    setRemaining(v);
    setRunning(false);
    setDone(false);
    setEditing(false);
    setInputVal(String(v));
  };

  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const progress = total > 0 ? remaining / total : 0;
  const dash = circ * progress;

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="rest-timer-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="rest-timer-widget">
        <button className="rest-timer-close" onClick={onClose} title="Close">✕</button>

        <div className="rest-timer-label">Rest Timer</div>
        <div className="rest-timer-exercise">{exercise || "Exercise"}</div>

        {/* SVG ring */}
        <div className="rest-timer-ring-wrap">
          <svg width="140" height="140" viewBox="0 0 140 140">
            <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="8" />
            <circle
              cx="70" cy="70" r={radius} fill="none"
              stroke={done ? "var(--orange)" : "var(--neon)"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${circ}`}
              strokeDashoffset={0}
              transform="rotate(-90 70 70)"
              style={{ transition: running ? "stroke-dasharray .9s linear" : "none" }}
            />
          </svg>
          <div className="rest-timer-time" style={{ color: done ? "var(--orange)" : "var(--neon)" }}>
            {done ? "Done!" : fmt(remaining)}
          </div>
        </div>

        {/* Duration editor */}
        <div className="rest-timer-duration-row">
          {editing ? (
            <>
              <input
                className="rest-timer-input"
                type="number" min="5" max="600"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                onKeyDown={e => e.key === "Enter" && applyEdit()}
                autoFocus
              />
              <span className="rest-timer-unit">sec</span>
              <button className="rest-timer-set-btn" onClick={applyEdit}>Set</button>
            </>
          ) : (
            <button className="rest-timer-edit-btn" onClick={() => { setEditing(true); setInputVal(String(total)); }}>
              ⏱ {total}s
            </button>
          )}
        </div>

        {/* Quick presets */}
        <div className="rest-timer-presets">
          {[30, 60, 90, 120, 180].map(s => (
            <button
              key={s}
              className={`rest-timer-preset${total === s ? " active" : ""}`}
              onClick={() => { setTotal(s); setRemaining(s); setRunning(false); setDone(false); setInputVal(String(s)); }}
            >{s}s</button>
          ))}
        </div>

        {/* Controls */}
        <div className="rest-timer-controls">
          {!running && !done && (
            <button className="rest-timer-btn primary" onClick={start}>▶ Start</button>
          )}
          {running && (
            <button className="rest-timer-btn ghost" onClick={pause}>⏸ Pause</button>
          )}
          <button className="rest-timer-btn ghost" onClick={reset}>↺ Reset</button>
        </div>
      </div>
    </div>
  );
}
