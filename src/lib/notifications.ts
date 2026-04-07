"use client";

import { useEffect, useState, useCallback } from 'react';
import { fetchWorkouts, fetchMeals, fetchChallenges, computePRs } from '@/lib/db';
import { registerServiceWorker, sendPushNotification } from '@/lib/push';

export interface AppNotification {
  id: string;
  type: 'pr' | 'streak' | 'calories' | 'challenge' | 'warning' | 'info';
  title: string;
  body: string;
  time: number; // Date.now()
  read: boolean;
}

const STORAGE_KEY = 'forgefit_notifications';
const today = () => new Date().toISOString().slice(0, 10);

function load(): AppNotification[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}

function save(notifs: AppNotification[]) {
  // keep latest 50
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs.slice(0, 50)));
}

function push(notifs: AppNotification[], n: Omit<AppNotification, 'read'>): AppNotification[] {
  // deduplicate by id
  if (notifs.find(x => x.id === n.id)) return notifs;
  // fire device notification for new entries
  sendPushNotification(n.id, n.title, n.body);
  return [{ ...n, read: false }, ...notifs];
}

export function useNotifications() {
  const [notifs, setNotifs] = useState<AppNotification[]>([]);

  const refresh = useCallback(async () => {
    const [workouts, meals, challenges] = await Promise.all([
      fetchWorkouts(),
      fetchMeals(today()),
      fetchChallenges(),
    ]);

    let current = load();
    const todayStr = today();

    // ── Streak milestones ──────────────────────────────────────
    const days = new Set<string>();
    for (const w of workouts) {
      const d = new Date(w.date);
      if (!isNaN(d.getTime())) days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    }
    let streak = 0;
    const cursor = new Date(); cursor.setHours(0, 0, 0, 0);
    while (true) {
      const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
      if (!days.has(key)) { if (streak === 0) { cursor.setDate(cursor.getDate() - 1); continue; } break; }
      streak++; cursor.setDate(cursor.getDate() - 1);
    }
    for (const milestone of [3, 7, 14, 30, 60, 100]) {
      if (streak === milestone) {
        current = push(current, {
          id: `streak-${milestone}-${todayStr}`,
          type: 'streak',
          title: `🔥 ${milestone}-Day Streak!`,
          body: `You've trained ${milestone} days in a row. Incredible consistency!`,
          time: Date.now(),
        });
      }
    }

    // ── New PRs ────────────────────────────────────────────────
    const prs = computePRs(workouts);
    for (const pr of prs) {
      if (pr.date === todayStr) {
        current = push(current, {
          id: `pr-${pr.exercise.toLowerCase()}-${todayStr}`,
          type: 'pr',
          title: `🏆 New PR: ${pr.exercise}`,
          body: `You lifted ${pr.weight}kg${pr.reps ? ` for ${pr.reps} reps` : ''} — a personal best!`,
          time: Date.now(),
        });
      }
    }

    // ── Calorie goal ───────────────────────────────────────────
    const totalCals = meals.reduce((s, m) => s + m.calories, 0);
    if (totalCals >= 2500) {
      current = push(current, {
        id: `cals-goal-${todayStr}`,
        type: 'calories',
        title: '🥗 Calorie Goal Reached',
        body: `You've hit your 2,500 kcal target for today. Great fuelling!`,
        time: Date.now(),
      });
    }

    // ── Challenge milestones ───────────────────────────────────
    const d7 = challenges['7'] || 0;
    const d30 = challenges['30'] || 0;
    if (d7 > 0) {
      current = push(current, {
        id: `challenge-7-day${d7}-${todayStr}`,
        type: 'challenge',
        title: `🎯 7-Day Challenge: Day ${d7}`,
        body: d7 >= 7 ? 'Challenge complete! You finished all 7 days!' : `${7 - d7} day${7 - d7 > 1 ? 's' : ''} to go. Keep the chain alive!`,
        time: Date.now(),
      });
    }
    if (d30 > 0) {
      current = push(current, {
        id: `challenge-30-day${d30}-${todayStr}`,
        type: 'challenge',
        title: `🎯 30-Day Challenge: Day ${d30}`,
        body: d30 >= 30 ? 'Challenge complete! 30 days done!' : `${30 - d30} days remaining. Stay consistent!`,
        time: Date.now(),
      });
    }

    // ── No workout today reminder (after 6pm) ─────────────────
    const hour = new Date().getHours();
    const workedToday = workouts.some(w => w.date === todayStr);
    if (hour >= 18 && !workedToday) {
      current = push(current, {
        id: `no-workout-${todayStr}`,
        type: 'warning',
        title: '⚠️ No Workout Logged Today',
        body: "Don't break your streak — there's still time to train!",
        time: Date.now(),
      });
    }

    save(current);
    setNotifs(current);
  }, []);

  useEffect(() => {
    setNotifs(load());
    registerServiceWorker();
    refresh();
    window.addEventListener('workoutUpdated', refresh);
    window.addEventListener('prUpdated', refresh);
    return () => {
      window.removeEventListener('workoutUpdated', refresh);
      window.removeEventListener('prUpdated', refresh);
    };
  }, [refresh]);

  const markAllRead = useCallback(() => {
    setNotifs(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      save(updated);
      return updated;
    });
  }, []);

  const dismiss = useCallback((id: string) => {
    setNotifs(prev => {
      const updated = prev.filter(n => n.id !== id);
      save(updated);
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => {
    save([]);
    setNotifs([]);
  }, []);

  return { notifs, unread: notifs.filter(n => !n.read).length, markAllRead, dismiss, clearAll };
}
