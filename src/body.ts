// Height, weight, age, sex and activity, and what follows from them. The web version runs this same file.
export type Body = { cm: number; kg: number; age: number; sex: 'm' | 'f' | 'x'; act: 'low' | 'mid' | 'high'; goal: 'lose' | 'hold'; aim?: number; unit: 'us' | 'si' };
export type Weights = Record<string, { k: number; t: number }>; // k is kg, 0 means deleted. t is when it was saved, so two devices can merge.
export type BodyDraft = { unit: 'us' | 'si'; ft: string; inch: string; lb: string; cm: string; kg: string; age: string; sex: string; act: string; goal: string; aim: string };
export type Health = { flags: string[]; cleared: boolean };

const LB = 0.45359237;
export const ACT: [Body['act'], string, string][] = [['low', 'Mostly sitting', 'Desk work, little exercise'], ['mid', 'On my feet or some exercise', 'Walking most days, or a few workouts a week'], ['high', 'Very active', 'Physical work or hard training most days']];
export const SEX: [Body['sex'], string][] = [['m', 'Male'], ['f', 'Female'], ['x', 'Prefer not to say']];
const num = (s: string) => { const v = Number(String(s).trim().replace(',', '.')); return String(s).trim() && Number.isFinite(v) ? v : NaN; };
const one = (v: number) => String(Math.round(v * 10) / 10);
export const bmi = (cm: number, kg: number) => kg / (cm / 100) ** 2;
export const canLose = (cm: number, kg: number) => bmi(cm, kg) >= 21;
export const lowestAim = (cm: number) => 20 * (cm / 100) ** 2;
export const isAsk = (h: Health) => h.flags.some(f => ['dm', 'meds', 'organ'].includes(f)) && !h.cleared;
export const showKg = (kg: number, unit: 'us' | 'si') => unit === 'us' ? one(kg / LB) + ' lb' : one(kg) + ' kg';
export const toKg = (s: string, unit: 'us' | 'si') => { const v = num(s) * (unit === 'us' ? LB : 1); return v >= 30 && v <= 320 ? v : NaN; };

export function draftOf(b: Body | null | undefined, unit: 'us' | 'si' = 'us'): BodyDraft {
  const e: BodyDraft = { unit, ft: '', inch: '', lb: '', cm: '', kg: '', age: '', sex: '', act: '', goal: '', aim: '' };
  if (!b) return e;
  const inches = Math.round(b.cm / 2.54);
  return { ...e, unit: b.unit, ft: String(Math.floor(inches / 12)), inch: String(inches % 12), lb: one(b.kg / LB), cm: String(Math.round(b.cm)), kg: one(b.kg), age: String(b.age), sex: b.sex, act: b.act, goal: b.goal, aim: b.aim ? one(b.aim / (b.unit === 'us' ? LB : 1)) : '' };
}
// `stop` names the health flag that a height, weight or age brings with it: such a person gets no food fast.
export function readDraft(d: BodyDraft): { body: Body | null; stop: '' | 'minor' | 'under'; say: string; cm: number; kg: number } {
  const us = d.unit === 'us', cm = us ? (num(d.ft) * 12 + (d.inch.trim() ? num(d.inch) : 0)) * 2.54 : num(d.cm), kg = toKg(us ? d.lb : d.kg, d.unit), age = num(d.age), none = { body: null, stop: '' as const, say: '', cm, kg };
  const typed = (us ? d.ft && d.lb : d.cm && d.kg) && d.age;
  if (!typed) return none;
  if (!(cm >= 120 && cm <= 230) || !(kg > 0) || !(age >= 10 && age <= 110) || (us && num(d.inch || '0') >= 12)) return { ...none, say: 'Check your height, weight and age.' };
  if (age < 18) return { ...none, stop: 'minor' };
  if (bmi(cm, kg) < 18.5) return { ...none, stop: 'under' };
  if (!d.sex || !d.act || !d.goal) return none;
  const goal = d.goal === 'lose' && canLose(cm, kg) ? 'lose' : 'hold';
  let aim: number | undefined;
  if (goal === 'lose' && d.aim.trim()) {
    aim = toKg(d.aim, d.unit);
    if (!(aim < kg)) return { ...none, say: 'Your goal weight should be below your weight now.' };
    if (aim < lowestAim(cm) - 0.05) return { ...none, say: `The lowest goal here for your height is ${showKg(Math.ceil(lowestAim(cm) * 10) / 10, d.unit)}.` };
  }
  return { ...none, body: { cm, kg, age: Math.floor(age), sex: d.sex as Body['sex'], act: d.act as Body['act'], goal, ...(aim ? { aim } : {}), unit: d.unit } };
}

