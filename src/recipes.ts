// The recipe library, a person's own recipes and changes, which meals fit which plan, the week's picks, amounts and groceries.
// Everything about a recipe follows from its foods: allergens, food styles and nutrition. So a changed or added recipe is judged like ours.
import { amounts, extras, FOODS, META, netCarbs, NUTS, type Amount, type Item } from './food';
import { LIBRARY } from './library';
import { resteps, retitle } from './rename';

export type Part = [name: string, units: number]; // for one serving, in the unit of food.ts
export type Recipe = { n: string; set: 'k' | 'r' | ''; a: number; total: number; items: Part[]; pantry: string; steps: string[]; own?: boolean; changed?: boolean; since?: string; title?: string; named?: boolean }; // n never changes: ratings and days hold on to it. title: what it is called now. named: the person chose it
// Kept by name. own: the person's recipe, otherwise a change to one of ours. off: taken back, kept so that another device learns of it.
export type Saved = { a: number; total: number; items: Part[]; pantry: string; steps: string[]; own: boolean; since: string; t: number; off?: boolean; title?: string };
export type Recipes = Record<string, Saved>;
export type Want = { style: string; likes: string[]; avoid: string[]; cook: number; not?: string[] }; // cook: the most active minutes, 0 for any. not: foods the plan leaves out
export type Rated = Record<string, { r: number; off?: boolean }>; // made.ts, by "date|name"

export const BUILT_IN: Recipe[] = LIBRARY.split('\n').map(l => { const [n, set, a, total, foods, pantry, steps] = l.split('|'); return { n, set: set as 'k' | 'r', a: +a, total: +total, items: foods.split(',').map(x => { const k = x.lastIndexOf(' '); return [x.slice(0, k), +x.slice(k + 1)] as Part; }), pantry, steps: steps.split(' / ') }; });
const known = (items: Part[]) => items.filter(([n, u]) => FOODS[n] && u > 0);
let libOf: Recipes | null = null, lib: Recipe[] = [];
export function library(saved: Recipes = {}): Recipe[] {
  if (saved === libOf) return lib;
  const live = Object.entries(saved).filter(([, x]) => !x.off), by = Object.fromEntries(live);
  libOf = saved; return lib = [...BUILT_IN.map(r => by[r.n] && !by[r.n].own ? { ...r, ...pickOf(by[r.n]), changed: true, ...follow(r, by[r.n]) } : r), ...live.filter(([n, x]) => x.own && !BUILT_IN.some(r => r.n === n)).map(([n, x]) => ({ n, set: '' as const, own: true, since: x.since, ...pickOf(x), ...(x.title ? { title: x.title, named: true } : {}) }))];
}
const pickOf = (x: Saved) => ({ a: x.a, total: x.total, items: known(x.items), pantry: x.pantry, steps: x.steps });
// The name and the steps of a changed recipe follow its foods, until the person writes their own
export const original = (n: string) => BUILT_IN.find(r => r.n === n);
function follow(r: Recipe, x: Saved): Partial<Recipe> { const items = known(x.items), t = x.title || retitle(r.n, r.items, items); return { ...(t !== r.n ? { title: t } : {}), named: !!x.title, steps: x.steps.join() === r.steps.join() ? resteps(r.steps, r.items, items) : x.steps }; }
export const nameOf = (r: { n: string; title?: string }) => r.title || r.n;
export const called = (saved: Recipes, n: string) => { const r = recipe(n, saved); return r ? nameOf(r) : n; }; // for lists that only hold the first name
export const recipe = (n: string, saved?: Recipes) => library(saved).find(r => r.n === n);
export const save = (saved: Recipes, r: Recipe, today: string, now = Date.now()): Recipes => ({ ...saved, [r.n]: { a: r.a, total: Math.max(r.a, r.total), items: r.items, pantry: r.pantry, steps: r.steps, own: !!r.own, since: saved[r.n]?.since || today, t: now, ...(r.named && r.title && r.title !== r.n ? { title: r.title } : {}) } });
export const remove = (saved: Recipes, n: string, now = Date.now()): Recipes => saved[n] ? { ...saved, [n]: { ...saved[n], off: true, t: now } } : saved;

