// All the rules of a plan: who may fast, when to eat, what to eat, what to tick. No UI and no phone APIs here, so it can be tested alone.

import { tooLight, type Body, type Weights } from './body';
import type { Prayers, Reading, Reads } from './faith';
import type { Made } from './made';
export type Why = 'faith' | 'health' | 'both';
export type Sched = 'omad' | 'two' | 'ten' | 'twelve';
export type Style = 'keto' | 'med' | 'plant' | 'any';
export type Plan = {
  mode?: 'fast' | 'habits' | ''; // habits: no fast, just the daily goals. A plan from before this existed is a fast.
  why: Why | ''; flags: string[]; cleared: boolean; asked: boolean; days: number; start: string; sched: Sched | ''; open: string; style: Style | '';
  likes: string[]; avoid: string[]; caf: 'keep' | 'taper' | 'none' | ''; cut: string; habits: string[]; own: string[]; give: string[]; body?: Body | null;
};
export type DayLog = { h?: Record<string, boolean>; stop?: boolean; note?: string; pj?: string; bj?: string; feel?: number }; // note, pj, bj and feel: see reflect.ts
export type Reminders = { on: boolean; pray: boolean; prayT: string; caf: boolean; open: boolean; close: boolean; check: boolean; checkT: string };
export type State = { v: 1; plan: Plan | null; log: Record<string, DayLog>; swap: Record<string, number>; shop: Record<string, boolean>; weights: Weights; made: Made; prayers: Prayers; reads: Reads; reading: Reading | null; bible: string; rem: Reminders };

export const blank = (): State => ({ v: 1, plan: null, log: {}, swap: {}, shop: {}, weights: {}, made: {}, prayers: {}, reads: {}, reading: null, bible: '111', rem: { on: false, pray: true, prayT: '07:00', caf: true, open: true, close: true, check: true, checkT: '20:30' } });

