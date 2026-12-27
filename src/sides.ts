// Sides that bring a plate up to enough food. Kept by planned meal, as portions of each food. No UI. The web version embeds this same file.
import { amounts, extras, FOODS, item, netCarbs, NUTS, type Item } from './food';
import { gramsOf, type Recipe } from './recipes';

export type Plate = Record<string, number>; // food: portions
export type Sides = Record<string, Plate>; // by planned meal
export const MOST = 3;
export type Eater = { style: string; avoid: string[]; aim: number }; // aim: calories for this meal, 0 when there is no target
const kcal = (l: Item[]) => amounts(l)[0].v;
// What was added, in the plan's own foods. Anything the person has since left out is dropped.
export const onPlate = (x: Plate | undefined, e: Pick<Eater, 'style' | 'avoid'>): Item[] => !x ? [] : extras(e.style, e.avoid).flatMap(y => { const n = Math.min(MOST, Math.floor(x[y.name] || 0)); return n > 0 ? [item(y.name, (y.g / FOODS[y.name][4]) * n)] : []; });
export const change = (x: Plate | undefined, food: string, d: number): Plate => { const n = Math.min(MOST, Math.max(0, (x?.[food] || 0) + d)), o = { ...x, [food]: n }; if (!n) delete o[food]; return o; };
// with: the other courses of the same meal
export const plateKcal = (r: Recipe, servings: number, l: Item[], w: Item[] = []) => kcal(gramsOf(r.items, servings)) + kcal(l) + kcal(w);
// "1 oz almonds", "2 large eggs"
export const sideText = (x: Item) => x.name === 'Olive oil' ? `${x.label} olive oil to drizzle` : x.label.includes(x.name.toLowerCase().replace(/s$/, '')) ? x.label : `${x.label} ${x.name === 'Greek yogurt' ? x.name : x.name.toLowerCase()}`;
// Enough is nine tenths of the aim
export const short = (r: Recipe, servings: number, x: Plate | undefined, e: Eater, w: Item[] = []) => e.aim > 0 && plateKcal(r, servings, onPlate(x, e), w) < e.aim * 0.9;

// Adds to what is there until the plate is enough. It favors foods that bring what the plate lacks, keeps keto within its carbs, and varies from day to day.
export function roundOut(r: Recipe, servings: number, x: Plate | undefined, e: Eater, carbs: number, lately: string[] = [], w: Item[] = []): Plate {
  let out: Plate = { ...x };
  const all = extras(e.style, e.avoid), base = [...gramsOf(r.items, servings), ...w];
  for (let k = 0; k < 8 && short(r, servings, out, e, w); k++) {
    const now = [...base, ...onPlate(out, e)], a = amounts(now), room = e.aim * 1.05 - a[0].v;
    const best = all.map(y => {
      const n = out[y.name] || 0, b = amounts([y]); if (n >= 2 || b[0].v > room || (e.style === 'keto' && netCarbs(amounts([...now, y])) > Math.max(carbs, netCarbs(a)))) return { y, s: -1 };
      const fills = NUTS.reduce((s, q, i) => (q[4] === 'macro' && !['fiber', 'protein'].includes(q[0])) || q[0] === 'na' || !q[3] ? s : s + Math.min(Math.max(0, 1 - a[i].v / q[3]), b[i].v / q[3]), 0);
      return { y, s: (fills + b[0].v / 400) * (n ? 0.45 : 1) * (lately.includes(y.name) ? 0.6 : 1) };
    }).sort((p, q) => q.s - p.s)[0];
    if (!best || best.s < 0) break;
    out = change(out, best.y.name, 1);
  }
  return out;
}