/* ---- what a recipe is ---- */
export const gramsOf = (items: Part[], x = 1): Item[] => items.map(([name, u]) => ({ name, g: u * x * FOODS[name][4], label: '' }));
const meta = (n: string, k: number) => META[n]?.[k] || '', MAIN = ['beef', 'poultry', 'pork', 'fish', 'shell', 'eggs', 'beans', 'tofu', 'lamb'];
export const vegCups = (items: Item[]) => items.reduce((a, x) => a + (+meta(x.name, 3) ? x.g / +meta(x.name, 3) : 0), 0);
export type Facts = { all: Amount[]; kcal: number; protein: number; net: number; fiber: number; sat: number; na: number; veg: number; main: string; groups: string[]; allergens: string[]; keto: boolean; med: boolean; plant: boolean; any: boolean };
const seen = new WeakMap<Recipe, Facts>();
export function facts(r: Recipe): Facts {
  const old = seen.get(r); if (old) return old;
  const items = gramsOf(r.items), all = amounts(items), kinds = r.items.map(([n]) => meta(n, 2)), net = netCarbs(all), v = (k: string) => all[NUTS.findIndex(n => n[0] === k)].v, has = (...x: string[]) => r.items.some(([n]) => x.includes(n));
  // The main protein is the food that brings the most. Two spoons of cheese don't make it a cheese dish.
  const main = r.items.filter(([n]) => MAIN.includes(meta(n, 2))).sort((a, b) => FOODS[b[0]][4] * b[1] * FOODS[b[0]][5][1]! - FOODS[a[0]][4] * a[1] * FOODS[a[0]][5][1]!)[0], m = main ? meta(main[0], 2) : '';
  const f: Facts = { all, kcal: v('kcal'), protein: v('protein'), net, fiber: v('fiber'), sat: v('sat'), na: v('na'), veg: vegCups(items), main: m,
    groups: [...new Set(kinds.filter(k => MAIN.includes(k) && (k !== 'eggs' || k === m)))], allergens: [...new Set(r.items.flatMap(([n]) => meta(n, 1).split('')))].filter(Boolean),
    keto: net <= 12, plant: !kinds.some(k => k && k !== 'beans' && k !== 'tofu'), any: false,
    med: !kinds.some(k => ['beef', 'pork', 'lamb'].includes(k)) && !has('Butter', 'Heavy cream', 'Cream cheese', 'Coconut milk', 'Tamari', 'Barbecue sauce', 'Hot sauce', 'Mayonnaise') && v('sat') <= 8 && v('fiber') >= 3 && (has('Olive oil') || ['fish', 'beans'].includes(m)) };
  f.any = r.set !== 'k' || f.fiber >= 5; seen.set(r, f); return f;
}
export const fits = (r: Recipe, style: string) => { const f = facts(r); return style === 'keto' ? f.keto : style === 'med' ? f.med : style === 'plant' ? f.plant : f.any; };
export const blocked = (r: Recipe, w: Want) => facts(r).allergens.filter(a => w.avoid.includes(a));
export const pool = (w: Want, saved?: Recipes) => library(saved).filter(r => fits(r, w.style) && !r.items.some(([n]) => w.not?.includes(n)) && !blocked(r, w).length && (!w.cook || r.a <= w.cook) && facts(r).groups.every(g => w.likes.includes(g)) && (!!facts(r).main || !!r.own));
// How one serving measures up. The limits leave room for the rest of the day.
const cups = (v: number) => { const n = Math.round(v * 10) / 10; return `${n} ${n === 1 ? 'cup' : 'cups'}`; };
export type Check = { label: string; value: string; ok: boolean; say: string };
export function checks(r: Recipe, style: string): Check[] {
  const f = facts(r), g = (x: number) => Math.round(x) + ' g';
  return [...(style === 'keto' ? [{ label: 'Net carbs', value: g(f.net), ok: f.net <= 12, say: f.net <= 12 ? 'Fits keto' : 'High for keto. Aim for 12 g or less.' }] : []),
    { label: 'Protein', value: g(f.protein), ok: f.protein >= 20, say: f.protein >= 20 ? 'Plenty' : 'Low. Aim for 20 g or more.' },
    { label: 'Vegetables', value: cups(f.veg), ok: f.veg >= 0.95, say: f.veg >= 0.95 ? 'A cup or more' : 'Add up to a cup or more' },
    { label: 'Fiber', value: g(f.fiber), ok: f.fiber >= (style === 'keto' ? 3 : 5), say: f.fiber >= 8 ? 'High' : f.fiber >= (style === 'keto' ? 3 : 5) ? 'Good' : 'Low. Vegetables, beans, nuts and seeds add it.' },
    { label: 'Sodium', value: Math.round(f.na).toLocaleString() + ' mg', ok: f.na <= 1150, say: f.na <= 1150 ? 'Under half a day’s limit' : 'More than half a day’s limit' }];
}

