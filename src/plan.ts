// All the rules of a plan: who may fast, when to eat, what to eat, what to tick. No UI and no phone APIs here, so it can be tested alone.

import { currentKg, targets, tooLight, type Body, type Weights } from './body';
import { DISCIPLINES, isDue, NOT_WHOLE, ownKey, PRESETS, type Preset, type When } from './disciplines';
import { nextUp, refOf, timesText, whoOn, type Pang, type Prayers, type Reading, type Reads } from './faith';
import { LOOK, paint, type Look } from './colors';
import type { Item } from './food';
import { coursesOf, menuFor, type Course, type Menus } from './menu';
import { onPlate, plateKcal, roundOut, short, type Eater, type Plate, type Sides } from './sides';
import { eatSpan, passageFor } from './journey';
import type { Made } from './made';
import type { Verses } from './verses';
import { gramsOf, nameOf, blocked, picks, plateSize, pool, recipe, type Recipe, type Recipes, type Want } from './recipes';
export type Why = 'faith' | 'health' | 'both';
export type Sched = 'omad' | 'two' | 'ten' | 'twelve';
export type Style = 'keto' | 'med' | 'plant' | 'any';
export type Plan = {
  mode?: 'fast' | 'habits' | ''; // habits: no fast, just the daily goals. A plan from before this existed is a fast.
  why: Why | ''; flags: string[]; cleared: boolean; asked: boolean; days: number; start: string; sched: Sched | ''; open: string; style: Style | '';
  people?: number; cook?: number; // who eats at home, oneself included, and the most active minutes for a meal (0 for any)
  likes: string[]; avoid: string[]; caf: 'keep' | 'taper' | 'none' | ''; cut: string; habits: string[]; own: string[]; give: string[]; body?: Body | null;
  meals?: 'yes' | 'no'; // no: only the fast and the goals, with no food questions asked and no meals planned. Plans from before this existed have meals.
  preset?: Preset | ''; aside?: boolean; // aside: a fast from something other than food, by choice
  when?: When; // the days of the week for each discipline. None means every day
  aim?: string; // what this fast is for, in the person's own words
};
export type DayLog = { h?: Record<string, boolean>; stop?: boolean; note?: string; pj?: string; bj?: string; feel?: number; e?: string; x?: string; f?: boolean; u?: Pang[] }; // u: the times someone prayed when hungry or tempted. note, pj, bj and feel: see reflect.ts. e and x: first and last bite. f: the day's passage was read
export type Reminders = { on: boolean; pray: boolean; prayT: string; caf: boolean; open: boolean; close: boolean; check: boolean; checkT: string; lunch?: boolean; lunchT?: string; live?: boolean }; // live: the countdown on the Lock Screen, on unless turned off
export type State = { v: 1; plan: Plan | null; log: Record<string, DayLog>; swap: Record<string, string | number>; serves: Record<string, number>; sides: Sides; menu: Menus; recipes: Recipes; shop: Record<string, boolean>; added: string[]; weights: Weights; made: Made; prayers: Prayers; reads: Reads; reading: Reading | null; bible: string; verses: Verses; rem: Reminders; look: Look };

export const blank = (): State => ({ v: 1, plan: null, log: {}, swap: {}, serves: {}, sides: {}, menu: {}, recipes: {}, shop: {}, added: [], weights: {}, made: {}, prayers: {}, reads: {}, reading: null, bible: '111', verses: {}, rem: { on: false, pray: true, prayT: '07:00', caf: true, open: true, close: true, check: true, checkT: '20:30', lunch: true, lunchT: '12:15' }, look: LOOK });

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
export const HABITS: Record<string, string> = Object.fromEntries(DISCIPLINES.map(d => [d[0], d[1]]));
const SHORT: Record<string, string> = { ...Object.fromEntries(DISCIPLINES.map(d => [d[0], d[2]])), caf: 'Caffeine done', ate: 'Full meal', give: 'Set aside' };
export const COOK: [number, string][] = [[15, 'Up to 15 min'], [20, 'Up to 20 min'], [30, 'Up to 30 min'], [0, 'Any']];
export const GIVE = ['Social media', 'TV and streaming', 'Video games', 'Online shopping', 'Music and podcasts'];