/* ---- targets ---- */
// Energy: Mifflin-St Jeor, times activity. Losing takes at most 500 kcal or 20% off, and never goes under what the body uses at rest.
// Protein: 1.5 g per kg, counted on no more than the weight at BMI 25. None is shown with kidney or liver disease.
export function targets(b: Body, kg: number, h: Health): { kcal: number; protein: number; losing: boolean } {
  const rest = 10 * kg + 6.25 * b.cm - 5 * b.age + { m: 5, f: -161, x: -78 }[b.sex], use = rest * { low: 1.35, mid: 1.5, high: 1.7 }[b.act];
  const losing = b.goal === 'lose' && !isAsk(h) && canLose(b.cm, kg) && !(b.aim && kg <= b.aim), floor = Math.max(rest, b.sex === 'f' ? 1200 : 1500);
  const kcal = losing ? Math.max(floor, use - Math.min(500, use * 0.2)) : Math.max(floor, use);
  return { kcal: Math.round(kcal / 50) * 50, protein: h.flags.includes('organ') ? 0 : Math.round((1.5 * Math.min(kg, 25 * (b.cm / 100) ** 2)) / 5) * 5, losing };
}
// How much of a meal's main food fits the protein target. The rest comes from sides and the close of the meal.
export function portion(food: string, protein: number, meals: number, unit: 'us' | 'si'): string {
  if (!protein) return '';
  const g = (protein / meals) * 0.7, fit = (v: number, lo: number, hi: number) => Math.round(Math.min(hi, Math.max(lo, v)));
  if (food === 'eggs') return `${fit(g / 6, 2, 5)} eggs`;
  if (food === 'beans') { const c = Math.min(2, Math.max(1, Math.round((g / 15) * 2) / 2)); return `${c} ${c === 1 ? 'cup' : 'cups'} cooked`; }
  const oz = food === 'tofu' ? fit(g / 3, 5, 14) : food === 'fish' || food === 'shell' ? fit(g / 6, 4, 14) : fit(g / 7, 3, 14);
  return (unit === 'us' ? `${oz} oz` : `${Math.round((oz * 28.35) / 10) * 10} g`) + (food === 'tofu' ? '' : ' cooked');
}

/* ---- weight over time ---- */
const dayNo = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
export const weighIns = (w: Weights | undefined): [string, number][] => Object.entries(w || {}).filter(([, v]) => v.k > 0).map(([d, v]) => [d, v.k] as [string, number]).sort((a, b) => a[0].localeCompare(b[0]));
// The mean of the last 7 days that hold a weigh-in, since one morning can be off by several pounds of water.
export function currentKg(w: Weights | undefined, fallback: number): number {
  const l = weighIns(w), last = l.at(-1); if (!last) return fallback;
  const near = l.filter(([d]) => dayNo(last[0]) - dayNo(d) < 7); return near.reduce((a, [, k]) => a + k, 0) / near.length;
}
// kg a week, from `since` on. Needs 3 weigh-ins over 10 days, else null.
export function weeklyRate(w: Weights | undefined, since: string): number | null {
  const l = weighIns(w).filter(([d]) => d >= since).slice(-28); if (l.length < 3 || dayNo(l.at(-1)![0]) - dayNo(l[0][0]) < 10) return null;
  const xs = l.map(([d]) => dayNo(d)), mx = xs.reduce((a, b) => a + b, 0) / l.length, my = l.reduce((a, [, k]) => a + k, 0) / l.length;
  return (7 * l.reduce((a, [, k], i) => a + (xs[i] - mx) * (k - my), 0)) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
}
export const tooLight = (b: Body | null | undefined, w: Weights | undefined) => !!b && bmi(b.cm, currentKg(w, b.kg)) < 18.5;
// What the weight page says, if anything. `since` skips the first 10 days, when low-carb eating sheds water.
export function weightNote(b: Body, w: Weights | undefined, since: string): string {
  const kg = currentKg(w, b.kg), r = weeklyRate(w, since);
  if (tooLight(b, w)) return 'Your weight is now below the healthy range for your height, so the fast is on hold. Eat regular meals and talk with a doctor.';
  if (r !== null && r < -0.01 * kg) return "You're losing faster than about 1% a week. Eat more at your meal, or move to two meals a day. If it continues, talk with a doctor.";
  if (b.goal === 'lose' && b.aim && kg <= b.aim) return 'You reached your goal weight. Your food target now holds you there.';
  return '';
}
// Points for the chart, 0 to 1 from the top left.
export function chart(w: Weights | undefined, aim?: number) {
  const l = weighIns(w).slice(-90); if (l.length < 2) return null;
  const ks = l.map(x => x[1]); let lo = Math.min(...ks), hi = Math.max(...ks); const showAim = !!aim && lo - aim < 6;
  if (showAim) lo = Math.min(lo, aim!); const pad = Math.max(0.5, (hi - lo) * 0.12); lo -= pad; hi += pad;
  const a = dayNo(l[0][0]), len = Math.max(1, dayNo(l.at(-1)![0]) - a), y = (k: number) => (hi - k) / (hi - lo);
  return { points: l.map(([d, k]) => ({ d, k, x: (dayNo(d) - a) / len, y: y(k) })), aim: showAim ? y(aim!) : null, first: l[0], last: l.at(-1)! };
}