/* ---- the week ---- */
const utc = (d: string) => { const [y, m, n] = d.split('-').map(Number); return Date.UTC(y, m - 1, n) / 864e5; }, dayAt = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);
const chance = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return ((h >>> 0) + 1) / 4294967298; };
let runKey = '', runOf: unknown[] = [], run: string[] = [];
// The picks from `start` to `date`, one after the other, so that each knows what came before. The same answers give the same week on every device.
// A new rating or recipe counts from a week later, so the days already on screen and on the grocery list stay put.
export function picks(w: Want, saved: Recipes, made: Rated, start: string, date: string, meals: number): string[] {
  const key = JSON.stringify([w.style, w.likes, w.avoid, w.cook, start, meals]), a = utc(start), last = (utc(date) - a + 1) * meals;
  if (key !== runKey || runOf[0] !== saved || runOf[1] !== made) { runKey = key; runOf = [saved, made]; run = []; }
  if (run.length < last) {
    const all = pool(w, saved).map(r => ({ n: r.n, main: facts(r).main, from: r.since ? utc(r.since) + 7 : 0, stars: Object.entries(made).filter(([k, x]) => !x.off && x.r > 0 && k.slice(11) === r.n).map(([k, x]) => [utc(k.slice(0, 10)) + 7, x.r]) })), main = Object.fromEntries(all.map(x => [x.n, x.main]));
    while (all.length && run.length < last) {
      const i = run.length, day = a + Math.floor(i / meals), rate = (x: typeof all[0]) => { const l = x.stars.filter(s => s[0] <= day); return l.length ? l.reduce((p, s) => p + s[1], 0) / l.length : 0; };
      const open = all.filter(x => x.from <= day), base = open.length ? open : all, back = (n: number) => run.slice(Math.max(0, i - n), i), sea = (n: string) => ['fish', 'shell'].includes(main[n]), tries = [(x: typeof all[0]) => !(rate(x) > 0 && rate(x) < 2.5), (x: typeof all[0]) => !back(Math.min(14 * meals, Math.floor(base.length * 0.65))).includes(x.n), (x: typeof all[0]) => x.main !== main[run[i - 1]], (x: typeof all[0]) => back(3 * meals).some(sea) || sea(x.n)]; // seafood about twice a week, as the U.S. guidelines advise
      let l = base; for (const t of tries) { const n = l.filter(t); if (n.length) l = n; }
      const score = (x: typeof all[0]) => (rate(x) >= 4 ? 2.5 : 1) / -Math.log(chance(dayAt(day) + '.' + (i % meals) + '|' + x.n));
      run.push(l.reduce((p, x) => score(x) > score(p) ? x : p).n);
    }
  }
  return run.slice(last - meals, last);
}
// What to offer in place of a meal: nothing that is already in the days on screen, liked meals first, then the same main food.
export function swaps(w: Want, saved: Recipes, made: Rated, now: string, week: string[], id: string, count = 6): Recipe[] {
  const cur = recipe(now, saved), avg = (n: string) => { const l = Object.entries(made).filter(([k, x]) => !x.off && x.r > 0 && k.slice(11) === n).map(([, x]) => x.r); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0; };
  const l = pool(w, saved).filter(r => !week.includes(r.n) && !(avg(r.n) > 0 && avg(r.n) < 2.5)).map(r => ({ r, s: (avg(r.n) >= 4 ? 3 : 0) + (r.own ? 1 : 0) + chance(id + r.n) + (cur && facts(r).main === facts(cur).main ? 0.4 : 0) })).sort((a, b) => b.s - a.s), out: typeof l = [], n: Record<string, number> = {};
  for (const x of l) { const m = facts(x.r).main; if ((n[m] = (n[m] || 0) + 1) <= 2) out.push(x); } // at most two of a kind, so that there is a real choice
  return [...out, ...l.filter(x => !out.includes(x))].slice(0, count).map(x => x.r);
}