export type Slot = Recipe & { id: string };

/* ---- the plan ---- */
export const newPlan = (now = new Date()): Plan => {
  const t = iso(now), first = iso(new Date(now.getFullYear(), now.getMonth() + 1, 1));
  return { mode: '', why: 'faith', flags: [], cleared: false, asked: false, days: 21, start: diff(t, first) <= 14 ? first : add(t, 7), sched: '', open: '17:30', style: '', likes: [], avoid: [], caf: '', cut: '12:00', habits: ['pray', 'read'], own: [], give: [] };
};
export const kind = (p: Plan): 'rest' | 'ask' | 'ok' => p.flags.some(x => FLAGS.find(r => r[0] === x)?.[2] === 'stop') ? 'rest' : p.flags.some(x => x !== 'none') ? 'ask' : 'ok';
export const limited = (p: Plan) => kind(p) === 'ask' && !p.cleared;
export const maxDays = (p: Plan) => !isFood(p) ? 50 : p.sched === 'omad' ? 30 : 40; // 50 leaves room for Lent
export const everyday = (p: Plan) => p.mode === 'habits';
export const isFood = (p: Plan) => kind(p) !== 'rest' && !p.aside && !everyday(p); // a fast from food
// Meals, portions and weight stay useful after a fast, for someone who chose a way of eating
export const eats = (p: Plan) => p.meals !== 'no' && kind(p) !== 'rest' && (isFood(p) || (!!p.style && p.likes.length > 0));
// Ends the fast and keeps the goals. One meal a day belongs to a fast, so meal ideas go to two.
export const toEveryday = (p: Plan, today: string): Plan => ({ ...p, mode: 'habits', preset: '', aside: false, start: today, sched: p.sched === 'omad' ? 'two' : p.sched });
export const toFast = (p: Plan, now = new Date()): Plan => { const n = newPlan(now); return { ...p, mode: 'fast', start: n.start, days: n.days, aim: '', preset: '', aside: false }; };
export const windowOf = (p: Plan) => { const s = SCHED[(p.sched || 'twelve') as Sched], open = mins(p.open); return { open, len: s.len, close: open + s.len, meals: s.meals }; };
// An eating window never runs past midnight.
export const fitOpen = (p: Plan) => { const s = SCHED[(p.sched || 'twelve') as Sched]; return hm(Math.min(mins(p.open), 1439 - s.len)); };

// The day's eating window, moved to when someone really ate
export const ateOn = (s: State, d: string) => { const w = windowOf(s.plan!); return eatSpan(s.log[d], w.open, w.len, w.meals); };

