// When someone swaps an ingredient, the recipe's name and steps follow. No UI. The web version embeds this same file.
import { META } from './food';

type Items = [name: string, units: number][];
// How a food is called in a name: the word to write, its plural, and every wording to look for, longest first
const CALL: Record<string, [word: string, plural: string, ...find: string[]]> = {
  'Firm tofu': ['tofu', 'tofu', 'firm tofu', 'tofu'], 'Chicken breast': ['chicken', 'chicken', 'chicken breasts', 'chicken breast', 'chicken'], 'Chicken thighs': ['chicken', 'chicken', 'chicken thighs', 'chicken'], 'Chicken wings': ['chicken wings', 'chicken wings', 'chicken wings', 'wings', 'chicken'],
  'Ground beef': ['beef', 'beef', 'ground beef', 'beef'], 'Stew beef': ['beef', 'beef', 'stew beef', 'beef'], 'Chuck roast': ['beef', 'beef', 'chuck roast', 'beef'], 'Flank steak': ['steak', 'steak', 'flank steak', 'steak', 'beef'], 'Sirloin steak': ['steak', 'steak', 'sirloin steak', 'sirloin', 'steak', 'beef'],
  'Ground turkey': ['turkey', 'turkey', 'ground turkey', 'turkey'], 'Ground pork': ['pork', 'pork', 'ground pork', 'pork'], 'Pork tenderloin': ['pork', 'pork', 'pork tenderloin', 'pork'], 'Pork shoulder': ['pork', 'pork', 'pork shoulder', 'pork'], 'Pork chops': ['pork chops', 'pork chops', 'pork chops', 'chops', 'pork'],
  'Pork sausage': ['sausage', 'sausage', 'sausage'], 'Smoked sausage': ['sausage', 'sausage', 'smoked sausage', 'sausage'], 'Ground lamb': ['lamb', 'lamb', 'ground lamb', 'lamb'], 'Canned tuna': ['tuna', 'tuna', 'canned tuna', 'tuna'], Cod: ['cod', 'cod', 'cod', 'fish'], Tilapia: ['tilapia', 'tilapia', 'tilapia', 'fish'], Salmon: ['salmon', 'salmon', 'salmon', 'fish'],
  Eggs: ['egg', 'eggs', 'eggs', 'egg'], Chickpeas: ['chickpea', 'chickpeas', 'chickpeas', 'chickpea'], Lentils: ['lentil', 'lentils', 'lentils', 'lentil'], 'Black beans': ['black bean', 'black beans', 'black beans', 'black bean', 'beans', 'bean'], 'White beans': ['white bean', 'white beans', 'white beans', 'white bean', 'beans', 'bean'], 'Kidney beans': ['kidney bean', 'kidney beans', 'kidney beans', 'kidney bean', 'beans', 'bean'],
  'Cauliflower rice': ['cauliflower rice', 'cauliflower rice', 'cauliflower rice', 'cauliflower'], 'Sweet potatoes': ['sweet potato', 'sweet potatoes', 'sweet potatoes', 'sweet potato'], Potatoes: ['potato', 'potatoes', 'potatoes', 'potato'], 'Whole-wheat pasta': ['pasta', 'pasta', 'pasta', 'spaghetti', 'noodles', 'ziti'], 'Egg noodles': ['noodles', 'noodles', 'egg noodles', 'noodles', 'noodle'],
  'Brown rice': ['rice', 'rice', 'brown rice', 'rice'], 'White rice': ['rice', 'rice', 'white rice', 'rice'], 'Salad greens': ['greens', 'greens', 'salad greens', 'greens'], Cashews: ['cashew', 'cashews', 'cashews', 'cashew'], Almonds: ['almond', 'almonds', 'almonds', 'almond'], Walnuts: ['walnut', 'walnuts', 'walnuts', 'walnut'], Pecans: ['pecan', 'pecans', 'pecans', 'pecan'], 'Peanut butter': ['peanut', 'peanut butter', 'peanut butter', 'peanut'],
  'Sun-dried tomatoes': ['sun-dried tomato', 'sun-dried tomatoes', 'sun-dried tomatoes', 'sun-dried tomato'], Tomatoes: ['tomato', 'tomatoes', 'tomatoes', 'tomato'], Mushrooms: ['mushroom', 'mushrooms', 'mushrooms', 'mushroom'], 'Bell peppers': ['pepper', 'peppers', 'bell peppers', 'bell pepper', 'peppers', 'pepper'], Avocado: ['avocado', 'avocados', 'avocados', 'avocado'], Apples: ['apple', 'apples', 'apples', 'apple'], Carrots: ['carrot', 'carrots', 'carrots', 'carrot'],
};
const PROPER = /^(Buffalo|Philly|Greek|Cajun|French|Parmesan|Alfredo|Tuscan|Cobb)\b/, MAIN = ['beef', 'poultry', 'pork', 'fish', 'shell', 'eggs', 'beans', 'tofu', 'lamb'];
const call = (n: string) => CALL[n] || [n.toLowerCase(), n.toLowerCase(), n.toLowerCase()], kind = (n: string) => META[n]?.[2] || '';
const role = (n: string) => / broth$/.test(n) ? 'other' : META[n]?.[0] === 'B' ? 'carb' : MAIN.includes(kind(n)) ? 'main' : kind(n) === 'dairy' ? 'dairy' : +(META[n]?.[3] || 0) > 0 || 'PF'.includes(META[n]?.[0] || '-') ? 'veg' : 'other';
const side = (n: string) => ['carb', 'veg'].includes(role(n));
const esc = (x: string) => x.replace(/[-]/g, '\\-'), word = (x: string, flags = 'i') => new RegExp(`(^|[^\\w-])(${esc(x)})(?![\\w])`, flags), cap = (x: string) => x[0].toUpperCase() + x.slice(1);