/* ---- dates: a day is "2027-01-04" in the phone's own calendar ---- */
export const iso = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const dayDate = (s: string, minutes = 0) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 0, minutes); };
export const add = (s: string, n: number) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
export const diff = (a: string, b: string) => { const u = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }; return u(b) - u(a); };
export const fmt = (s: string, o: Intl.DateTimeFormatOptions) => dayDate(s).toLocaleDateString(undefined, o);
export const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const hm = (m: number) => { const x = Math.max(0, Math.min(1439, m)); return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
export const clock = (m: number) => new Date(2000, 0, 1, 0, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
export const span = (ms: number) => { const m = Math.max(0, Math.ceil(ms / 60000)), h = Math.floor(m / 60); return h ? `${h}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };

/* ---- choices ---- */
export const WHY: [Why, string, string][] = [['faith', 'Prayer and faith', 'Set time apart from food for prayer'], ['health', 'Health and energy', 'Build steadier eating habits'], ['both', 'Both', 'Prayer first, with better habits alongside']];
// "stop" rules out a food fast. "ask" needs a clinician's yes first.
export const FLAGS: [string, string, 'stop' | 'ask'][] = [
  ['minor', 'I am under 18', 'stop'], ['preg', 'Pregnant or breastfeeding', 'stop'], ['ed', 'An eating disorder, now or in the past', 'stop'], ['under', 'Underweight, or losing weight without trying', 'stop'],
  ['dm', 'Diabetes, or any medicine that lowers blood sugar', 'ask'], ['meds', 'Blood pressure, heart, lithium or other daily medicine', 'ask'], ['organ', 'Kidney, liver, pancreas or gallbladder disease, or gout', 'ask']];
export const SCHED: Record<Sched, { n: string; d: string; len: number; open: string; meals: number }> = {
  omad: { n: 'One meal a day', d: 'One long evening meal, about 2 hours', len: 120, open: '17:30', meals: 1 },
  two: { n: 'Two meals', d: 'An 8-hour eating window', len: 480, open: '12:00', meals: 2 },
  ten: { n: '10-hour window', d: 'A gentler start, usually two or three meals', len: 600, open: '09:00', meals: 2 },
  twelve: { n: '12-hour overnight fast', d: 'Three meals, no late snacks', len: 720, open: '07:00', meals: 3 } };
export const STYLE: Record<Style, { n: string; d: string }> = { keto: { n: 'Keto', d: 'Very low carb, about 20 to 30 g net a day' }, med: { n: 'Mediterranean', d: 'Fish, beans, vegetables, olive oil' }, plant: { n: 'Plants only', d: 'Similar to a Daniel fast' }, any: { n: 'Balanced', d: 'No food rules, just solid meals' } };
export const PROT: Record<string, string> = { beef: 'Beef', poultry: 'Chicken and turkey', pork: 'Pork', fish: 'Fish', shell: 'Shrimp', eggs: 'Eggs', beans: 'Beans and lentils', tofu: 'Tofu' };
export const ALLERGY: Record<string, string> = { d: 'Dairy', e: 'Egg', f: 'Fish', s: 'Shellfish', n: 'Nuts', y: 'Soy', g: 'Gluten', t: 'Sesame' };
export const HABITS: Record<string, string> = { pray: 'Pray', water: 'Drink water through the day', read: 'Read scripture or a book', walk: 'Take an easy walk', journal: 'Write a few lines', sleep: 'In bed on time' };
const SHORT: Record<string, string> = { pray: 'Pray', water: 'Water', read: 'Read', walk: 'Walk', journal: 'Write', sleep: 'Bed on time', caf: 'Caffeine done', ate: 'Full meal', give: 'Set aside' };
export const GIVE = ['Social media', 'TV and streaming', 'Video games', 'Online shopping', 'Music and podcasts'];

export type Meal = { n: string; s: string[]; p: string; a: string[]; i: string[]; h: string };
// name | styles | protein | allergens | ingredients | how
export const MEALS: Meal[] = `Taco bowl|k|beef||Ground beef,Cauliflower rice,Salsa,Avocado,Lettuce|Brown the beef with cumin and chili, then pile it over cauliflower rice.
Sheet-pan chicken thighs|k m|poultry||Chicken thighs,Broccoli,Olive oil,Lemon|Roast at 425°F until the chicken reaches 165°F, about 35 minutes.
Unstuffed pepper skillet|k|beef||Ground beef,Bell peppers,Onion,Tomato sauce|Brown the beef, add peppers and a little sauce, simmer 15 minutes.
Bunless burgers and slaw|k|beef|e|Ground beef,Cabbage,Mayonnaise,Pickles|Grill to 160°F and serve with slaw.
Salmon and asparagus|k m|fish|f|Salmon,Asparagus,Olive oil,Lemon|Roast together at 400°F for 12 to 15 minutes.
Flank steak and salad|k|beef||Flank steak,Salad greens,Cucumber,Olive oil|Sear, rest 10 minutes, and slice against the grain.
Pot roast with radishes|k|beef||Chuck roast,Radishes,Carrots,Beef broth|Slow cook 8 hours. Check the broth label.
Pork chops and green beans|k|pork||Pork chops,Green beans,Garlic,Olive oil|Sear to 145°F and rest 3 minutes.
Sausage and cabbage skillet|k|pork||Pork sausage,Cabbage,Onion|Cook the sausage to 160°F, then the cabbage in the same pan.
Garlic shrimp and zucchini|k m|shell|s|Shrimp,Zucchini,Garlic,Olive oil|Cook the shrimp 2 minutes a side, then the zucchini.
Vegetable frittata|k m|eggs|e d|Eggs,Spinach,Mushrooms,Feta|Start on the stove and finish at 375°F.
Egg roll in a bowl|k|pork|y t|Ground pork,Cabbage,Tamari,Sesame oil|Cook the pork to 160°F, toss in the cabbage, season.
Crispy tofu and broccoli|k p|tofu|y|Firm tofu,Broccoli,Garlic,Olive oil|Press the tofu, then roast at 425°F for 30 minutes.
Tofu coconut curry|k p|tofu|y|Firm tofu,Coconut milk,Spinach,Curry powder|Simmer everything 15 minutes.
Herb egg salad lettuce cups|k|eggs|e|Eggs,Mayonnaise,Celery,Lettuce|Boil 10 minutes, chop and mix.
Turkey meatballs and squash|k m|poultry|e|Ground turkey,Eggs,Spaghetti squash,Tomato sauce|Bake the meatballs to 165°F and serve over squash.
Chicken, rice and beans|b|poultry||Chicken breast,Brown rice,Black beans,Salsa|Cook the chicken to 165°F and build a bowl.
Beef and potato stew|b|beef||Stew beef,Potatoes,Carrots,Beef broth|Simmer 2 hours until tender. Check the broth label.
Pork tenderloin and sweet potato|b|pork||Pork tenderloin,Sweet potatoes,Green beans|Roast to 145°F and rest 3 minutes.
Fish tacos|b|fish|f|Cod,Corn tortillas,Cabbage,Lime|Pan-fry the cod and fill warm tortillas.
Shrimp and rice bowl|b|shell|s|Shrimp,Brown rice,Cucumber,Lime|Cook the shrimp 2 minutes a side.
Eggs, potatoes and greens|b|eggs|e|Eggs,Potatoes,Spinach,Onion|Crisp the potatoes first, then add eggs and greens.
Lentil soup|m p|beans||Lentils,Carrots,Celery,Canned tomatoes|Simmer 30 minutes, finish with olive oil.
Chickpea and cucumber salad|m p|beans||Chickpeas,Cucumber,Tomatoes,Olive oil|Toss with lemon and herbs.
White bean and kale skillet|m p|beans||White beans,Kale,Garlic,Olive oil|Wilt the kale, add beans, warm through.
Black bean chili|p b|beans||Black beans,Canned tomatoes,Bell peppers,Onion|Simmer 40 minutes with chili and cumin.
Chickpea coconut curry|p b|beans||Chickpeas,Coconut milk,Spinach,Brown rice|Simmer 20 minutes and serve over rice.
Tofu rice bowl|p b|tofu|y|Firm tofu,Brown rice,Broccoli,Lime|Roast the tofu until crisp.
Baked cod and tomatoes|m|fish|f|Cod,Tomatoes,Olives,Olive oil|Bake at 400°F for 12 to 15 minutes.
Chicken and chickpea tray bake|m|poultry||Chicken thighs,Chickpeas,Tomatoes,Lemon|Roast at 425°F until 165°F.`.split('\n').map(r => { const [n, s, p, a, i, h] = r.split('|'); return { n, s: s.split(' '), p, a: a ? a.split(' ') : [], i: i.split(','), h }; });

/* ---- the plan ---- */
export const newPlan = (now = new Date()): Plan => {
  const t = iso(now), first = iso(new Date(now.getFullYear(), now.getMonth() + 1, 1));
  return { mode: '', why: '', flags: [], cleared: false, asked: false, days: 21, start: diff(t, first) <= 14 ? first : add(t, 7), sched: '', open: '17:30', style: '', likes: [], avoid: [], caf: '', cut: '12:00', habits: ['water'], own: [], give: [] };
};
export const kind = (p: Plan): 'rest' | 'ask' | 'ok' => p.flags.some(x => FLAGS.find(r => r[0] === x)?.[2] === 'stop') ? 'rest' : p.flags.some(x => x !== 'none') ? 'ask' : 'ok';
export const limited = (p: Plan) => kind(p) === 'ask' && !p.cleared;
export const maxDays = (p: Plan) => kind(p) !== 'rest' && p.sched === 'omad' ? 30 : 40;
export const everyday = (p: Plan) => p.mode === 'habits';
export const isFood = (p: Plan) => kind(p) !== 'rest' && !everyday(p); // a fast from food
// Meals, portions and weight stay useful after a fast, for someone who chose a way of eating
export const eats = (p: Plan) => kind(p) !== 'rest' && (!everyday(p) || (!!p.style && p.likes.length > 0));
// Ends the fast and keeps the goals. One meal a day belongs to a fast, so meal ideas go to two.
export const toEveryday = (p: Plan, today: string): Plan => ({ ...p, mode: 'habits', start: today, sched: p.sched === 'omad' ? 'two' : p.sched });
export const toFast = (p: Plan, now = new Date()): Plan => { const n = newPlan(now); return { ...p, mode: 'fast', start: n.start, days: n.days }; };
export const windowOf = (p: Plan) => { const s = SCHED[(p.sched || 'twelve') as Sched], open = mins(p.open); return { open, len: s.len, close: open + s.len, meals: s.meals }; };
// An eating window never runs past midnight.
export const fitOpen = (p: Plan) => { const s = SCHED[(p.sched || 'twelve') as Sched]; return hm(Math.min(mins(p.open), 1439 - s.len)); };

export type Habit = { k: string; n: string; short: string };
export function habitsOf(p: Plan): Habit[] {
  const r: Habit[] = p.habits.filter(h => HABITS[h]).map(h => ({ k: h, n: HABITS[h], short: SHORT[h] }));
  p.own.forEach((t, i) => r.push({ k: 'own' + i, n: t, short: t }));
  if (everyday(p)) return p.caf === 'keep' && kind(p) !== 'rest' ? [...r, { k: 'caf', n: 'Caffeine finished by ' + clock(mins(p.cut)), short: SHORT.caf }] : r;
  if (!isFood(p)) return [{ k: 'give', n: 'Set aside: ' + (p.give.join(', ') || 'my choice'), short: SHORT.give }, ...r];
  if (p.caf === 'keep') r.push({ k: 'caf', n: 'Caffeine finished by ' + clock(mins(p.cut)), short: SHORT.caf });
  if (p.caf === 'taper') r.push({ k: 'caf', n: 'Follow my caffeine taper', short: 'Taper' });
  r.push({ k: 'ate', n: windowOf(p).meals > 1 ? 'Ate full meals' : 'Ate a full meal', short: windowOf(p).meals > 1 ? 'Full meals' : 'Full meal' });
  return r;
}
const KEY: Record<string, string> = { keto: 'k', med: 'm', plant: 'p' };
export const matching = (p: Plan) => MEALS.filter(m => (p.style === 'any' ? !m.s.includes('k') || m.s.length > 1 : m.s.includes(KEY[p.style])) && p.likes.includes(m.p) && !m.a.some(a => p.avoid.includes(a)));
export function mealsFor(s: State, date: string): (Meal & { id: string })[] {
  const p = s.plan!, l = matching(p), n = windowOf(p).meals, b = diff('2026-01-01', date) * n;
  if (!l.length) return [];
  return Array.from({ length: n }, (_, k) => { const id = date + '.' + k; return { ...l[(((b + k + (s.swap[id] || 0)) % l.length) + l.length) % l.length], id }; });
}
export const stage = (p: Plan, today: string): 'prep' | 'on' | 'done' => { if (everyday(p)) return 'on'; const i = diff(p.start, today); return i < 0 ? 'prep' : i < p.days ? 'on' : 'done'; };
export function rules(p: Plan): string[] {
  if (everyday(p)) return ['Three or four goals you’ll really do beat eight you won’t.', 'A missed day is only a missed day. Pick it up tomorrow.', 'Change your goals any time with Edit plan.'];
  if (!isFood(p)) return ['Eat and drink as you normally do.', 'When you reach for what you set aside, pause or pray instead.', 'A missed day is only a missed day. Pick it up tomorrow.'];
  const r = [windowOf(p).meals === 1 ? 'Stretch the meal over about 2 hours. Start small, then eat a full plate.' : 'Eat real meals in your window, not just snacks.', 'Put protein on the plate first, then vegetables, then fats.'];
  if (p.style === 'keto') r.push('Keep net carbs near 20 to 30 g.', p.flags.includes('none') ? 'Headache or fatigue early on often eases with fluids and salted broth.' : 'Ask your clinician before adding extra salt.');
  r.push('Drink water all day, more if you train or work hard.');
  if (p.caf === 'taper') r.push('Cut caffeine by about a quarter every two or three days.');
  if (p.caf === 'keep') r.push('Have water before caffeine. It hits harder on an empty stomach.');
  return r;
}
export const doneCount = (s: State, d: string) => { const h = s.log[d]?.h || {}; return habitsOf(s.plan!).filter(x => h[x.k]).length; };
export const level = (s: State, d: string) => { const n = doneCount(s, d), t = habitsOf(s.plan!).length; return !n ? 0 : n === t ? 3 : n * 2 >= t ? 2 : 1; };
// Days in a row with at least one goal ticked. Today counts once something is ticked, and does not break the streak before that.
export const streak = (s: State, today: string) => { let d = doneCount(s, today) ? today : add(today, -1), n = 0; while (doneCount(s, d)) { n++; d = add(d, -1); } return n; };
// The days that Progress looks at: the whole fast, or the last five weeks. past: the days that count, from the first one with anything ticked.
export function progressDays(s: State, today: string): { all: string[]; past: string[] } {
  const p = s.plan!;
  if (!everyday(p)) { const all = Array.from({ length: p.days }, (_, i) => add(p.start, i)); return { all, past: all.filter(d => d <= today) }; }
  const from = add(today, -dayDate(today).getDay() - 28), all = Array.from({ length: 35 }, (_, i) => add(from, i)), first = all.find(d => doneCount(s, d) > 0) || today;
  return { all, past: all.filter(d => d <= today && d >= first) };
}
export function groceries(s: State, from: string): [string, number][] {
  const c: Record<string, number> = {};
  for (let k = 0; k < 7; k++) mealsFor(s, add(from, k)).forEach(m => m.i.forEach(x => (c[x] = (c[x] || 0) + 1)));
  return Object.entries(c).sort((a, b) => a[0].localeCompare(b[0]));
}

/* ---- what is happening at one moment: the app's ring and the widget both read this ---- */
export type Moment = { phase: 'none' | 'prep' | 'fast' | 'eat' | 'paused' | 'done' | 'rest'; label: string; big: string; from: number; end: number; part: number; line: string; meal: string; day: number; total: number };
export function momentAt(s: State, at: Date): Moment {
  const p = s.plan, base = { from: 0, end: 0, line: '', meal: '', day: 0, total: p?.days || 0 };
  if (!p) return { ...base, phase: 'none', label: 'Steadfast', big: 'Set up', part: 0, line: 'Open the app to plan a fast' };
  const t = iso(at), i = diff(p.start, t), w = windowOf(p), now = at.getTime();
  if (everyday(p)) { const n = habitsOf(p).length, k = doneCount(s, t); return { ...base, total: 0, day: k, phase: 'rest', label: 'Goals today', big: `${k} of ${n}`, part: n ? k / n : 0, line: n && k === n ? 'All done' : 'Keep it going' }; }
  const day = Math.max(0, Math.min(p.days, i + 1)), mealName = (d: string) => mealsFor(s, d)[0]?.n || '', win = clock(w.open) + ' to ' + clock(w.close);
  if (i < 0) return { ...base, day, phase: 'prep', label: 'Until day 1', big: -i === 1 ? '1 day' : -i + ' days', part: Math.max(0.03, 1 + i / 14), line: 'Starts ' + fmt(p.start, { weekday: 'short', month: 'short', day: 'numeric' }) };
  const open = dayDate(t, w.open).getTime(), close = dayDate(t, w.close).getTime();
  if (i >= p.days || (i === p.days - 1 && isFood(p) && now >= close)) return { ...base, day, phase: 'done', label: 'Complete', big: p.days + ' days', part: 1, line: 'Well done' };
  if (!isFood(p)) return { ...base, day, phase: 'rest', label: 'Day', big: `${i + 1} of ${p.days}`, part: (i + 1) / p.days, line: p.give.join(', ') };
  if (tooLight(p.body, s.weights)) return { ...base, day, phase: 'paused', label: 'Fasting', big: 'On hold', part: 1, line: 'Eat regular meals' };
  if (s.log[t]?.stop) return { ...base, day, phase: 'paused', label: 'Today', big: 'Paused', part: 1, line: 'Fasting resumes tomorrow' };
  if (now >= open && now < close) return { ...base, day, phase: 'eat', label: 'Left to eat', big: '', from: open, end: close, part: (now - open) / (close - open), line: 'Until ' + clock(w.close), meal: mealName(t) };
  const before = now < open, end = before ? open : dayDate(add(t, 1), w.open).getTime(), from = before ? dayDate(add(t, -1), w.close).getTime() : close;
  return { ...base, day, phase: 'fast', label: 'Until you eat', big: '', from, end, part: (now - from) / (end - from), line: win, meal: mealName(before ? t : add(t, 1)) };
}

/* ---- widget timelines ---- */
export type CountdownProps = { phase: string; label: string; big: string; from: number; end: number; part: number; line: string; meal: string; day: number; total: number };
export type ChecklistProps = { day: string; title: string; items: { k: string; n: string }[]; done: Record<string, boolean>; base: Record<string, boolean> };
// iOS draws these ahead of time, so the widget stays right for the whole plan even if the app is never opened.
export function countdownEntries(s: State, now = new Date()): { date: Date; props: CountdownProps }[] {
  const times = new Set<number>([now.getTime()]), p = s.plan;
  if (p) {
    const t = iso(now), last = everyday(p) ? add(t, 14) : add(p.start, p.days), w = windowOf(p);
    for (let d = t; diff(d, last) >= 0; d = add(d, 1)) {
      times.add(dayDate(d).getTime());
      if (isFood(p) && diff(p.start, d) >= 0 && diff(d, last) > 0) { times.add(dayDate(d, w.open).getTime()); times.add(dayDate(d, w.close).getTime()); }
      if (!everyday(p) && diff(t, d) < 3 && diff(p.start, d) >= 0) for (let m = 120; m < 1440; m += 120) times.add(dayDate(d, m).getTime());
    }
  }
  return [...times].filter(x => x >= now.getTime()).sort((a, b) => a - b).slice(0, 160).map(x => ({ date: new Date(x), props: momentAt(s, new Date(x)) }));
}
export function checklistEntries(s: State, now = new Date()): { date: Date; props: ChecklistProps }[] {
  const p = s.plan, t = iso(now);
  if (!p) return [{ date: now, props: { day: '', title: 'Set up your plan in Steadfast', items: [], done: {}, base: {} } }];
  const n = everyday(p) ? 14 : Math.max(1, Math.min(60, diff(t, add(p.start, p.days)) + 1)), all = habitsOf(p);
  return Array.from({ length: n }, (_, k) => {
    const d = add(t, k), st = stage(p, d), i = diff(p.start, d), h = s.log[d]?.h || {};
    const items = st === 'done' ? [] : all.filter(x => st === 'on' || x.k !== 'give').map(x => ({ k: x.k, n: x.short }));
    const done: Record<string, boolean> = {};
    items.forEach(x => { done[x.k] = !!h[x.k]; });
    return { date: k ? dayDate(d) : now, props: { day: d, title: everyday(p) ? 'Today’s goals' : st === 'prep' ? (i === -1 ? 'Fast starts tomorrow' : `Fast starts in ${-i} days`) : st === 'on' ? `Day ${i + 1} of ${p.days}` : `${p.days} days complete`, items, done, base: { ...done } } };
  });
}
// Takes ticks that were made on the widget into the log. `base` is what the app last wrote, so only the person's own taps count.
export function harvest(s: State, entries: { props: Partial<ChecklistProps> }[]): State {
  let log = s.log, changed = false;
  for (const { props: e } of entries) {
    if (!e?.day || !e.done) continue;
    for (const k of Object.keys(e.done)) if (!!e.done[k] !== !!e.base?.[k] && !!log[e.day]?.h?.[k] !== !!e.done[k]) {
      log = { ...log, [e.day]: { ...log[e.day], h: { ...log[e.day]?.h, [k]: !!e.done[k] } } }; changed = true;
    }
  }
  return changed ? { ...s, log } : s;
}

/* ---- reminders ---- */
export type Note = { at: Date; title: string; body: string };
export const remKinds = (p: Plan) => [
  ...(p.habits.includes('pray') ? [{ k: 'pray' as const, n: 'Prayer', t: 'prayT' as const }] : []),
  ...(habitsOf(p).some(h => h.k === 'caf') && p.caf === 'keep' ? [{ k: 'caf' as const, n: 'Caffeine cutoff', at: mins(p.cut) - 30 }] : []),
  ...(isFood(p) ? [{ k: 'open' as const, n: 'Eating window opens', at: windowOf(p).open }, { k: 'close' as const, n: '30 minutes left to eat', at: windowOf(p).close - 30 }] : []),
  { k: 'check' as const, n: 'Tick off today', t: 'checkT' as const }] as { k: 'pray' | 'caf' | 'open' | 'close' | 'check'; n: string; t?: 'prayT' | 'checkT'; at?: number }[];
// iOS keeps 64 pending alerts for an app. The nearest 60 are planned, and opening the app plans more.
export function notesFor(s: State, now = new Date()): Note[] {
  const p = s.plan; if (!p || !s.rem.on) return [];
  const out: Note[] = [], today = iso(now), all = habitsOf(p).length;
  if (!everyday(p) && diff(today, p.start) > 0) out.push({ at: dayDate(add(p.start, -1), 19 * 60), title: 'Your fast starts tomorrow', body: isFood(p) ? 'Eat a good meal tonight and drink some water.' : 'Decide when you will pray or rest instead.' });
  for (let k = 0; k < (everyday(p) ? 60 : p.days); k++) {
    const d = add(everyday(p) ? today : p.start, k), l = s.log[d] || {}, meal = isFood(p) ? mealsFor(s, d)[0]?.n : '';
    if (diff(today, d) < 0) continue;
    for (const r of remKinds(p)) {
      if (!s.rem[r.k]) continue;
      if ((r.k === 'pray' || r.k === 'caf') && l.h?.[r.k]) continue;
      if ((r.k === 'open' || r.k === 'close') && (l.stop || l.h?.ate || tooLight(p.body, s.weights))) continue;
      if (r.k === 'check' && doneCount(s, d) === all) continue;
      const text = { pray: ['Time to pray', everyday(p) ? 'Your prayer list is ready.' : `Day ${k + 1} of ${p.days}`], caf: ['Finish your caffeine', `Your cutoff is ${clock(mins(p.cut))}`], open: ['You can eat now', meal ? meal + '. Start small, then eat a full plate.' : 'Start small, then eat a full plate.'], close: ['30 minutes left to eat', 'Make sure you have had enough.'], check: ['How did today go?', 'Tick off what you did.'] }[r.k];
      out.push({ at: dayDate(d, r.at ?? mins(s.rem[r.t!])), title: text[0], body: text[1] });
    }
  }
  const next = out.filter(n => n.at.getTime() > now.getTime()).sort((a, b) => a.at.getTime() - b.at.getTime());
  if (next.length <= 60) return next;
  const cut = next.slice(0, 60); cut[59] = { ...cut[59], title: 'Open Steadfast', body: 'This keeps your reminders coming.' };
  return cut;
}
