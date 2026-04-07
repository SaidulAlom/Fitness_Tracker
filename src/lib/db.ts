import { getInsforge } from './insforge';

export interface Workout {
  id: string;
  exercise: string;
  sets: string;
  reps: string;
  weight: string;
  date: string;
}

export interface ChallengeRow {
  key: string;
  value: number;
}

/* ── Auth helper ─────────────────────────────────────────── */
async function getUser() {
  const { data } = await getInsforge().auth.getCurrentUser();
  return data?.user ?? null;
}

/* ── Workout validation ─────────────────────────────────── */
function validateWorkout(w: Omit<Workout, 'id'>): string | null {
  if (!w.exercise || typeof w.exercise !== 'string' || w.exercise.trim().length === 0 || w.exercise.length > 100)
    return 'Invalid exercise name';
  if (!w.date || !/^\d{4}-\d{2}-\d{2}$/.test(w.date))
    return 'Invalid date';
  const sets = Number(w.sets), reps = Number(w.reps), weight = Number(w.weight);
  if (!Number.isInteger(sets) || sets < 1 || sets > 100) return 'Invalid sets';
  if (!Number.isInteger(reps) || reps < 1 || reps > 10000) return 'Invalid reps';
  if (isNaN(weight) || weight < 0 || weight > 10000) return 'Invalid weight';
  return null;
}

/* ── Workouts ────────────────────────────────────────────── */
export async function fetchWorkouts(): Promise<Workout[]> {
  const user = await getUser();
  if (!user) {
    try { return JSON.parse(localStorage.getItem('forgefit_workouts') || '[]'); } catch { return []; }
  }
  const { data, error } = await getInsforge().database
    .from('workouts')
    .select('id, exercise, sets, reps, weight, date')
    .order('created_at', { ascending: true });
  if (error) return [];
  return (data as Workout[]) ?? [];
}

export async function addWorkout(w: Omit<Workout, 'id'>): Promise<Workout | null> {
  const err = validateWorkout(w);
  if (err) throw new Error(err);
  const user = await getUser();
  if (!user) {
    const list = await fetchWorkouts();
    const entry = { ...w, id: String(Date.now()) };
    localStorage.setItem('forgefit_workouts', JSON.stringify([...list, entry]));
    return entry;
  }
  const { data, error } = await getInsforge().database
    .from('workouts')
    .insert([{ ...w, user_id: user.id }])
    .select('id, exercise, sets, reps, weight, date');
  if (error || !data?.[0]) return null;
  return data[0] as Workout;
}

export async function deleteWorkout(id: string): Promise<void> {
  const user = await getUser();
  if (!user) {
    const list = await fetchWorkouts();
    localStorage.setItem('forgefit_workouts', JSON.stringify(list.filter(w => w.id !== id)));
    return;
  }
  await getInsforge().database.from('workouts').delete().eq('id', id);
}

export async function clearWorkouts(): Promise<void> {
  const user = await getUser();
  if (!user) { localStorage.removeItem('forgefit_workouts'); return; }
  await getInsforge().database.from('workouts').delete().eq('user_id', user.id);
}

export async function addWorkoutsBulk(entries: Omit<Workout, 'id'>[]): Promise<Workout[]> {
  for (const e of entries) {
    const err = validateWorkout(e);
    if (err) throw new Error(err);
  }
  const user = await getUser();
  if (!user) {
    const list = await fetchWorkouts();
    const newEntries = entries.map((e, i) => ({ ...e, id: String(Date.now() + i) }));
    localStorage.setItem('forgefit_workouts', JSON.stringify([...list, ...newEntries]));
    return newEntries;
  }
  const { data, error } = await getInsforge().database
    .from('workouts')
    .insert(entries.map(e => ({ ...e, user_id: user.id })))
    .select('id, exercise, sets, reps, weight, date');
  if (error || !data) return [];
  return data as Workout[];
}

/* ── Custom Plans ───────────────────────────────────────────── */
export interface PlanExercise {
  exercise: string;
  sets: number;
  reps: string;
  weight: string;
}

export interface CustomPlan {
  id: string;
  name: string;
  icon: string;
  description: string;
  exercises: PlanExercise[];
}

export async function fetchCustomPlans(): Promise<CustomPlan[]> {
  const user = await getUser();
  if (!user) {
    try { return JSON.parse(localStorage.getItem('forgefit_custom_plans') || '[]'); } catch { return []; }
  }
  const { data, error } = await getInsforge().database
    .from('custom_plans')
    .select('id, name, icon, description, exercises')
    .order('created_at', { ascending: true });
  if (error) return [];
  return (data as CustomPlan[]) ?? [];
}

export async function saveCustomPlan(plan: Omit<CustomPlan, 'id'>): Promise<CustomPlan | null> {
  const user = await getUser();
  if (!user) {
    const list = await fetchCustomPlans();
    const entry = { ...plan, id: String(Date.now()) };
    localStorage.setItem('forgefit_custom_plans', JSON.stringify([...list, entry]));
    return entry;
  }
  const { data, error } = await getInsforge().database
    .from('custom_plans')
    .insert([{ ...plan, user_id: user.id }])
    .select('id, name, icon, description, exercises');
  if (error || !data?.[0]) return null;
  return data[0] as CustomPlan;
}

