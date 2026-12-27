// The rest of an eating window: something to open with, a side and a finish around the main dish. The app picks them so that the evening adds up to enough food. No UI. The web version embeds this same file.
import { amounts, FOODS, META, NUTS } from './food';
import { facts, gramsOf, type Part, type Recipe, type Want } from './recipes';

export type Slot = 'first' | 'side' | 'end';
export const SLOTS: [Slot, string][] = [['first', 'First'], ['side', 'Side'], ['end', 'Finish']];
// slot | name | active minutes | foods for one person | from the pantry | how
const LINES = `first|Broth and soft-boiled eggs|8|Chicken broth 1,Eggs 2,Green onions 1|black pepper|Boil the eggs 7 minutes, then cool and peel them. Warm the broth and add the eggs, halved, with the green onions.
first|Spinach egg drop soup|8|Chicken broth 1.5,Eggs 2,Spinach 2,Sesame oil 1|ginger|Bring the broth to a simmer with a little ginger. Stir in the spinach, then pour in the beaten eggs in a thin stream. They set in a minute. Finish with the sesame oil.
first|Creamy tomato soup|10|Canned tomatoes 0.75,Heavy cream 3,Butter 1|garlic powder, basil|Simmer the tomatoes and butter with the spices for 8 minutes. Blend, then stir in the cream.
first|Avocado with lemon and seeds|3|Avocado 1,Lemon 1,Pumpkin seeds 1|salt|Halve the avocado. Add the lemon, a pinch of salt and the seeds, and eat it with a spoon.
first|Cottage cheese and cucumber|3|Cottage cheese 0.5,Cucumber 1,Olive oil 1|black pepper, dill|Spoon the cottage cheese over sliced cucumber. Add the oil, pepper and dill.
first|Broccoli cheese soup|12|Broccoli 1.5,Chicken broth 1,Cheddar 1.5,Heavy cream 2|mustard powder|Simmer the chopped broccoli in the broth for 8 minutes. Take it off the heat and stir in the cream and cheese until smooth.
first|Tomato and mozzarella plate|3|Tomatoes 1,Mozzarella 2,Olive oil 1|basil, salt|Slice the tomato and cheese. Add the oil, basil and a pinch of salt.
first|Vegetable soup with olive oil|10|Zucchini 1,Celery 1,Canned tomatoes 0.5,Vegetable broth 1,Olive oil 1|Italian seasoning|Chop the vegetables and simmer them in the broth for 10 minutes. Pour the oil over the bowl.
first|Mushroom and greens broth|8|Chicken broth 1.5,Mushrooms 1,Spinach 2,Sesame oil 1|garlic powder|Simmer the sliced mushrooms in the broth for 6 minutes. Stir in the spinach and sesame oil.
first|Tuna and cucumber bites|5|Canned tuna 3,Mayonnaise 1,Cucumber 1|black pepper|Mix the drained tuna with the mayonnaise and spoon it on cucumber slices.
first|Deviled eggs|10|Eggs 3,Mayonnaise 2,Mustard 1|paprika|Boil the eggs 10 minutes, cool and peel them. Mash the yolks with the mayonnaise and mustard, and spoon it back into the whites.
first|Avocado egg salad|8|Eggs 2,Avocado 0.5,Mayonnaise 1,Celery 1|black pepper, salt|Boil the eggs 10 minutes, cool and peel them. Chop them with the celery and mash in the avocado and mayonnaise.
first|Tuna-stuffed avocado|5|Canned tuna 3,Avocado 1,Mayonnaise 1,Lemon 1|black pepper|Mix the drained tuna with the mayonnaise and lemon. Spoon it into the avocado halves.
first|Shrimp with lime and avocado|6|Shrimp 4,Avocado 0.75,Lime 1,Olive oil 1|chili powder, cilantro|Toss cooked, chilled shrimp with the oil, lime and chili powder. Serve it over the sliced avocado.
first|Guacamole and cucumber|6|Avocado 1,Lime 1,Olive oil 1,Cucumber 0.5|cilantro, salt|Mash the avocado with the lime, oil and salt. Scoop it up with cucumber slices.
first|Edamame with sea salt|5|Edamame 1|sea salt|Boil the edamame 4 minutes, drain, and add a pinch of salt.
first|Lentil and tomato soup|10|Lentils 0.5,Carrots 0.5,Canned tomatoes 0.5,Vegetable broth 1,Olive oil 1|cumin|Simmer everything but the oil for 10 minutes. Pour the oil over the bowl.
first|White bean and kale soup|10|White beans 0.5,Kale 2,Vegetable broth 1,Olive oil 1|garlic powder, black pepper|Simmer the beans, kale and broth for 8 minutes. Pour the oil over the bowl.
first|Chickpea dip and vegetables|8|Chickpeas 0.5,Tahini 1,Lemon 1,Carrots 1,Cucumber 0.5,Olive oil 0.5|garlic powder, cumin|Blend the chickpeas, tahini, lemon and oil with a splash of water. Eat it with the vegetables.
side|Green salad with avocado and seeds|5|Salad greens 3,Avocado 0.5,Pumpkin seeds 1,Olive oil 1.5,Lemon 1|salt, black pepper|Toss the greens with the oil and lemon. Top with the avocado and seeds.
side|Roasted broccoli with Parmesan|5|Broccoli 2,Olive oil 1,Parmesan 3|garlic powder|Toss the broccoli with the oil and garlic powder. Roast at 425°F for 18 minutes, then add the cheese.
side|Creamed spinach|10|Spinach 6,Cream cheese 1,Heavy cream 2,Parmesan 2|nutmeg, garlic powder|Wilt the spinach in a pan and pour off the water. Stir in the rest until it is smooth.
side|Cucumber, tomato and feta salad|5|Cucumber 1,Tomatoes 0.5,Feta 1.5,Olives 6,Olive oil 1|oregano|Chop the vegetables and toss them with the rest.
side|Green beans with almonds|8|Green beans 1.5,Almonds 1,Olive oil 1|garlic powder, salt|Cook the beans in the oil for 6 minutes. Add the chopped almonds and stir 1 minute more.
side|Crunchy cabbage slaw|6|Cabbage 1.5,Carrots 0.25,Mayonnaise 1.5,Pumpkin seeds 0.5,Lemon 1|black pepper|Shred the cabbage and carrot. Toss with the mayonnaise and lemon, and top with the seeds.
side|Brussels sprouts with bacon|8|Brussels sprouts 1.5,Bacon 2,Olive oil 1|black pepper|Halve the sprouts and toss them with the oil and chopped bacon. Roast at 425°F for 20 minutes.
side|Buttered mushrooms|8|Mushrooms 2,Butter 1.5,Parmesan 2|thyme, garlic powder|Cook the mushrooms in the butter for 8 minutes, until brown. Add the cheese and thyme.
side|Kale salad with walnuts|6|Kale 3,Walnuts 1,Olive oil 1.5,Lemon 1.5,Parmesan 2|salt|Rub the kale with the oil and lemon for a minute, until it softens. Top with the walnuts and cheese.
side|Garlic collards|10|Collards 4,Olive oil 1.5,Lemon 1|garlic powder, red pepper flakes|Slice the leaves thin. Cook them in the oil for 6 minutes with the spices and finish with the lemon.
side|Cauliflower mash|8|Cauliflower 2,Butter 1,Cream cheese 1|garlic powder, salt|Steam the cauliflower 10 minutes, until soft. Drain it well and mash it with the rest.
side|Asparagus with almonds|8|Asparagus 8,Olive oil 1.5,Almonds 1|garlic powder, salt|Roast the asparagus in the oil at 425°F for 12 minutes. Top it with the chopped almonds.
side|Garlic spinach with pumpkin seeds|6|Spinach 6,Olive oil 1.5,Pumpkin seeds 1|garlic powder|Wilt the spinach in the oil with the garlic powder. Top it with the seeds.
side|Zucchini in pesto|8|Zucchini 1.5,Pesto 2,Olive oil 1|black pepper|Cook the sliced zucchini in the oil for 6 minutes. Take it off the heat and stir in the pesto.
side|Roasted cauliflower with tahini|5|Cauliflower 1.5,Olive oil 1.5,Tahini 1|cumin, salt|Toss the florets with the oil and cumin. Roast at 425°F for 25 minutes and drizzle with the tahini.
side|Roasted radishes in olive oil|5|Radishes 1.5,Olive oil 1.5,Pumpkin seeds 0.5|thyme, salt|Halve the radishes and toss them with the oil and thyme. Roast at 425°F for 20 minutes and add the seeds.
side|Brown rice with spinach|6|Brown rice 1,Spinach 2,Olive oil 1|garlic powder|Wilt the spinach in the oil and stir in the cooked rice.
side|Roasted sweet potato|3|Sweet potatoes 1.5,Olive oil 1|smoked paprika|Cut it into wedges and toss with the oil and paprika. Roast at 425°F for 25 minutes.
side|Roasted potatoes|5|Potatoes 1,Olive oil 1|rosemary, salt|Cut into chunks and toss with the oil and rosemary. Roast at 425°F for 30 minutes.
side|Tomato toast|4|Whole-wheat bread 2,Tomatoes 0.5,Olive oil 1|garlic, salt|Toast the bread and rub it with a cut clove of garlic. Add the chopped tomato and oil.
side|Quinoa and herb salad|6|Quinoa 1,Cucumber 0.5,Tomatoes 0.5,Olive oil 1,Lemon 1|parsley, salt|Chop the vegetables and toss them with the cooked quinoa and the rest.
side|Black bean and corn salad|5|Black beans 0.5,Corn 0.5,Bell peppers 0.5,Olive oil 1,Lime 1|cumin, cilantro|Rinse the beans, chop the pepper and toss it all together.
end|Greek yogurt, raspberries and almonds|2|Greek yogurt 0.5,Raspberries 0.5,Almonds 1||Top the yogurt with the berries and chopped almonds.
end|Cheddar and walnuts|1|Cheddar 1.5,Walnuts 1||Put them on a plate and take your time.
end|Celery and peanut butter|2|Celery 2,Peanut butter 2||Fill the celery with the peanut butter.
end|Strawberries and cream|3|Strawberries 0.5,Heavy cream 3|vanilla|Slice the berries and pour the cream over them, or whip it first.
end|Ricotta with raspberries and pecans|2|Ricotta 0.5,Raspberries 0.25,Pecans 1|cinnamon|Top the ricotta with the berries, nuts and a little cinnamon.
end|Almonds and pumpkin seeds|1|Almonds 1,Pumpkin seeds 1||Mix them in a bowl. Toast them 3 minutes in a dry pan if you like.
end|Raspberries and pecans|1|Raspberries 0.75,Pecans 1||Mix them in a bowl.
end|Cottage cheese and strawberries|2|Cottage cheese 0.5,Strawberries 0.5,Pumpkin seeds 1||Top the cottage cheese with the sliced berries and seeds.
end|Swiss, olives and almonds|1|Swiss 1.5,Olives 6,Almonds 0.5||Put them on a plate and take your time.
end|Raspberries and pumpkin seeds|1|Raspberries 0.75,Pumpkin seeds 1.5||Mix them in a bowl.
end|Pecans and walnuts|1|Pecans 1,Walnuts 1|cinnamon|Mix them in a bowl. Toast them 3 minutes in a dry pan if you like.
end|Pumpkin seeds and olives|1|Pumpkin seeds 1.5,Olives 8||Put them on a plate and take your time.
end|Cream cheese and pecans|2|Cream cheese 1.5,Pecans 1,Strawberries 0.25|cinnamon, vanilla|Stir the cream cheese until soft with the vanilla. Top it with the pecans and sliced berries.
end|Apple and peanut butter|2|Apples 1,Peanut butter 2||Slice the apple and dip it.
end|Banana and walnuts|1|Bananas 1,Walnuts 1||Slice the banana and add the nuts.
end|Warm oats with blueberries|5|Oats 0.5,Blueberries 0.5,Walnuts 0.5|cinnamon|Cook the oats in a cup of water for 5 minutes. Top with the berries and nuts.
end|Yogurt with blueberries and honey|2|Greek yogurt 1,Blueberries 0.5,Honey 1||Top the yogurt with the berries and honey.
end|Blueberries and pumpkin seeds|1|Blueberries 1,Pumpkin seeds 1||Mix them in a bowl.`;
export type Course = Recipe & { slot: Slot };
export const COURSES: Course[] = LINES.split('\n').map(l => { const [slot, n, a, foods, pantry, how] = l.split('|'); return { slot: slot as Slot, n, set: '' as const, a: +a, total: Math.max(+a, +(how.match(/for (\d+) minutes/)?.[1] || 0)), pantry, steps: [how], items: foods.split(',').map(x => { const k = x.lastIndexOf(' '); return [x.slice(0, k), +x.slice(k + 1)] as Part; }) }; });
export const course = (n: string) => COURSES.find(c => c.n === n);