/* ---- how much ---- */
// Servings on one's own plate, in halves, to reach the protein target with what the day has room for. Keto stays at 25 g net or less a meal.
export function plateSize(r: Recipe, protein: number, meals: number, style: string): number {
  const f = facts(r); if (!protein || !f.protein) return 1;
  let n = Math.min(2.5, Math.max(1, Math.round(((protein / meals) * (meals === 1 ? 0.95 : 0.8)) / f.protein * 2) / 2)); while (style === 'keto' && n > 1 && f.net * n > 25) n -= 0.5; return n;
}
const FR: [number, string][] = [[0, ''], [0.125, '⅛'], [0.25, '¼'], [0.333, '⅓'], [0.5, '½'], [0.667, '⅔'], [0.75, '¾'], [1, '']];
export const frac = (v: number) => { let w = Math.floor(v + 1e-6), f = v - w; if (v >= 10) return String(Math.round(v)); let b = FR.reduce((p, x) => Math.abs(x[0] - f) < Math.abs(p[0] - f) - 1e-9 ? x : p); if (b[0] === 1) { w++; b = FR[0]; } return !w && !b[1] ? '⅛' : (w || '') + b[1]; };
const many = (v: number, a: string, b: string) => `${frac(v)} ${v > 1.06 ? b : a}`, up = (v: number, step: number) => Math.ceil(v / step - 0.05) * step || step;
const DRY: Record<string, number> = { 'Brown rice': 3, 'White rice': 3, Quinoa: 3 };
// An amount for cooking. Meat and fish are weighed raw, as they are bought.
export function amount(name: string, units: number, si = false): string {
  const [, , a, b, g] = FOODS[name], buy = meta(name, 4);
  if (buy.startsWith('raw')) { const raw = (units * g) / +buy.slice(4); return si ? `${Math.round(raw / 10) * 10} g raw` : raw < 425 ? `${Math.max(1, Math.round(raw / 28.35))} oz raw` : `${frac(Math.round((raw / 453.6) * 4) / 4)} lb raw`; }
  if (a === 'oz' || a === 'slice' || a === 'stalk' || /^(large|medium)/.test(a)) units = Math.max(units < 0.38 ? 0.25 : 0.5, units < 0.38 ? 0 : Math.round(units * 2) / 2); // nobody measures an eighth of an egg
  if (a === 'tsp' && units >= 3) return `${frac(units / 3)} tbsp`; if (a === 'tbsp' && units >= 4) return many(units / 16, 'cup', 'cups');
  const dry = DRY[name] ? ` (${many(units / DRY[name], 'cup', 'cups')} dry)` : name === 'Whole-wheat pasta' || name === 'Egg noodles' ? ` (${frac((units * g) / 66)} oz dry)` : '';
  return many(units, a, b) + dry;
}
export type Buy = { name: string; aisle: string; text: string };
export const AISLES: [string, string][] = [['P', 'Produce'], ['M', 'Meat and fish'], ['D', 'Dairy and eggs'], ['F', 'Frozen'], ['B', 'Bread, rice and pasta'], ['C', 'Pantry']];
export function shopping(list: { r: Recipe; servings: number; sides?: Item[] }[], si = false): { buy: Buy[]; pantry: string[] } {
  const sum: Record<string, number> = {}, extra = new Set<string>();
  for (const { r, servings, sides } of list) { sides?.forEach(x => sum[x.name] = (sum[x.name] || 0) + x.g / FOODS[x.name][4]); r.items.forEach(([n, u]) => sum[n] = (sum[n] || 0) + u * servings); r.pantry.split(/, | or /).map(x => x.trim().toLowerCase()).filter(Boolean).forEach(x => extra.add(x)); }
  const text = (name: string, u: number) => {
    const [, , a, b, g] = FOODS[name], [how, per, one, more] = meta(name, 4).split(':'), w = u * g;
    if (how === 'raw' || how === 'lb') { const r = how === 'raw' ? w / +per : w; return si ? `${up(r, 50)} g` : `${frac(up(r / 453.6, 0.25))} lb`; }
    if (how === 'u') { const n = w / +per, v = /cup/.test(one) ? up(n, 0.25) : up(n, 1); const pack = one.match(/^([\d.]+ (?:oz|lb)) (\w+)$/); return pack ? `${v} ${v > 1 ? more.split(' ').pop() : pack[2]} (${pack[1]})` : many(v, one, more); }
    if (how === 'n') { const v = up(u, 1); return `${v} ${v > 1 ? b : a}`.replace(/(medium|large) /, ''); }
    return how === 'oz' ? (si ? `${up(w, 10)} g` : `${up(u, 1)} oz`) : amount(name, u).replace(' (', ', (');
  };
  return { buy: Object.entries(sum).map(([name, u]) => ({ name, aisle: meta(name, 0), text: text(name, u) })).sort((a, b) => a.name.localeCompare(b.name)), pantry: [...extra].sort() };
}
// The day's average over the planned meals, against the person's targets. Only what these meals bring.
export function weekCheck(list: { r: Recipe; servings: number; sides?: Item[] }[], days: number, t: { protein: number; kcal: number } | null, style: string, avoid: string[]): { rows: Check[]; low: string[]; add: Item[] } {
  const items = list.flatMap(x => [...gramsOf(x.r.items, x.servings / days), ...(x.sides || []).map(y => ({ ...y, g: y.g / days }))]), a = amounts(items), v = (k: string) => a[NUTS.findIndex(n => n[0] === k)].v, net = netCarbs(a), veg = vegCups(items), g = (x: number) => Math.round(x) + ' g';
  const rows: Check[] = [...(t?.protein ? [{ label: 'Protein', value: g(v('protein')), ok: v('protein') >= t.protein * 0.8, say: `Aim ${t.protein} g` }] : []), ...(t ? [{ label: 'Calories', value: (Math.round(v('kcal') / 10) * 10).toLocaleString(), ok: v('kcal') >= t.kcal * 0.8, say: `Aim ${t.kcal.toLocaleString()}` }] : []),
    ...(style === 'keto' ? [{ label: 'Net carbs', value: g(net), ok: net <= 30, say: 'Aim 20 to 30 g' }] : []), { label: 'Vegetables', value: cups(veg), ok: veg >= 2.45, say: 'Aim 2½ cups' }, { label: 'Fiber', value: g(v('fiber')), ok: v('fiber') >= 25, say: 'Aim 28 g' }, { label: 'Sodium', value: Math.round(v('na')).toLocaleString() + ' mg', ok: v('na') <= 2300, say: 'Limit 2,300 mg' }];
  const short = NUTS.map((n, k) => ({ n, k, p: a[k].v / (n[3] || 1) })).filter(x => (x.n[4] !== 'macro' || x.n[0] === 'fiber') && x.n[0] !== 'na' && x.p < 0.6).sort((p, q) => p.p - q.p);
  const add = extras(style || 'any', avoid).filter(x => x.name !== 'Olive oil' || (t && v('kcal') < t.kcal * 0.8)).map(x => { const y = amounts([x]); return { x, s: short.reduce((p, o) => p + Math.min(0.4, y[o.k].v / o.n[3]), 0) }; }).sort((p, q) => q.s - p.s).slice(0, 3).map(o => o.x);
  return { rows, low: short.slice(0, 5).map(x => x.n[1]), add };
}
// Foods to pick from when making or changing a recipe
export const foodList = () => Object.keys(FOODS).sort((a, b) => a.localeCompare(b));