export async function deleteCustomPlan(id: string): Promise<void> {
  const user = await getUser();
  if (!user) {
    const list = await fetchCustomPlans();
    localStorage.setItem('forgefit_custom_plans', JSON.stringify(list.filter(p => p.id !== id)));
    return;
  }
  await getInsforge().database.from('custom_plans').delete().eq('id', id);
}

/* ── Body Measurements ──────────────────────────────────── */
export interface BodyEntry {
  id: string;
  date: string;
  weight: string;
  body_fat: string;
  chest: string;
  waist: string;
  hips: string;
}

export async function fetchBodyEntries(): Promise<BodyEntry[]> {
  const user = await getUser();
  if (!user) {
    try { return JSON.parse(localStorage.getItem('forgefit_body') || '[]'); } catch { return []; }
  }
  const { data, error } = await getInsforge().database
    .from('body_entries')
    .select('id, date, weight, body_fat, chest, waist, hips')
    .order('date', { ascending: true });
  if (error) return [];
  return (data as BodyEntry[]) ?? [];
}

export async function addBodyEntry(e: Omit<BodyEntry, 'id'>): Promise<BodyEntry | null> {
  const user = await getUser();
  if (!user) {
    const list = await fetchBodyEntries();
    const entry = { ...e, id: String(Date.now()) };
    localStorage.setItem('forgefit_body', JSON.stringify([...list, entry]));
    return entry;
  }
  const { data, error } = await getInsforge().database
    .from('body_entries')
    .insert([{ ...e, user_id: user.id }])
    .select('id, date, weight, body_fat, chest, waist, hips');
  if (error || !data?.[0]) return null;
  return data[0] as BodyEntry;
}

export async function deleteBodyEntry(id: string): Promise<void> {
  const user = await getUser();
  if (!user) {
    const list = await fetchBodyEntries();
    localStorage.setItem('forgefit_body', JSON.stringify(list.filter(e => e.id !== id)));
    return;
  }
  await getInsforge().database.from('body_entries').delete().eq('id', id);
}

/* ── Meals ──────────────────────────────────────────────── */
export interface Meal {
  id: string;
  date: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export async function fetchMeals(date?: string): Promise<Meal[]> {
  const user = await getUser();
  if (!user) {
    try {
      const all: Meal[] = JSON.parse(localStorage.getItem('forgefit_meals') || '[]');
      return date ? all.filter(m => m.date === date) : all;
    } catch { return []; }
  }
  const base = getInsforge().database
    .from('meals')
    .select('id, date, name, calories, protein, carbs, fat')
    .order('created_at', { ascending: true });
  const { data, error } = await (date ? (base as ReturnType<typeof base.eq>).eq('date', date) : base);
  if (error) return [];
  return (data as Meal[]) ?? [];
}

export async function addMeal(m: Omit<Meal, 'id'>): Promise<Meal | null> {
  const user = await getUser();
  if (!user) {
    const all: Meal[] = JSON.parse(localStorage.getItem('forgefit_meals') || '[]');
    const entry = { ...m, id: String(Date.now()) };
    localStorage.setItem('forgefit_meals', JSON.stringify([...all, entry]));
    return entry;
  }
  const { data, error } = await getInsforge().database
    .from('meals')
    .insert([{ ...m, user_id: user.id }])
    .select('id, date, name, calories, protein, carbs, fat');
  if (error || !data?.[0]) return null;
  return data[0] as Meal;
}

export async function deleteMeal(id: string): Promise<void> {
  const user = await getUser();
  if (!user) {
    const all: Meal[] = JSON.parse(localStorage.getItem('forgefit_meals') || '[]');
    localStorage.setItem('forgefit_meals', JSON.stringify(all.filter(m => m.id !== id)));
    return;
  }
  await getInsforge().database.from('meals').delete().eq('id', id);
}

/* ── Personal Records ───────────────────────────────────── */
export interface PR {
  exercise: string;
  weight: number;
  reps: string;
  date: string;
  isNew?: boolean;
}

export function computePRs(workouts: Workout[]): PR[] {
  const map = new Map<string, PR>();
  for (const w of workouts) {
    const kg = parseFloat(w.weight);
    if (!w.exercise || isNaN(kg) || kg <= 0) continue;
    const key = w.exercise.toLowerCase().trim();
    const existing = map.get(key);
    if (!existing || kg > existing.weight) {
      map.set(key, { exercise: w.exercise, weight: kg, reps: w.reps, date: w.date });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.exercise.localeCompare(b.exercise));
}

/* ── Challenges ──────────────────────────────────────────── */
export async function fetchChallenges(): Promise<Record<string, number>> {
  const user = await getUser();
  if (!user) {
    try { return JSON.parse(localStorage.getItem('forgefit_challenges') || '{}'); } catch { return {}; }
  }
  const { data, error } = await getInsforge().database
    .from('challenges')
    .select('key, value');
  if (error || !data) return {};
  return Object.fromEntries((data as ChallengeRow[]).map(r => [r.key, r.value]));
}

export async function upsertChallenge(key: string, value: number): Promise<void> {
  const user = await getUser();
  if (!user) {
    const current = await fetchChallenges();
    localStorage.setItem('forgefit_challenges', JSON.stringify({ ...current, [key]: value }));
    return;
  }
  await getInsforge().database
    .from('challenges')
    .upsert([{ user_id: user.id, key, value, updated_at: new Date().toISOString() }], { onConflict: 'user_id,key' } as any);
}