const MAIN = ['beef', 'poultry', 'pork', 'fish', 'shell', 'eggs', 'beans', 'tofu', 'lamb'], kinds = (c: Course) => c.items.map(([n]) => META[n]?.[2] || '');
export const suits = (c: Course, w: Want) => { const k = kinds(c), f = facts(c); return !c.items.some(([n]) => w.not?.includes(n)) && !f.allergens.some(a => w.avoid.includes(a)) && k.every(x => !MAIN.includes(x) || w.likes.includes(x)) && (w.style === 'keto' ? f.net <= 11 : w.style === 'plant' ? !k.some(x => x && x !== 'beans' && x !== 'tofu') : w.style === 'med' ? !k.some(x => ['beef', 'pork', 'lamb'].includes(x)) && !c.items.some(([n]) => ['Butter', 'Heavy cream', 'Cream cheese', 'Mayonnaise'].includes(n)) : true); };
export const options = (slot: Slot, w: Want) => COURSES.filter(c => c.slot === slot && suits(c, w));
// One meal a day gets all three. With two, each gets a side and a finish. With three, each gets a side and the last one a finish. Only where there is room.
export const slotsOf = (meals: number, k: number): Slot[] => meals === 1 ? ['first', 'side', 'end'] : meals === 2 || k === meals - 1 ? ['side', 'end'] : ['side'];