export type Habit = { k: string; n: string; short: string };
// With a date, only what falls on that day
export function habitsOf(p: Plan, date = ''): Habit[] {
  const on = (k: string) => !date || isDue(p.when, k, date);
  const r: Habit[] = p.habits.filter(h => HABITS[h] && on(h)).map(h => ({ k: h, n: HABITS[h], short: SHORT[h] }));
  p.own.forEach((t, i) => on(ownKey(t)) && r.push({ k: 'own' + i, n: t, short: t }));
  if (everyday(p)) return p.caf === 'keep' && kind(p) !== 'rest' ? [...r, { k: 'caf', n: 'Caffeine finished by ' + clock(mins(p.cut)), short: SHORT.caf }] : r;
  if (!isFood(p)) return [{ k: 'give', n: 'Set aside: ' + (p.give.join(', ') || 'my choice'), short: SHORT.give }, ...r];
  if (p.caf === 'keep') r.push({ k: 'caf', n: 'Caffeine finished by ' + clock(mins(p.cut)), short: SHORT.caf });
  if (p.caf === 'taper') r.push({ k: 'caf', n: 'Follow my caffeine taper', short: 'Taper' });
  r.push({ k: 'ate', n: windowOf(p).meals > 1 ? 'Ate full meals' : 'Ate a full meal', short: windowOf(p).meals > 1 ? 'Full meals' : 'Full meal' });
  return r;
}
export const want = (p: Plan): Want => ({ style: p.style || 'any', likes: p.likes, avoid: p.avoid, cook: p.cook ?? 30, ...(p.preset === 'daniel' && !everyday(p) ? { not: NOT_WHOLE } : {}) });
export const presetName = (p: Plan) => PRESETS.find(x => x.k === p.preset && x.k !== 'own')?.n || '';
// Does this discipline fall on that day? For the history, where a day off is not a miss.
export const dueOn = (p: Plan, k: string, date: string) => isDue(p.when, k.startsWith('own') ? ownKey(p.own[+k.slice(3)] || '') : k, date);
export const matching = (p: Plan, saved?: Recipes) => pool(want(p), saved);
// A day's meals: the app's picks, with the swaps on top. A swap holds the name of a recipe.
export function mealsFor(s: State, date: string): Slot[] {
  const p = s.plan!; if (p.meals === 'no') return [];
  const n = windowOf(p).meals, w = want(p), l = picks(w, s.recipes, s.made, date < p.start ? date : p.start, date, n);
  return Array.from({ length: n }, (_, k) => { const id = date + '.' + k, x = s.swap[id], own = typeof x === 'string' ? recipe(x, s.recipes) : undefined, r = own && !blocked(own, w).length ? own : recipe(l[k] || '', s.recipes); return r ? [{ ...r, id }] : []; }).flat();
}
/* How many eat it, and how many servings that makes: one's own plate, sized to the protein target, and one serving for everyone else. */
export const family = (p: Plan) => Math.max(1, p.people || 1);
export const eaters = (s: State, id: string) => s.serves[id] ?? family(s.plan!);
export const target = (s: State) => { const p = s.plan, h = { flags: p?.flags || [], cleared: !!p?.cleared }; return p?.body && !tooLight(p.body, s.weights) ? targets(p.body, currentKg(s.weights, p.body.kg), h) : null; };
const dish = (s: State, d: string) => { const m = mealsFor(s, d)[0]; return m ? nameOf(m) : ''; }; // what the first meal of a day is called
export const plateOf = (s: State, r: Recipe) => { const p = s.plan!, base = recipe(r.n, s.recipes) || r; return plateSize(base, p.flags.includes('organ') ? 0 : target(s)?.protein || 0, windowOf(p).meals, p.style || 'any'); };
export type Planned = { id: string; date: string; k: number; r: Recipe; eaters: number; mine: number; servings: number; courses: Course[]; with: Item[]; plate: Plate; sides: Item[]; low: boolean }; // with: what is in the courses, for one person. plate: extras on top. low: the day is still short of food
export const weekOf = (s: State, from: string, days = 7): Planned[] => Array.from({ length: days }, (_, d) => add(from, d)).flatMap(date => {
  const p = s.plan!, t = target(s), organ = p.flags.includes('organ'), w = want(p), e = eaterOf(s), need = { want: w, meals: windowOf(p).meals, kcal: t?.kcal || 0, protein: organ ? 0 : t?.protein || 0, plain: organ };
  const l = mealsFor(s, date).map((r, k) => { const n = eaters(s, r.id), menu = menuFor(r.id, r, plateOf(s, r), need), courses = coursesOf(r.id, menu, s.menu, w); return { id: r.id, date, k, r, eaters: n, mine: menu.mine, servings: menu.mine + n - 1, courses, with: courses.flatMap(x => gramsOf(x.items)) }; });
  // A day that is still short gets a few extras by itself, unless the person has set their own
  const day = (x: Plate[]) => l.reduce((a, m, i) => a + plateKcal(m.r, m.mine, onPlate(x[i], e), m.with), 0), enough = e.aim * need.meals * 0.9, thin = (m: (typeof l)[0], x?: Plate) => short(m.r, m.mine, x, e, m.with), plates = l.map(m => s.sides[m.id] || {});
  l.forEach((m, i) => { if (e.aim && !s.sides[m.id] && day(plates) < enough && thin(m)) plates[i] = roundOut(m.r, m.mine, {}, e, carbsOf(s), [], m.with); });
  const left = e.aim > 0 && day(plates) < enough;
  return l.map((m, i) => ({ ...m, plate: plates[i], sides: onPlate(plates[i], e), low: left && thin(m, plates[i]) }));
});
export const plannedOf = (s: State, id: string) => weekOf(s, id.slice(0, 10), 1).find(m => m.id === id);
// Everything on one's own plate
export const plateItems = (m: Planned): Item[] => [...gramsOf(m.r.items, m.mine), ...m.with, ...m.sides];
// For the week's check: only what this person eats. For the groceries: the side goes round the table, the first course and the finish are for the one with the plan.
export const eaten = (l: Planned[]) => l.flatMap(m => [{ r: m.r as Recipe, servings: m.mine, sides: m.sides }, ...m.courses.map(x => ({ r: x as Recipe, servings: 1 }))]);
export const toBuy = (l: Planned[]) => l.flatMap(m => [{ r: m.r as Recipe, servings: m.servings, sides: m.sides }, ...m.courses.map(x => ({ r: x as Recipe, servings: x.slot === 'side' ? m.eaters : 1 }))]);
// Sides used to fill up a plate that was only the main dish. Now that the whole meal is planned, the old ones would come on top.
export const freshSides = (old: { menu?: unknown }) => old.menu ? {} : { sides: {} };
export const eaterOf = (s: State): Eater => { const p = s.plan!, t = target(s); return { style: p.style || 'any', avoid: p.avoid, aim: t ? t.kcal / windowOf(p).meals : 0 }; };
const carbsOf = (s: State) => 30 / windowOf(s.plan!).meals; // net carbs a keto plate may hold
// Fills up a plate that the person has changed
export const roundMeal = (s: State, m: Planned): Plate => roundOut(m.r, m.mine, m.plate, eaterOf(s), carbsOf(s), [], m.with);
// Goes out through the iPhone's own share sheet
export function inviteText(p: Plan, today: string): string {
  if (everyday(p)) return 'I’m working on keeping some daily disciplines: ' + habitsOf(p).filter(h => !h.k.startsWith('own') && h.k !== 'caf').map(h => HABITS[h.k].toLowerCase()).join(', ') + '. Want to do it with me, and check in once a week?';
  const what = presetName(p) === 'Daniel Fast' ? 'a Daniel Fast' : p.preset === 'lent' ? 'a fast for Lent' : `a ${p.days}-day fast`, on = (d: string) => fmt(d, { month: 'long', day: 'numeric' }), end = on(add(p.start, p.days - 1));
  return stage(p, today) === 'on' ? `I’m on day ${diff(p.start, today) + 1} of ${what}, until ${end}. Would you pray for me?` : `I’m doing ${what} from ${on(p.start)} to ${end}. Would you pray for me, or join me?`;
}
export const stage = (p: Plan, today: string): 'prep' | 'on' | 'done' => { if (everyday(p)) return 'on'; const i = diff(p.start, today); return i < 0 ? 'prep' : i < p.days ? 'on' : 'done'; };
export function rules(p: Plan): string[] {
  if (everyday(p)) return ['Three or four you’ll really do beat eight you won’t.', 'A missed day is only a missed day. Pick it up tomorrow.', 'Change your disciplines, and the days they fall on, any time with Edit plan.'];
  if (!isFood(p)) return ['Eat and drink as you normally do.', 'When you reach for what you set aside, pause or pray instead.', 'A missed day is only a missed day. Pick it up tomorrow.'];
  const r = [windowOf(p).meals === 1 ? 'Stretch the meal over about 2 hours. Start small, then eat a full plate.' : 'Eat real meals in your window, not just snacks.', 'Put protein on the plate first, then vegetables, then fats.'];
  if (p.style === 'keto') r.push('Keep net carbs near 20 to 30 g.', p.flags.includes('none') ? 'Headache or fatigue early on often eases with fluids and salted broth.' : 'Ask your clinician before adding extra salt.');
  r.push('Drink water all day, more if you train or work hard.');
  if (p.caf === 'taper') r.push('Cut caffeine by about a quarter every two or three days.');
  if (p.caf === 'keep') r.push('Have water before caffeine. It hits harder on an empty stomach.');
  return r;
}
export const doneCount = (s: State, d: string) => { const h = s.log[d]?.h || {}; return habitsOf(s.plan!, d).filter(x => h[x.k]).length; };
export const level = (s: State, d: string) => { const n = doneCount(s, d), t = habitsOf(s.plan!, d).length; return !n ? 0 : n === t ? 3 : n * 2 >= t ? 2 : 1; };
// Days in a row with at least one ticked. Today counts once something is ticked, and does not break the streak before that. A day with nothing on it is passed over.
export const streak = (s: State, today: string) => { let d = doneCount(s, today) ? today : add(today, -1), n = 0; for (let k = 0; k < 4000; k++, d = add(d, -1)) { if (doneCount(s, d)) n++; else if (habitsOf(s.plan!, d).length) break; } return n; };
// The days that Progress looks at: the whole fast, or the last five weeks. past: the days that count, from the first one with anything ticked.
export function progressDays(s: State, today: string): { all: string[]; past: string[] } {
  const p = s.plan!;
  if (!everyday(p)) { const all = Array.from({ length: p.days }, (_, i) => add(p.start, i)); return { all, past: all.filter(d => d <= today) }; }
  const from = add(today, -dayDate(today).getDay() - 28), all = Array.from({ length: 35 }, (_, i) => add(from, i)), first = all.find(d => doneCount(s, d) > 0) || today;
  return { all, past: all.filter(d => d <= today && d >= first) };
}
/* ---- what is happening at one moment: the app's ring and the widget both read this ---- */
export type Moment = { phase: 'none' | 'prep' | 'fast' | 'eat' | 'paused' | 'done' | 'rest'; label: string; big: string; from: number; end: number; part: number; line: string; meal: string; day: number; total: number };
export function momentAt(s: State, at: Date): Moment {
  const p = s.plan, base = { from: 0, end: 0, line: '', meal: '', day: 0, total: p?.days || 0 };
  if (!p) return { ...base, phase: 'none', label: 'Take Up Daily', big: 'Set up', part: 0, line: 'Open the app to plan a fast' };
  const t = iso(at), i = diff(p.start, t), w = windowOf(p), now = at.getTime();
  if (everyday(p)) { const n = habitsOf(p, t).length, k = doneCount(s, t); return { ...base, total: 0, day: k, phase: 'rest', label: 'Done today', big: n ? `${k} of ${n}` : 'Day off', part: n ? k / n : 1, line: !n ? 'Nothing on the list today' : k === n ? 'All done' : 'Keep it going' }; }
  const day = Math.max(0, Math.min(p.days, i + 1)), mealName = (d: string) => dish(s, d), win = clock(w.open) + ' to ' + clock(w.close);
  if (i < 0) return { ...base, day, phase: 'prep', label: 'Until day 1', big: -i === 1 ? '1 day' : -i + ' days', part: Math.max(0.03, 1 + i / 14), line: 'Starts ' + fmt(p.start, { weekday: 'short', month: 'short', day: 'numeric' }) };
  const ate = ateOn(s, t), last = ateOn(s, add(t, -1)), open = dayDate(t, ate.from).getTime(), close = dayDate(t, ate.to).getTime();
  if (i >= p.days || (i === p.days - 1 && isFood(p) && now >= close)) return { ...base, day, phase: 'done', label: 'Complete', big: p.days + ' days', part: 1, line: 'Well done' };
  if (!isFood(p)) return { ...base, day, phase: 'rest', label: 'Day', big: `${i + 1} of ${p.days}`, part: (i + 1) / p.days, line: p.give.join(', ') };
  if (tooLight(p.body, s.weights)) return { ...base, day, phase: 'paused', label: 'Fasting', big: 'On hold', part: 1, line: 'Eat regular meals' };
  if (s.log[t]?.stop) return { ...base, day, phase: 'paused', label: 'Today', big: 'Paused', part: 1, line: 'Fasting resumes tomorrow' };
  if (now >= open && now < close) return { ...base, day, phase: 'eat', label: 'Left to eat', big: '', from: open, end: close, part: (now - open) / (close - open), line: 'Until ' + clock(ate.to), meal: mealName(t) };
  const before = now < open, end = before ? open : dayDate(add(t, 1), w.open).getTime(), from = before ? dayDate(add(t, -1), last.to).getTime() : close;
  return { ...base, day, phase: 'fast', label: 'Until you eat', big: '', from, end, part: (now - from) / (end - from), line: win, meal: mealName(before ? t : add(t, 1)) };
}