// What went out, and what came in for it
function trades(from: Items, to: Items): { out: string; into?: string }[] {
  const has = (l: Items, n: string) => l.some(x => x[0] === n), gone = from.map(x => x[0]).filter(n => !has(to, n)), fresh = to.map(x => x[0]).filter(n => !has(from, n)), take = (ok: (n: string) => boolean) => { const i = fresh.findIndex(ok); return i < 0 ? undefined : fresh.splice(i, 1)[0]; };
  const first = gone.map(out => ({ out, into: take(n => role(n) === role(out) && role(out) !== 'other') }));
  return first.map(x => x.into || !side(x.out) ? x : { ...x, into: take(side) });
}
// The wording of a food in a text, unless a food that is still there goes by it too
const wordings = (n: string, kept: string[]) => call(n).slice(2).filter(w => !kept.some(k => call(k).slice(2).includes(w)));
const hide = (text: string, kept: string[]) => { const store: string[] = []; for (const w of kept.flatMap(k => call(k).slice(2)).filter(x => x.includes(' ')).sort((a, b) => b.length - a.length)) text = text.replace(word(w, 'gi'), (_, a, b) => { store.push(b); return `${a}\u0001${store.length - 1}\u0002`; }); return { text, back: (t: string) => t.replace(/\u0001(\d+)\u0002/g, (_, i) => store[+i]) }; };
const like = (old: string, n: string) => { const [one, many] = call(n), t = /[^s]s$/.test(old) && old !== 'asparagus' ? many : one; return /^[A-Z]/.test(old) ? cap(t) : t; };

export function retitle(name: string, from: Items, to: Items): string {
  const kept = to.map(x => x[0]).filter(n => from.some(x => x[0] === n)), h = hide(name, kept); let t = h.text, lead = '';
  for (const { out, into } of trades(from, to)) {
    const w = wordings(out, kept).find(x => word(x).test(t));
    if (into && w) { if (w === 'fish' && kind(into) === 'fish') continue; if (word(call(into)[0]).test(t.replace(word(w), ' ')) && role(into) === role(out)) t = drop(t, w); else t = t.replace(word(w), (_, a, b) => a + like(b, into)); }
    else if (into) { if (role(out) === 'main' && !lead && call(into)[0] !== call(out)[0] && !word(call(into)[0]).test(t)) lead = call(into)[0]; }
    else if (w) t = drop(t, w);
  }
  t = h.back(t).replace(/\s+/g, ' ').trim(); if (lead) t = `${cap(lead)} ${PROPER.test(t) ? t : t[0].toLowerCase() + t.slice(1)}`;
  return t ? cap(t) : name;
}
// Takes a food out of a name together with its "and", "with" or comma. A name that leans on the word stays whole.
function drop(t: string, w: string): string {
  const x = esc(w);
  for (const [re, by] of [[`,? (?:and|with) ${x}$`, ''], [`, ${x}(?= and |,)`, ''], [` and ${x}(?= with |$)`, ''], [`^${x} and `, ''], [`^${x}, `, ''], [`^${x} with `, ''], [`^${x} (?=\\w+)`, '']] as const) { const r = new RegExp(re, 'i'); if (r.test(t)) return cap(t.replace(r, by)); }
  return t;
}

const GROUND = /^Ground |sausage/i;
const heat = (n: string) => { const k = kind(n); return role(n) !== 'main' || n === 'Canned tuna' ? 0 : k === 'poultry' ? 165 : ['beef', 'pork', 'lamb'].includes(k) ? n === 'Ham' || GROUND.test(n) ? 160 : 145 : k === 'fish' ? 145 : 0; }; // USDA's safe minimums
export function resteps(steps: string[], from: Items, to: Items): string[] {
  const l = trades(from, to), kept = to.map(x => x[0]).filter(n => from.some(x => x[0] === n)); let out = steps; if (!l.some(x => x.into)) return steps;
  for (const { out: o, into } of l) if (into) out = out.map(s => { const h = hide(s, kept); let t = h.text; for (const w of wordings(o, kept)) t = t.replace(word(w, 'gi'), (_, a, b) => a + like(b, into)); return h.back(t); });
  const hot = l.filter(x => x.into && heat(x.into) && heat(x.into) !== heat(x.out)).map(x => x.into!), alone = !kept.some(heat);
  for (const n of hot) { const f = heat(n); let done = false; if (alone) out = out.map(s => s.replace(/\b1[3-7]\d(?=°F)/g, () => { done = true; return String(f); })); if (!done) out = [...out, `Before you serve it, check that the ${call(n)[1]} ${/s$/.test(call(n)[1]) ? 'have' : 'has'} reached ${f}°F in the middle.`]; }
  for (const n of l.map(x => x.into)) if (n === 'Shrimp') out = [...out, 'Cook the shrimp until they are firm and no longer see-through.'];
  return out;
}