export type Need = { want: Want; meals: number; kcal: number; protein: number; plain?: boolean }; // a day's targets. protein 0: not to be pushed. plain: don't seek out minerals either, for kidney or liver disease
export type Menu = { mine: number; picks: Partial<Record<Slot, string>> }; // mine: servings of the main dish
export type Menus = Record<string, string>; // "2027-01-05.0.side": a course the person chose, or NONE
export const NONE = '-';
const WATCH = NUTS.map((n, i) => ({ i, k: n[0], dv: n[3] || 0, on: !!n[3] && (n[4] !== 'macro' || n[0] === 'fiber') && n[0] !== 'na' })), at = (k: string) => NUTS.findIndex(n => n[0] === k), K = { kcal: at('kcal'), p: at('protein'), carb: at('carb'), fib: at('fiber'), sat: at('sat'), na: at('na') };
const vec = (r: Recipe) => amounts(gramsOf(r.items)).map(x => x.v), vecs = new Map<string, number[]>(), vecOf = (c: Course) => { let v = vecs.get(c.n); if (!v) vecs.set(c.n, v = vec(c)); return v; };
const luck = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const cache = new Map<string, Menu>();

// The set that comes closest to the day's food: enough calories and protein, keto within its carbs, salt within the limit, and as many vitamins and minerals as it can bring.
export function menuFor(id: string, main: Recipe, base: number, need: Need): Menu {
  const { want: w, meals } = need, key = [id, main.n, main.items.join(';'), base, JSON.stringify(need)].join('|'), old = cache.get(key); if (old) return old;
  const k = +id.slice(11), day = Math.round(Date.UTC(+id.slice(0, 4), +id.slice(5, 7) - 1, +id.slice(8, 10)) / 864e5), slots = slotsOf(meals, k), aim = (need.kcal || 2000) / meals, protein = need.protein / meals, m = vec(main);
  // A course comes back after two to four days, never the next evening. At most four of each keeps it quick on a phone.
  const entry = (c: Course | null) => ({ c, v: c && vecOf(c), a: c?.a || 0, foods: c ? c.items.map(y => y[0]) : [], cost: c ? c.a * 0.01 + c.items.filter(y => y[0] !== 'Olive oil' && main.items.some(z => z[0] === y[0])).length * 0.12 : 0 });
  let lists = slots.map((x, j) => { const l = options(x, w), g = l.length > 1 ? 2 * Math.ceil(l.length / 8) : 1, some = l.filter((_, i) => i % g === (day + k + j) % g); return (meals > 1 ? [null, ...some] : some.length ? some : [null]).map(entry); });
  const sizes = [...new Set((meals === 1 ? [1, 1.5, 2, 2.5] : [base - 0.5, base]).filter(x => x >= 1 && x <= Math.max(base, 1)))];
  let top = -Infinity, best: { mine: number; c: (Course | null)[] } = { mine: base, c: [] };
  const sum = new Array<number>(m.length).fill(0), on: (typeof lists)[0] = [], u = WATCH.filter(x => x.on && !need.plain), rich = () => m.reduce((_, v, i) => i === K.kcal ? v * best.mine + best.c.reduce((a, x) => a + (x ? vecOf(x)[i] : 0), 0) : _, 0);
  const walk = (j: number) => {
    if (j < lists.length) { for (const x of lists[j]) { if (x.v) for (let i = 0; i < sum.length; i++) sum[i] += x.v[i]; on.push(x); walk(j + 1); on.pop(); if (x.v) for (let i = 0; i < sum.length; i++) sum[i] -= x.v[i]; } return; }
    let fixed = luck(id + on.map(x => x.c?.n).join()) * 0.4; if (w.cook) fixed -= Math.max(0, main.a + on.reduce((a, x) => a + x.a, 0) - w.cook - 12) * 0.12; on.forEach((x, i) => { fixed -= x.cost; for (let y = 0; y < i; y++) for (const f of x.foods) if (on[y].foods.includes(f)) fixed -= f === 'Olive oil' ? 0.03 : 0.12; });
    for (const mine of sizes) {
      const t = (i: number) => m[i] * mine + sum[i], e = t(K.kcal) / aim, salt = t(K.na) / (2300 / meals); let s = fixed;
      for (const x of u) s += Math.min(1, t(x.i) / (x.dv / meals)) * 0.25;
      s -= Math.max(0, 0.93 - e) * 16 + Math.max(0, e - 1.07) * 14 + Math.max(0, salt - 1) * 4 + Math.max(0, t(K.sat) * meals - 30) / 20; if (protein) s -= Math.max(0, 0.95 - t(K.p) / protein) * 8;
      if (w.style === 'keto') s -= Math.max(0, t(K.carb) - t(K.fib) - 30 / meals) * 1.5;
      if (s > top) { top = s; best = { mine, c: on.map(x => x.c) }; }
    }
  };
  walk(0);
  // Still well short: look through half of what fits, one course at a time. The other half has its turn tomorrow.
  if (meals === 1) for (let j = 0; j < slots.length && rich() < aim * 0.9; j++) { const pick = best.c; lists = slots.map((y, i) => i === j ? options(y, w).filter((_, q) => q % 2 === (day + j) % 2).map(entry) : [entry(pick[i] ?? null)]); if (lists[j].length) walk(0); }
  const out: Menu = { mine: best.mine, picks: Object.fromEntries(slots.map((x, j) => [x, best.c[j]?.n || NONE])) };
  if (cache.size > 400) cache.clear(); cache.set(key, out); return out;
}
// The picks with the person's own choices on top. A choice that no longer suits the plan falls back to the pick.
export function coursesOf(id: string, menu: Menu, own: Menus, w: Want): Course[] {
  return (Object.keys(menu.picks) as Slot[]).flatMap(s => { const x = own[`${id}.${s}`], y = x && x !== NONE ? course(x) : undefined, c = x === NONE ? undefined : y && y.slot === s && suits(y, w) ? y : course(menu.picks[s] || ''); return c ? [c] : []; });
}