/* ---- widget timelines ---- */
export type CountdownProps = { phase: string; label: string; big: string; from: number; end: number; part: number; line: string; meal: string; day: number; total: number; main?: string; warm?: string; short?: string; icon?: string };
// The live countdown. iOS runs one for up to 8 hours, so it starts once the end is that near. null: nothing to count.
export type LiveProps = { phase: string; label: string; from: number; end: number; line: string; meal: string; day: string; over: string; main: string; warm: string };
export const LIVE_HOURS = 8;
export function liveNow(s: State, now = new Date()): LiveProps | null {
  if (!s.plan || s.rem.live === false) return null;
  const m = momentAt(s, now), c = paint(s.look, false);
  if ((m.phase !== 'fast' && m.phase !== 'eat') || m.end - now.getTime() > LIVE_HOURS * 36e5) return null;
  return { phase: m.phase, label: m.phase === 'eat' ? 'Left to eat' : 'Until you eat', from: m.from, end: m.end, line: m.line, meal: m.meal, day: `Day ${m.day} of ${m.total}`, over: m.phase === 'eat' ? 'Eating window closed' : 'You can eat now', main: c.main, warm: c.eat };
}
export type ChecklistProps = { day: string; title: string; items: { k: string; n: string }[]; done: Record<string, boolean>; base: Record<string, boolean>; light?: string; dark?: string };
// iOS draws these ahead of time, so the widget stays right for the whole plan even if the app is never opened.
const HOURLY = 2;
// What stands inside the Lock Screen ring. An empty `short` means that the last hour is running, and the widget shows the clock itself.
export function inRing(s: State, at: Date, now = at): { short: string; icon: string } {
  const m = momentAt(s, at), left = m.end - at.getTime(), few = m.big.replace(/ of /, '/').replace(/ days?$/, 'd');
  if (m.phase === 'fast' || m.phase === 'eat') return { icon: m.phase === 'eat' ? 'hourglass' : 'fork.knife', short: left <= 36e5 ? '' : diff(iso(now), iso(new Date(m.end))) < HOURLY ? Math.ceil(left / 36e5 - 0.5) + 'h' : clock(new Date(m.end).getHours() * 60 + new Date(m.end).getMinutes()).replace(/\s?[AP]M$/i, '') };
  if (m.phase === 'prep') return { icon: 'calendar', short: few };
  if (m.phase === 'rest') return s.plan && everyday(s.plan) ? { icon: 'checkmark', short: /\d/.test(few) ? few : 'Off' } : { icon: 'calendar', short: few };
  return m.phase === 'paused' ? { icon: 'pause.fill', short: 'Off' } : m.phase === 'done' ? { icon: 'checkmark', short: 'Done' } : { icon: 'calendar', short: 'Set up' };
}
export function countdownEntries(s: State, now = new Date()): { date: Date; props: CountdownProps }[] {
  const times = new Set<number>([now.getTime()]), p = s.plan, c = paint(s.look, false);
  if (p) {
    const t = iso(now), last = everyday(p) ? add(t, 14) : add(p.start, p.days), w = windowOf(p);
    for (let d = t; diff(d, last) >= 0; d = add(d, 1)) {
      times.add(dayDate(d).getTime());
      if (isFood(p) && diff(p.start, d) >= 0 && diff(d, last) > 0) { const a = ateOn(s, d); times.add(dayDate(d, a.from).getTime()); times.add(dayDate(d, a.to).getTime()); }
      // Hour by hour for two days, changing at the half hour, so the number in the ring is always the nearest hour. The last hour runs by itself.
      if (isFood(p) && diff(t, d) < HOURLY && diff(p.start, d) >= 0 && diff(d, last) > 0) { const a = ateOn(s, d), open = dayDate(d, a.from).getTime(), close = dayDate(d, a.to).getTime();
        for (const [end, from] of [[open, open - 24 * 36e5], [close, open]]) { times.add(Math.max(from, end - 36e5)); for (let h = 1.5; end - h * 36e5 > from; h++) times.add(end - h * 36e5); } }
    }
  }
  return [...times].filter(x => x >= now.getTime()).sort((a, b) => a - b).slice(0, 160).map(x => ({ date: new Date(x), props: { ...momentAt(s, new Date(x)), ...inRing(s, new Date(x), now), main: c.main, warm: c.eat } }));
}
export function checklistEntries(s: State, now = new Date()): { date: Date; props: ChecklistProps }[] {
  const p = s.plan, t = iso(now), accent = { light: paint(s.look, false).on, dark: paint(s.look, true).on };
  if (!p) return [{ date: now, props: { ...accent, day: '', title: 'Set up your plan in Take Up Daily', items: [], done: {}, base: {} } }];
  const n = everyday(p) ? 14 : Math.max(1, Math.min(60, diff(t, add(p.start, p.days)) + 1));
  return Array.from({ length: n }, (_, k) => {
    const d = add(t, k), st = stage(p, d), i = diff(p.start, d), h = s.log[d]?.h || {};
    const items = st === 'done' ? [] : habitsOf(p, d).filter(x => st === 'on' || x.k !== 'give').map(x => ({ k: x.k, n: x.short }));
    const done: Record<string, boolean> = {};
    items.forEach(x => { done[x.k] = !!h[x.k]; });
    return { date: k ? dayDate(d) : now, props: { ...accent, day: d, title: everyday(p) ? 'Today' : st === 'prep' ? (i === -1 ? 'Fast starts tomorrow' : `Fast starts in ${-i} days`) : st === 'on' ? `Day ${i + 1} of ${p.days}` : `${p.days} days complete`, items, done, base: { ...done } } };
  });
}
// The day's passage in a faith fast, the first one while it is still ahead, and otherwise the next chapter to read
export type PassageProps = { label: string; ref: string; say: string; pray: string; main?: string };
export function passageEntries(s: State, now = new Date()): { date: Date; props: PassageProps }[] {
  const p = s.plan, t = iso(now), main = paint(s.look, false).main, faith = !!p && !everyday(p) && p.why !== 'health', next = { label: 'Next to read', ref: refOf(nextUp(s.reads)), say: '', pray: '', main };
  if (!p || !faith || stage(p, t) === 'done') return [{ date: now, props: next }];
  return Array.from({ length: Math.min(80, diff(t, add(p.start, p.days)) + 1) }, (_, k) => {
    const d = add(t, k), i = diff(p.start, d), date = k ? dayDate(d) : now; if (i >= p.days) return { date, props: next };
    const x = passageFor(Math.max(1, i + 1), p.days); return { date, props: { label: i < 0 ? 'First passage' : `Day ${i + 1} of ${p.days}`, ref: x.ref, say: x.say, pray: x.pray, main } };
  });
}
// The button for hunger, or for whatever was set aside. It is there while someone is fasting, and all day in a fast without food and in everyday mode.
export const urgeOn = (s: State, now = new Date()) => { const p = s.plan; if (!p || (p.why === 'health' && !p.habits.includes('pray'))) return false; const m = momentAt(s, now); return m.phase === 'fast' || m.phase === 'rest'; };
export const urgeName = (p: Plan) => isFood(p) ? 'I’m hungry' : 'I’m tempted';
export const whenText = (p: Plan) => isFood(p) ? 'when hungry' : 'when tempted';
export type UrgeProps = { big: string; line: string; main?: string };
export function urgeEntries(s: State, now = new Date()): { date: Date; props: UrgeProps }[] {
  const p = s.plan, main = paint(s.look, false).main; if (!p) return [{ date: now, props: { big: 'I’m hungry', line: 'Set up your plan first', main } }];
  return countdownEntries(s, now).map(x => ({ x, on: urgeOn(s, x.date), n: s.log[iso(x.date)]?.u?.length || 0 })).filter((e, i, l) => !i || e.on !== l[i - 1].on || e.n !== l[i - 1].n)
    .map(({ x, on, n }) => ({ date: x.date, props: { big: on ? urgeName(p) : x.props.phase === 'eat' ? 'Time to eat' : 'Pray', line: n ? `Prayed ${timesText(n)} today` : 'Tap to pray for someone', main } }));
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
const LUNCH = 735; // 12:15
export const remKinds = (p: Plan) => [
  ...(isFood(p) && p.why !== 'health' && windowOf(p).open > LUNCH ? [{ k: 'lunch' as const, n: 'Pray at your usual lunch time', t: 'lunchT' as const }] : []),
  ...(p.habits.includes('pray') ? [{ k: 'pray' as const, n: 'Prayer', t: 'prayT' as const }] : []),
  ...(habitsOf(p).some(h => h.k === 'caf') && p.caf === 'keep' ? [{ k: 'caf' as const, n: 'Caffeine cutoff', at: mins(p.cut) - 30 }] : []),
  ...(isFood(p) ? [{ k: 'open' as const, n: 'Eating window opens', at: windowOf(p).open }, { k: 'close' as const, n: '30 minutes left to eat', at: windowOf(p).close - 30 }] : []),
  { k: 'check' as const, n: 'Tick off today', t: 'checkT' as const }] as { k: 'pray' | 'lunch' | 'caf' | 'open' | 'close' | 'check'; n: string; t?: 'prayT' | 'lunchT' | 'checkT'; at?: number }[];
// iOS keeps 64 pending alerts for an app. The nearest 60 are planned, and opening the app plans more.
export function notesFor(s: State, now = new Date()): Note[] {
  const p = s.plan; if (!p || !s.rem.on) return [];
  const out: Note[] = [], today = iso(now);
  if (!everyday(p) && diff(today, p.start) > 0) out.push({ at: dayDate(add(p.start, -1), 19 * 60), title: 'Your fast starts tomorrow', body: isFood(p) ? 'Eat a good meal tonight and drink some water.' : 'Decide when you will pray or rest instead.' });
  // Before day 1 the disciplines are already on the list, so their reminders run too. Those about food wait for the fast.
  for (let k = everyday(p) ? 0 : Math.min(0, diff(p.start, today)); k < (everyday(p) ? 60 : p.days); k++) {
    const d = add(everyday(p) ? today : p.start, k), l = s.log[d] || {}, meal = isFood(p) ? dish(s, d) : '';
    if (diff(today, d) < 0) continue; const early = !everyday(p) && k < 0, list = habitsOf(p, d).filter(h => !early || h.k !== 'give');
    for (const r of remKinds(p)) {
      if (early && r.k !== 'pray' && r.k !== 'check') continue;
      if (!s.rem[r.k] || (r.k === 'pray' && !dueOn(p, 'pray', d))) continue;
      if ((r.k === 'pray' || r.k === 'caf') && l.h?.[r.k]) continue;
      if ((r.k === 'open' || r.k === 'close' || r.k === 'lunch') && (l.stop || l.h?.ate || tooLight(p.body, s.weights))) continue;
      const ate = ateOn(s, d); if ((r.k === 'lunch' && (ate.began || mins(s.rem.lunchT!) >= ate.from)) || (r.k === 'open' && ate.began) || (r.k === 'close' && ate.ended)) continue;
      if (r.k === 'check' && list.every(h => l.h?.[h.k])) continue;
      const who = r.k === 'lunch' ? whoOn(s.prayers, today, diff(today, d)) : null;
      const text = { lunch: [who ? `Pray for ${who.n}` : 'Pray at lunch time', 'You’d usually be eating now. Take a few minutes to pray.'], pray: ['Time to pray', everyday(p) || early ? 'Your prayer list is ready.' : `Day ${k + 1} of ${p.days}. ${p.why === 'health' ? 'Your prayer list is ready.' : 'Today’s passage is ' + passageFor(k + 1, p.days).ref + '.'}`], caf: ['Finish your caffeine', `Your cutoff is ${clock(mins(p.cut))}`], open: ['You can eat now', meal ? meal + '. Start small, then eat a full plate.' : 'Start small, then eat a full plate.'], close: ['30 minutes left to eat', 'Make sure you have had enough.'], check: ['How did today go?', 'Tick off what you did.'] }[r.k];
      out.push({ at: dayDate(d, r.k === 'close' ? ate.to - 30 : r.at ?? mins(s.rem[r.t!]!)), title: text[0], body: text[1] });
    }
  }
  const next = out.filter(n => n.at.getTime() > now.getTime()).sort((a, b) => a.at.getTime() - b.at.getTime());
  if (next.length <= 60) return next;
  const cut = next.slice(0, 60); cut[59] = { ...cut[59], title: 'Open Take Up Daily', body: 'This keeps your reminders coming.' };
  return cut;
}
