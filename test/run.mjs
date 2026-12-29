// npm test: checks the plan rules, the widget timelines, the tick sync and the reminders.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const code = f => ts.transpileModule(fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), { compilerOptions: { module: 'ESNext', target: 'ES2022' } }).outputText;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'steadfast-')), use = f => import(pathToFileURL(path.join(dir, f + '.mjs')).href);
for (const f of ['body', 'colors', 'disciplines', 'faith', 'food', 'journey', 'library', 'made', 'menu', 'plan', 'recipes', 'reflect', 'rename', 'sides', 'verses']) fs.writeFileSync(path.join(dir, f + '.mjs'), code(f + '.ts').replace(/from '\.\/(\w+)'/g, "from './$1.mjs'"));
const P = { ...await use('body'), ...await use('plan') }, R = await use('recipes');
let n = 0; const ok = (name, f) => { f(); n++; console.log('ok  ' + name); };
const plan = (x = {}) => ({ ...P.newPlan(new Date(2026, 11, 22)), why: 'both', flags: ['none'], start: '2027-01-04', sched: 'omad', open: '17:30', style: 'keto', likes: ['beef', 'pork', 'poultry', 'fish', 'shell'], caf: 'keep', habits: ['pray', 'water', 'read', 'walk', 'journal'], ...x });
const state = (x = {}, y = {}) => ({ ...P.blank(), plan: plan(x), ...y, rem: { ...P.blank().rem, on: true } });
const at = (d, h = 0, m = 0) => P.dayDate(d, h * 60 + m);
// What UserDefaults on the iPhone refuses: null, undefined and NaN
const storable = (v, w = 'props') => { if (v === null || v === undefined || Number.isNaN(v)) throw Error('not storable: ' + w); if (typeof v === 'object' && !(v instanceof Date)) for (const k in v) storable(v[k], w + '.' + k); };

const F = await use('food');
ok('every recipe meets the nutrition limits', () => {
  assert.equal(R.BUILT_IN.length, 100); assert.equal(R.BUILT_IN.filter(r => r.set === 'k').length, 50); assert.equal(new Set(R.BUILT_IN.map(r => r.n)).size, 100);
  for (const n in F.FOODS) { assert.ok(F.META[n], n); assert.equal(F.FOODS[n][5].length, F.NUTS.length); assert.match(F.META[n][4], /^(raw:\.\d+|lb|n|oz|t|u:\d+:[^:]+:[^:]+)$/, n); }
  for (const r of R.BUILT_IN) {
    const k = r.set === 'k', f = (assert.ok(r.items.every(([n, u]) => F.FOODS[n] && u > 0), r.n), R.facts(r)), text = r.steps.join(' ');
    if (k) assert.ok(f.keto && f.net <= 12, r.n + ' net ' + f.net); assert.ok(f.protein >= (f.plant ? 18 : 25), r.n + ' protein ' + f.protein); assert.ok(f.veg >= 0.95, r.n + ' veg'); assert.ok(f.fiber >= (k ? 3 : 6) - 0.01, r.n + ' fiber ' + f.fiber); assert.ok(f.na <= 1150, r.n + ' sodium ' + f.na); assert.ok(f.kcal >= 350 && f.kcal <= 800, r.n + ' kcal ' + f.kcal); if (!k) assert.ok(f.sat <= 11, r.n + ' sat');
    assert.ok(r.a >= 5 && r.a <= 30 && r.total >= r.a && r.steps.length >= 3 && r.pantry, r.n); assert.ok(!r.n.includes('|'));
    // Safe temperatures, from USDA
    const has = g => r.items.some(([n]) => F.META[n][2] === g && F.META[n][0] === 'M'), any = (...x) => r.items.some(([n]) => x.includes(n));
    if (has('poultry')) assert.match(text, /165°F/, r.n); if (any('Ground beef', 'Ground pork', 'Pork sausage')) assert.match(text, /160°F/, r.n); if (any('Pork chops', 'Pork tenderloin', 'Sirloin steak', 'Flank steak')) assert.match(text, /145°F/, r.n); if (any('Salmon', 'Cod')) assert.match(text, /145°F|160°F/, r.n); if (any('Shrimp')) assert.match(text, /opaque/, r.n);
    // The steps name what is on the list, and the other way round for the main foods
    for (const w of ['bacon', 'avocado', 'feta', 'mozzarella', 'cheddar', 'spinach', 'broccoli', 'mushrooms', 'zucchini', 'cream cheese', 'parmesan', 'tahini', 'cashews', 'capers', 'walnuts', 'sesame oil', 'pumpkin seeds']) if (text.toLowerCase().includes(w)) assert.ok(r.items.some(([n]) => n.toLowerCase() === w) || r.pantry.includes(w), r.n + ' uses ' + w);
  }
  for (const s of ['keto', 'med', 'plant', 'any']) { const l = F.extras(s, []); assert.ok(l.every(x => x.g > 0)); }
});
ok('recipes: styles, own recipes, changes and swaps', () => {
  const w = { style: 'keto', likes: ['beef', 'poultry', 'pork', 'fish', 'shell', 'eggs'], avoid: [], cook: 30 }, names = R.pool(w, {}).map(r => r.n); assert.ok(names.length > 40);
  assert.ok(R.pool({ ...w, likes: ['poultry', 'fish'] }, {}).every(r => !r.items.some(([n]) => ['pork', 'beef', 'shell'].includes(F.META[n][2])))); // no bacon in a chicken dish either
  assert.ok(R.pool({ ...w, style: 'plant', likes: ['beans', 'tofu'] }, {}).every(r => r.items.every(([n]) => ['', 'beans', 'tofu'].includes(F.META[n][2]))));
  for (const [cook, least] of [[15, 8], [20, 20], [30, 45]]) { const l = R.pool({ ...w, cook }, {}); assert.ok(l.length >= least, cook + ': ' + l.length); assert.ok(l.every(r => r.a <= cook)); }
  // a rice bowl on a keto plan is kept, but never picked. The same bowl with cauliflower rice is.
  const mk = (n, items) => ({ n, set: '', own: true, a: 20, total: 20, items, pantry: 'salt', steps: ['Cook.'] });
  let sv = R.save({}, mk('Rice bowl', [['Ground beef', 5], ['White rice', 1]]), '2027-01-04', 1); assert.ok(R.recipe('Rice bowl', sv)); assert.ok(!R.pool(w, sv).some(r => r.n === 'Rice bowl')); assert.ok(R.pool({ ...w, style: 'any' }, sv).some(r => r.n === 'Rice bowl'));
  sv = R.save(sv, mk('Good bowl', [['Ground beef', 5], ['Cauliflower rice', 1.5]]), '2027-01-04', 2); assert.ok(R.pool(w, sv).some(r => r.n === 'Good bowl')); assert.ok(R.pool({ ...w, avoid: ['d'] }, sv).some(r => r.n === 'Good bowl'));
  // swapping cheese in changes what it contains, and putting the original back undoes that
  const taco = R.recipe('Chicken fajita skillet', sv); sv = R.save(sv, { ...taco, items: [...taco.items, ['Almonds', 1]] }, '2027-01-04', 3); const ch = R.recipe(taco.n, sv); assert.ok(ch.changed && R.facts(ch).allergens.includes('n')); assert.ok(!R.pool({ ...w, avoid: ['n'] }, sv).some(r => r.n === taco.n)); sv = R.remove(sv, taco.n, 4); assert.ok(!R.recipe(taco.n, sv).changed); sv = R.remove(sv, 'Good bowl', 5); assert.ok(!R.recipe('Good bowl', sv) && sv['Good bowl'].off);
  // the week: steady, varied, and a rating or a new recipe leaves the coming 7 days alone
  const days = Array.from({ length: 21 }, (_, k) => P.add('2027-01-01', k)), run = (made = {}, saved = {}, q = w) => days.map(d => R.picks(q, saved, made, '2027-01-01', d, 1)[0]), a = run(), main = n => R.facts(R.recipe(n)).main;
  assert.deepEqual(run(), a); assert.deepEqual(days.slice().reverse().map(d => R.picks(w, {}, {}, '2027-01-01', d, 1)[0]).reverse(), a); for (let k = 0; k < 21; k++) assert.ok(!a.slice(Math.max(0, k - 14), k).includes(a[k]), a[k]); for (let k = 1; k < 21; k++) assert.notEqual(main(a[k]), main(a[k - 1])); for (let k = 0; k < 15; k++) assert.ok(a.slice(k, k + 7).some(n => ['fish', 'shell'].includes(main(n))));
  const late = run({ [days[2] + '|' + a[2]]: { r: 1, t: 1 }, [days[3] + '|' + a[3]]: { r: 5, t: 1 } }); assert.deepEqual(late.slice(0, 9), a.slice(0, 9)); assert.ok(!late.slice(9).includes(a[2])); const own = run({}, R.save({}, { ...mk('Good bowl', [['Ground beef', 5], ['Cauliflower rice', 1.5]]) }, days[5], 1)); assert.deepEqual(own.slice(0, 12), a.slice(0, 12));
  for (let k = 0; k < 14; k++) { const wk = a.slice(k, k + 7), l = R.swaps(w, {}, {}, a[k], wk, days[k] + '.0'); assert.equal(l.length, 6); assert.ok(l.every(r => !wk.includes(r.n) && R.fits(r, 'keto'))); assert.ok(new Set(l.map(r => R.facts(r).main)).size >= 3); }
  // two meals a day, few foods, and nothing at all
  for (const q of [{ ...w, likes: ['tofu'] }, { ...w, likes: ['eggs'], avoid: ['d'] }, { ...w, likes: ['shell'] }]) { const l = R.picks(q, {}, {}, '2027-01-01', '2027-01-20', 2); assert.equal(l.length, R.pool(q, {}).length ? 2 : 0); } assert.deepEqual(R.picks({ ...w, likes: [] }, {}, {}, '2027-01-01', '2027-01-05', 1), []);
});
ok('amounts and groceries', () => {
  const r = R.recipe('Taco bowl'), s = state({ people: 4, cook: 30, body: { unit: 'us', cm: 177.8, age: 31, sex: 'm', act: 'mid', goal: 'lose', kg: 90.7, aim: 81.6 } }), wk = P.weekOf(s, '2027-01-04');
  assert.equal(R.amount('Ground beef', 5), '7 oz raw'); assert.equal(R.amount('Ground beef', 20), '1¾ lb raw'); assert.equal(R.amount('Brown rice', 4), '4 cups cooked (1⅓ cups dry)'); assert.equal(R.amount('Olive oil', 8), '½ cup'); assert.equal(R.amount('Tamari', 0.5), '½ tbsp'); assert.equal(R.amount('Ground beef', 20, true), '790 g raw'); assert.equal(R.amount('Avocado', 2), '2 avocados');
  assert.equal(wk.length, 7); for (const m of wk) { assert.equal(m.eaters, 4); assert.ok(m.mine >= 1 && m.mine <= 2.5); assert.equal(m.servings, m.mine + 3); assert.ok(R.facts(m.r).net * m.mine <= 25.01, m.r.n); }
  s.serves[wk[0].id] = 1; assert.equal(P.weekOf(s, '2027-01-04')[0].servings, wk[0].mine); assert.equal(P.plateOf(state({ flags: ['organ'], cleared: true }), r), 1);
  const { buy, pantry } = R.shopping(wk.map(m => ({ r: m.r, servings: m.servings }))); assert.ok(buy.length > 15 && buy.every(b => b.aisle && b.text && !/NaN|undefined/.test(b.text)), JSON.stringify(buy)); assert.ok(pantry.includes('salt')); assert.equal(new Set(buy.map(b => b.name)).size, buy.length);
  for (const n in F.FOODS) for (const u of [0.125, 1, 3.3, 17]) for (const si of [false, true]) assert.ok(!/NaN|undefined|^ |  /.test(R.amount(n, u, si) + R.shopping([{ r: { items: [[n, u]], pantry: '' }, servings: 1 }], si).buy[0].text), n);
  const c = R.weekCheck(wk.map(m => ({ r: m.r, servings: m.mine })), 7, P.target(s), 'keto', ['d']); assert.deepEqual(c.rows.map(x => x.label), ['Protein', 'Calories', 'Net carbs', 'Vegetables', 'Fiber', 'Sodium']); assert.ok(c.rows[2].ok && c.rows[3].ok, JSON.stringify(c.rows)); assert.ok(c.add.every(x => !['Greek yogurt', 'Cheddar'].includes(x.name)));
});
const J = await use('journey'), FA = await use('faith');
ok('a passage for every day', () => {
  const all = J.allPassages(); assert.equal(all.length, 40); assert.equal(new Set(all.map(x => x.ref)).size, 40);
  for (const x of all) { const b = FA.BOOKS.find(y => y[0] === x.b); assert.ok(b && x.c >= 1 && x.c <= b[2], x.ref); assert.match(x.v, /^\d+-\d+$/); const [a, z] = x.v.split('-').map(Number); assert.ok(z > a && z - a < 14, x.ref); assert.ok(x.say.length > 20 && x.pray.length > 15 && !/NaN|undefined/.test(x.ref + x.say), x.ref); }
  assert.equal(J.passageFor(1, 21).ref, 'Matthew 6:16-18'); assert.equal(J.passageFor(21, 21).ref, 'Luke 17:11-19'); assert.equal(J.passageFor(4, 21).ref, 'Psalm 63:1-8'); assert.equal(J.passageLink(J.passageFor(3, 21), '59'), 'https://www.bible.com/bible/59/MAT.4.1-4.ESV');
  for (const n of [3, 21, 40]) assert.equal(new Set(Array.from({ length: n }, (_, k) => J.passageFor(k + 1, n).ref)).size, n);
});
ok('real eating times move the ring, the widget and the reminders', () => {
  const at = (h, m = 0) => new Date(2027, 0, 5, h, m), go = l => state({}, { log: { '2027-01-05': l } }), M = (l, h, m) => P.momentAt(go(l), at(h, m));
  const w = P.windowOf(state().plan); assert.equal(w.open, 17 * 60 + 30);
  let x = M({ e: '18:45' }, 19, 0); assert.equal(x.phase, 'eat'); assert.equal(new Date(x.end).getHours() * 60 + new Date(x.end).getMinutes(), 20 * 60 + 45); // a late start keeps its two hours
  x = M({ e: '18:45', x: '19:20' }, 19, 30); assert.equal(x.phase, 'fast'); assert.equal(new Date(x.from).getMinutes(), 20); assert.equal(new Date(x.end).getDate(), 6);
  x = P.momentAt(state({}, { log: { '2027-01-04': { e: '18:00', x: '21:00' } } }), at(9)); assert.equal(new Date(x.from).getHours(), 21); // this morning counts from last night's real last bite
  assert.equal(M({}, 18, 0).phase, 'eat'); assert.equal(M({}, 20, 0).phase, 'fast'); assert.equal(M({ stop: true, e: '11:00' }, 12, 0).phase, 'paused');
  assert.deepEqual(J.eatSpan({ e: '13:00' }, 720, 480, 2), { from: 780, to: 1200, began: true, ended: false }); assert.equal(J.eatSpan({ e: '23:30' }, 1050, 120, 1).to, 1439); assert.deepEqual(J.eatSpan(undefined, 1050, 120, 1), { from: 1050, to: 1170, began: false, ended: false });
  assert.deepEqual(J.setAte({ e: '18:00', x: '19:00' }, 'e', '19:30'), { e: '19:30' }); assert.deepEqual(J.setAte({ e: '18:00' }, 'x', '17:00'), { e: '18:00', x: '18:00' }); assert.deepEqual(J.clearAte({ e: '18:00', x: '19:00', note: 'a' }), { note: 'a' }); assert.equal(J.gap({ e: '18:00', x: '19:00' }, { e: '17:30' }), 22.5); assert.equal(J.gap({}, { e: '17:30' }), 0);
  const on = { ...P.blank().rem, on: true }, titles = l => P.notesFor({ ...go(l), rem: on }, at(8)).filter(n => P.iso(n.at) === '2027-01-05').map(n => n.title + ' ' + n.at.getHours() + ':' + n.at.getMinutes());
  assert.ok(titles({}).includes('You can eat now 17:30') && titles({}).includes('30 minutes left to eat 19:0')); assert.ok(titles({ e: '18:45' }).includes('30 minutes left to eat 20:15') && !titles({ e: '18:45' }).some(y => y.startsWith('You can eat'))); assert.ok(!titles({ e: '18:45', x: '19:00' }).some(y => y.includes('left to eat')));
  const last = P.add(state().plan.start, state().plan.days - 1), end = P.dayDate(last, 20 * 60); assert.equal(P.momentAt(state(), end).phase, 'done'); assert.equal(P.momentAt(state({}, { log: { [last]: { e: '19:15' } } }), end).phase, 'eat');
});
ok('the look back tells the truth', () => {
  const log = { '2027-01-04': { h: { pray: true, water: true }, pj: 'First words', feel: 1 }, '2027-01-05': { h: { pray: true } }, '2027-01-07': { note: 'The best day', feel: 4 }, '2027-01-08': { h: { pray: false } }, '2027-01-09': { e: '18:00', bj: 'Last words' }, '2027-02-20': { note: 'Later' } };
  const prayers = { a: { n: 'Mom', d: '2027-01-01', on: ['2027-01-04', '2027-01-05'], t: 1, done: '2027-01-06', how: 'She is home' }, b: { n: 'Work', d: '2027-01-01', on: ['2026-12-20'], t: 1 }, c: { n: 'Gone', d: '2027-01-01', on: ['2027-01-04'], t: 1, off: true } }, reads = { x: { d: '2027-01-05', ref: 'John 1-3', p: { b: 'JHN', c: 1, to: 3 }, t: 1 } };
  const arg = { log, habits: [{ k: 'water', n: 'Water' }, { k: 'pray', n: 'Pray' }], made: { '2027-01-05|Taco bowl': { r: 4, t: 1 }, '2026-12-01|Taco bowl': { r: 1, t: 1 } }, prayers, reads, weights: { '2027-01-01': { k: 90, t: 1 }, '2027-01-08': { k: 88.5, t: 1 }, '2027-01-09': { k: 0, t: 1 } }, from: '2027-01-04', to: '2027-01-10' }, l = J.lookBack(arg);
  assert.equal(l.days, 7); assert.equal(l.shown, 4); assert.deepEqual(l.best, { n: 'Pray', c: 2 }); assert.equal(l.people, 1); assert.deepEqual(l.answered, [{ n: 'Mom', how: 'She is home' }]); assert.equal(l.chapters, 3); assert.equal(l.meals, 1); assert.equal(l.stars, 4); assert.equal(l.kg, -1.5); assert.deepEqual(l.words.map(x => x.text), ['First words', 'The best day', 'Last words']);
  assert.deepEqual(J.lookRows(J.lookBack({ ...arg, log: {}, made: {}, prayers: {}, reads: {}, weights: {} })), [['Days you showed up', '0 of 7']]); assert.equal(J.lookBack({ ...arg, weights: { '2027-01-05': { k: 80, t: 1 } } }).kg, null);
});
const RN = await use('rename'), RR = await use('recipes');
ok('a changed recipe is called what it is, and stays safe to cook', () => {
  const swap = (n, o, i) => RR.original(n).items.filter(x => x[0] !== o).concat(i ? [[i, 4]] : []), name = (n, o, i) => RN.retitle(n, RR.original(n).items, swap(n, o, i));
  for (const [n, o, i, want] of [['Tofu coconut curry', 'Firm tofu', 'Chicken thighs', 'Chicken coconut curry'], ['Tofu coconut curry', 'Firm tofu', '', 'Coconut curry'], ['Taco bowl', 'Ground beef', 'Ground turkey', 'Turkey taco bowl'], ['Salmon and asparagus', 'Asparagus', '', 'Salmon'], ['Fish tacos', 'Cod', 'Tilapia', 'Fish tacos'], ['Fish tacos', 'Cod', 'Shrimp', 'Shrimp tacos'], ['Chicken and chickpea tray bake', 'Chickpeas', 'White beans', 'Chicken and white bean tray bake'], ['Pork chops, apples and cabbage', 'Apples', '', 'Pork chops and cabbage']]) assert.equal(name(n, o, i), want);
  const temp = f => ['Chicken breast', 'Chicken thighs', 'Chicken wings', 'Ground turkey'].includes(f) ? 165 : ['Ground beef', 'Ground pork', 'Ground lamb', 'Pork sausage'].includes(f) ? 160 : ['Salmon', 'Cod', 'Flank steak', 'Pork chops'].includes(f) ? 145 : 0, mains = ['Chicken breast', 'Chicken wings', 'Ground turkey', 'Ground beef', 'Pork sausage', 'Salmon', 'Flank steak', 'Pork chops', 'Firm tofu', 'Shrimp', 'Lentils', 'Eggs'];
  let n = 0;
  for (const r of RR.BUILT_IN) {
    assert.equal(RN.retitle(r.n, r.items, r.items), r.n); assert.deepEqual(RN.resteps(r.steps, r.items, r.items), r.steps);
    for (const [o] of r.items) for (const f of [...mains, 'Broccoli', 'Quinoa', 'Cheddar', '']) {
      if (r.items.some(x => x[0] === f)) continue;
      const to = r.items.filter(x => x[0] !== o).concat(f ? [[f, 4]] : []), t = RN.retitle(r.n, r.items, to), s = RN.resteps(r.steps, r.items, to).join(' '); n++;
      assert.ok(t.length > 2 && t[0] === t[0].toUpperCase() && !/undefined|\u0001|\u0002|  |^and |^with | and$| with$|, ?$/i.test(t), `${r.n}: ${o} > ${f}: ${t}`); assert.ok(!/undefined|\u0001|\u0002/.test(s));
      // A meat that comes in for another main always has its safe temperature in the steps
      if (temp(f) === 165 && ['beef', 'pork', 'fish', 'tofu', 'shell', 'beans', 'eggs'].includes(F.META[o]?.[2]) && F.META[o]?.[0] !== 'B' && !/broth/.test(o)) assert.ok(s.includes('165°F'), `${r.n}: ${o} > ${f}: ${s}`);
    }
  }
  assert.ok(n > 5000);
  // Saved by the app before this: no name kept, the old steps. It follows by itself, and ratings stay with the first name.
  const o = RR.original('Tofu coconut curry'), old = { [o.n]: { a: 15, total: 25, items: swap(o.n, 'Firm tofu', 'Chicken thighs'), pantry: o.pantry, steps: o.steps, own: false, since: '2026-12-26', t: 1 } }, r = RR.recipe(o.n, old);
  assert.equal(r.n, o.n); assert.equal(RR.nameOf(r), 'Chicken coconut curry'); assert.ok(r.steps[0].includes('cubed chicken') && r.steps.at(-1).includes('165°F')); assert.equal(RR.called(old, o.n), 'Chicken coconut curry'); assert.equal(RR.called({}, 'Gone'), 'Gone');
  const mine = RR.save(old, { ...r, title: 'Friday curry', named: true }, '2026-12-26'); assert.equal(RR.called(mine, o.n), 'Friday curry'); assert.equal(RR.called(RR.save(mine, { ...r, title: undefined, named: false }, '2026-12-26'), o.n), 'Chicken coconut curry'); assert.equal(RR.called(RR.remove(mine, o.n), o.n), o.n);
  const s = state({}, { recipes: mine, swap: { '2027-01-05.0': o.n } }); assert.equal(P.momentAt(s, new Date(2027, 0, 5, 9)).meal, 'Friday curry'); assert.equal(J.readBackup(J.backupText(s, '2027-01-05')).data.recipes[o.n].title, 'Friday curry');
});
const SD = await use('sides');
ok('the passage widget has the right day, and nothing about fasting for everyone else', () => {
  const s = state(), e = P.passageEntries(s, new Date(2027, 0, 1, 9)); assert.equal(e[0].props.label, 'First passage'); assert.equal(e[0].props.ref, 'Matthew 6:16-18');
  const on = d => e.filter(x => x.date <= d).at(-1).props; assert.equal(on(new Date(2027, 0, 7, 12)).label, 'Day 4 of 21'); assert.equal(on(new Date(2027, 0, 7, 12)).ref, J.passageFor(4, 21).ref); assert.equal(on(new Date(2027, 0, 24, 23)).ref, 'Luke 17:11-19'); assert.equal(on(new Date(2027, 0, 25, 1)).label, 'Next to read');
  for (let k = 1; k < e.length; k++) assert.ok(e[k].date > e[k - 1].date && e[k].date.getHours() === 0); assert.ok(e.every(x => x.props.ref && x.props.main));
  for (const o of [{ why: 'health' }, { mode: 'habits' }]) assert.deepEqual(P.passageEntries(state(o), new Date(2027, 0, 7)).map(x => [x.props.label, x.props.ref, x.props.pray]), [['Next to read', 'John 1', '']]);
  assert.equal(P.passageEntries(P.blank(), new Date(2027, 0, 7)).length, 1); assert.equal(P.passageEntries(state(), new Date(2027, 1, 7))[0].props.label, 'Next to read');
});
const MN = await use('menu');
const JAKE = { style: 'keto', cook: 30, sched: 'omad', open: '17:30', body: { unit: 'us', cm: 177.8, age: 31, sex: 'm', act: 'mid', goal: 'lose', kg: 90.7 } };
ok('every course uses known foods, and every way of eating has enough to choose from', () => {
  for (const c of MN.COURSES) { assert.ok(c.items.every(([n, u]) => F.FOODS[n] && u > 0), c.n); assert.ok(c.a > 0 && c.total >= c.a && c.steps[0].length > 15, c.n); assert.ok(!RR.BUILT_IN.some(r => r.n === c.n), c.n); }
  assert.equal(new Set(MN.COURSES.map(c => c.n)).size, MN.COURSES.length);
  const all = ['beef', 'poultry', 'pork', 'fish', 'shell', 'eggs', 'beans', 'tofu', 'lamb'];
  for (const style of ['keto', 'any', 'med', 'plant']) for (const avoid of [[], ['d'], ['n'], ['e'], ['d', 'n', 'e', 'g', 'f', 's', 'y', 't']]) for (const [k] of MN.SLOTS) { const l = MN.options(k, { style, avoid, cook: 30, likes: style === 'plant' ? ['beans', 'tofu'] : all }); assert.ok(l.length >= 2, [style, avoid, k].join()); for (const c of l) for (const [n] of c.items) assert.ok(![...(F.META[n][1] || '')].some(a => avoid.includes(a)), c.n + n); }
  assert.ok(!MN.options('first', { style: 'keto', avoid: [], cook: 30, likes: ['beef'] }).some(c => c.items.some(([n]) => n === 'Eggs'))); // only what they eat
});
ok('one meal a day is a whole evening of food, by itself', () => {
  for (const [o, carbs] of [[{}, 30], [{ avoid: ['d', 'n', 'e'] }, 30], [{ style: 'any', likes: ['beef', 'poultry', 'fish', 'beans'] }, 0], [{ style: 'any', sched: 'two', open: '12:00', likes: ['beef', 'poultry', 'fish', 'beans'] }, 0], [{ sched: 'two', open: '12:00' }, 30], [{ style: 'plant', likes: ['beans', 'tofu'], cook: 0 }, 0], [{ style: 'med', cook: 0, likes: ['poultry', 'fish', 'beans', 'eggs'] }, 0]]) {
    const s = state({ ...JAKE, ...o }), from = s.plan.start, two = P.weekOf(s, from, 14), t = P.target(s), n = two.length / 14;
    let kcal = 0, protein = 0;
    for (let d = 0; d < 14; d++) {
      const l = two.slice(d * n, d * n + n), a = F.amounts(l.flatMap(P.plateItems)); kcal += a[0].v / 14; protein += a[1].v / 14;
      assert.ok(a[0].v >= t.kcal * (o.avoid ? 0.7 : 0.85) && a[0].v <= t.kcal * 1.2, `${JSON.stringify(o)} ${l[0].r.n} ${a[0].v}`);
      if (carbs) assert.ok(F.netCarbs(a) <= Math.max(33, F.netCarbs(F.amounts(l.flatMap(m => RR.gramsOf(m.r.items)))) + 6), l[0].r.n + F.netCarbs(a));
      if (n === 1) assert.deepEqual(l[0].courses.map(c => c.slot), ['first', 'side', 'end']);
    }
    assert.ok(kcal >= t.kcal * (o.avoid ? 0.8 : 0.88), JSON.stringify(o) + kcal); assert.ok(protein >= t.protein * 0.8, JSON.stringify(o) + protein);
    for (let k = 3 * n; k < two.length; k++) for (const c of two[k].courses) assert.ok(!(n === 1 && two[k - 1].courses.concat(two[k - 2].courses).filter(x => x.n === c.n).length > 1), c.n); // not three evenings in a row
    assert.deepEqual(P.weekOf(s, from, 14).map(m => m.courses.map(c => c.n)), two.map(m => m.courses.map(c => c.n)));
    const buy = RR.shopping(P.toBuy(two)).buy.map(x => x.name); for (const m of two) for (const x of P.plateItems(m)) assert.ok(buy.includes(x.name), x.name);
  }
});
ok('a course can be changed, left out and brought back, and the rest stays', () => {
  const s = state(JAKE), id = s.plan.start + '.0', get = (menu, o = {}) => P.plannedOf({ ...s, ...o, menu }, id), was = get({}), other = MN.options('side', P.want(s.plan)).find(c => !was.courses.some(x => x.n === c.n));
  const now = get({ [id + '.side']: other.n }); assert.equal(now.courses[1].n, other.n); assert.equal(now.courses[0].n, was.courses[0].n); assert.equal(now.mine, was.mine);
  assert.deepEqual(get({ [id + '.first']: MN.NONE }).courses.map(c => c.slot), ['side', 'end']); assert.deepEqual(get({ [id + '.first']: '' }).courses, was.courses);
  for (const bad of ['Gone', 'Roasted potatoes', other.n]) assert.equal(get({ [id + '.first']: bad }).courses[0].n, was.courses[0].n); // unknown, not keto, or another kind of course
  const bare = get({ [id + '.first']: MN.NONE, [id + '.side']: MN.NONE, [id + '.end']: MN.NONE }); assert.equal(bare.courses.length, 0); assert.ok(bare.sides.length); // extras step in
  const cleared = P.plannedOf({ ...s, menu: { [id + '.first']: MN.NONE, [id + '.side']: MN.NONE, [id + '.end']: MN.NONE }, sides: { [id]: {} } }, id); assert.equal(cleared.sides.length, 0); assert.ok(cleared.low); // cleared by hand stays cleared
  assert.ok(Object.keys(P.roundMeal(s, cleared)).length);
  // the side is for the table, the rest for one
  const four = P.weekOf({ ...s, serves: { [id]: 4 } }, s.plan.start, 1); assert.deepEqual(P.toBuy(four).map(x => x.servings), [four[0].mine + 3, 1, 4, 1]);
  const m = { [id + '.side']: other.n, junk: 'x', [id + '.end']: 5 }; assert.deepEqual(J.readBackup(J.backupText({ ...s, menu: m }, '2027-01-05')).data.menu, { [id + '.side']: other.n });
  assert.deepEqual(P.freshSides({ sides: { a: 1 } }), { sides: {} }); assert.deepEqual(P.freshSides({ menu: {} }), {});
});
ok('just the fast: no food questions, no meals, everything else works', () => {
  const s = state({ meals: 'no', style: '', likes: [], avoid: [], caf: '', body: null, start: '2027-01-08' }), p = s.plan, now = new Date(2027, 0, 8, 14);
  assert.ok(P.isFood(p) && !P.eats(p)); assert.deepEqual(P.weekOf(s, p.start), []); assert.deepEqual(P.mealsFor({ ...s, plan: { ...p, likes: ['beef'], style: 'keto' } }, p.start), []); // answers from before are kept, not used
  const m = P.momentAt(s, now); assert.ok(m.end > now.getTime()); assert.equal(m.meal, ''); assert.ok(!P.habitsOf(p).some(h => h.k === 'caf')); assert.ok(P.habitsOf(p).some(h => h.k === 'ate'));
  for (const x of P.remindersFor ? P.remindersFor(s, now) : []) assert.ok(!/undefined|null/.test(x.title + x.body));
  const b = J.readBackup(J.backupText(s, '2027-01-08')); assert.equal(b.data.plan.meals, 'no');
  assert.ok(P.eats(plan())); assert.ok(P.weekOf(state({ meals: 'yes' }), '2027-01-04').length === 7); // plans from before keep their meals
});
ok('extras', () => {
  const e = { style: 'keto', avoid: [], aim: 2000 }; let x = SD.change(undefined, 'Almonds', 1); assert.deepEqual(x, { Almonds: 1 }); for (let k = 0; k < 9; k++) x = SD.change(x, 'Almonds', 1); assert.equal(x.Almonds, SD.MOST); assert.equal(SD.sideText(SD.onPlate({ Almonds: 1 }, e)[0]), '1 oz almonds'); assert.equal(SD.sideText(SD.onPlate({ Eggs: 1 }, e)[0]), '2 large eggs'); assert.deepEqual(SD.change({ Almonds: 1 }, 'Almonds', -1), {});
  assert.deepEqual(SD.onPlate({ Almonds: 1, Nope: 4, 'Brown rice': 1 }, { style: 'keto', avoid: ['n'] }), []); // left out since, unknown, or not in the plan
  const light = state({ body: null }); assert.ok(P.weekOf(light, light.plan.start).every(m => !m.low && !m.sides.length && m.courses.length)); // no target, no nudge, still a whole meal
  const s = state({}, { sides: { '2027-01-05.0': { Almonds: 2 }, bad: { x: 1 }, '2027-01-06.0': { Almonds: 'x' } } }); assert.deepEqual(J.readBackup(J.backupText(s, '2027-01-05')).data.sides, { '2027-01-05.0': { Almonds: 2 } });
});
const CO = await use('colors');
ok('every color set can be read, in light and dark', () => {
  const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }, bad = [];
  for (const [k] of CO.COLORS) for (const dark of [false, true]) { const c = CO.paint({ color: k, mode: 'auto' }, dark); for (const [a, b, n] of [['#FFFFFF', c.main, 'white on main'], ['#FFFFFF', c.eat, 'white on eat'], [c.on, c.bg, 'accent on page'], [c.on, c.card, 'accent on card'], [c.ink, c.note, 'note'], [c.ink, c.l1, 'day 1'], [c.l2ink, c.l2, 'day 2']]) if (cr(a, b) < 4.5) bad.push(`${k} ${dark ? 'dark' : 'light'} ${n}: ${cr(a, b).toFixed(2)}`); }
  assert.deepEqual(bad, []);
  assert.deepEqual(CO.lookOf({ color: '<b>', mode: 1 }), CO.LOOK); assert.deepEqual(CO.lookOf(undefined), CO.LOOK);
  const s = state({}, { look: { color: 'green', mode: 'dark' } }), at = new Date(2027, 0, 5, 9); assert.equal(P.countdownEntries(s, at)[0].props.main, '#1B6B45'); assert.equal(P.checklistEntries(s, at)[0].props.light, '#1B6B45'); assert.deepEqual(J.readBackup(J.backupText(s, '2027-01-05')).data.look, { color: 'green', mode: 'dark' });
});
ok('a backup comes back whole, and a bad file is refused', () => {
  const s = state({ aim: 'Wisdom <b>' }, { log: { '2027-01-05': { h: { pray: true }, e: '18:00', x: '19:00', note: 'Hi "there"' } }, made: { '2027-01-05|Taco bowl': { r: 5, t: 1 } }, weights: { '2027-01-05': { k: 90, t: 1 } }, added: ['Foil'] }), b = J.readBackup(J.backupText(s, '2027-01-06'));
  assert.equal(b.saved, '2027-01-06'); for (const k of ['plan', 'log', 'made', 'weights', 'added', 'rem', 'swap', 'recipes', 'bible']) assert.deepEqual(b.data[k], s[k], k); const back = { ...P.blank(), ...b.data }; assert.equal(P.momentAt(back, new Date(2027, 0, 5, 20)).phase, 'fast'); assert.ok(P.mealsFor(back, '2027-01-06').length);
  for (const bad of ['', 'x', 'null', '[]', '{}', '{"app":"steadfast","v":1}', '{"app":"other","v":1,"data":{}}', JSON.stringify({ app: 'steadfast', v: 1, data: { plan: { ...s.plan, why: 'x' } } }), JSON.stringify({ app: 'steadfast', v: 1, data: { plan: { ...s.plan, days: 1e9 } } }), JSON.stringify({ app: 'steadfast', v: 1, data: { plan: { ...s.plan, own: [1] } } })]) assert.equal(J.readBackup(bad), null, bad.slice(0, 60));
  const odd = JSON.parse(J.backupText(s, '2027-01-06')); odd.data.log['"><img>'] = { note: 'x' }; odd.data.log['2027-01-06'] = { e: '<b>' }; odd.data.weights['2027-01-07'] = 5; odd.data.prayers = { 'a b': { n: 'x', on: [], d: '2027-01-01' } }; const o = J.readBackup(JSON.stringify(odd)).data; assert.deepEqual(Object.keys(o.log), ['2027-01-05']); assert.deepEqual(Object.keys(o.weights), ['2027-01-05']); assert.deepEqual(o.prayers, {});
});
ok('swaps saved by the old app do no harm, and new ones hold', () => { const s = state({}, { swap: { '2027-01-05.0': 3 } }), a = P.mealsFor(state(), '2027-01-05')[0].n; assert.equal(P.mealsFor(s, '2027-01-05')[0].n, a); s.swap['2027-01-05.0'] = 'Taco bowl'; assert.equal(P.mealsFor(s, '2027-01-05')[0].n, 'Taco bowl'); s.plan.avoid = ['d']; assert.notEqual(P.mealsFor(s, '2027-01-05')[0].n, 'Taco bowl'); s.swap['2027-01-05.0'] = 'Gone'; assert.ok(P.mealsFor(s, '2027-01-05')[0]); });
ok('extras respect allergies and the food style', () => { const has = { Greek: 'd', Cheddar: 'd', Eggs: 'e', Almonds: 'n' }; for (const st of ['keto', 'med', 'plant', 'any']) { const l = F.extras(st, []).map(x => x.name); assert.ok(l.length >= 4); if (st === 'plant') assert.ok(!l.some(x => /Greek|Cheddar|Eggs/.test(x))); if (st === 'keto') assert.ok(!l.includes('Brown rice')); for (const w in has) assert.ok(!F.extras(st, [has[w]]).some(x => x.name.includes(w))); } });
const G = await import('data:text/javascript;base64,' + Buffer.from(code('guide.ts')).toString('base64'));
const gin = (day, x = {}, log = {}) => { const start = '2027-01-04', today = P.add(start, day - 1), days = x.days || 21; return { today, last7: Array.from({ length: 7 }, (_, k) => P.add(today, k - 7)), day, days, stage: day < 1 ? 'prep' : day <= days ? 'on' : 'done', start, everyday: false, walks: !(x.hold || x.food === false), food: true, hold: false, keto: true, meals: 1, widest: false, healthy: true, caf: 'keep', cut: '12:00 PM', open: '5:30 PM', metric: false, habits: [['pray', 'Pray'], ['read', 'Read'], ['water', 'Water'], ['walk', 'Walk'], ['caf', 'Caffeine done'], ['ate', 'Full meal']].map(([k, short]) => ({ k, short })), log, ...x }; };
const logOf = (day, l) => Object.fromEntries(l.map((ks, k) => [P.add(P.add('2027-01-04', day - 1), k - l.length), { h: Object.fromEntries(ks.replace('!', '').split(' ').filter(Boolean).map(q => [q, true])), stop: ks.includes('!') }]));
ok('guidelines fit the day of the plan', () => {
  const at = (d, x, l) => G.guide(gin(d, x, l)), txt = g => JSON.stringify(g);
  assert.match(at(-11).when, /^12 days to go/); assert.match(txt(at(-11)), /sugary drinks/); assert.match(txt(at(-3)), /Drop bread.*Shop/); assert.match(at(0).when, /^1 day to go/); assert.match(txt(at(1)), /2 hours.*Protein first/); assert.match(txt(at(3)), /salted broth/); assert.match(at(21).when, /Last day/); assert.match(txt(at(20)), /One day left/);
  assert.doesNotMatch(txt(at(3, { healthy: false })), /some salted/); assert.match(txt(at(3, { healthy: false })), /clinician/);
  const all = new Set(); for (let d = -13; d <= 21; d++) for (const x of [{}, { keto: false }, { meals: 2, caf: 'none' }, { caf: 'taper' }, { healthy: false, widest: true, meals: 3 }]) { const g = at(d, x); assert.ok(g.fast.length >= 3 && g.fast.length <= 4, d + ' ' + g.fast.length); assert.equal(new Set(g.fast).size, g.fast.length, 'repeats on ' + d); assert.ok(!/undefined|NaN/.test(txt(g))); if (x.keto === false) assert.doesNotMatch(txt(g), /carb|keto|bread/); if (!('keto' in x)) all.add(g.fast.join()); }
  for (let d = 2; d <= 21; d++) assert.notEqual(at(d).fast.join(), at(d - 1).fast.join(), 'same as the day before on ' + d);
  for (const days of [1, 2, 3, 5, 40]) for (let d = -2; d <= days; d++) assert.ok(at(d, { days }).fast.length >= 2);
});
ok('ticks choose the discipline, and too little food comes first', () => {
  const a = 'pray read water walk caf ate', on = (l, x) => G.guide(gin(9, x, logOf(9, l)));
  assert.equal(on(Array(7).fill(a)).care, ''); assert.equal(on(['pray read walk caf ate', 'pray read walk caf ate', 'pray read walk caf ate', a, 'pray read walk caf ate', a, 'pray read walk caf ate']).discipline.title, 'Water');
  const l = logOf(9, Array(7).fill('pray read walk caf ate')); assert.match(G.guide(gin(9, {}, l)).discipline.text, /slipped/); l['2027-01-12'] = { h: { water: true } }; assert.notEqual(G.guide(gin(9, {}, l)).discipline.title, 'Water'); l['2027-01-12'] = { h: Object.fromEntries(a.split(' ').map(k => [k, true])) }; assert.equal(G.guide(gin(9, {}, l)).discipline.title, 'All done for today');
  assert.match(on([a, a, a, 'pray', 'pray', a, a]).care, /full plate/); assert.match(on([a, 'pray', 'pray', 'pray', 'pray', a, a]).care, /two meals/); assert.match(on([a + '!', a + '!', a]).care, /wider/); assert.match(on([a + '!', a + '!'], { widest: true }).care, /doctor/);
  assert.equal(G.guide(gin(3, {}, logOf(3, ['pray', 'pray', 'pray', 'pray', a, a]))).care, ''); // days before the plan are not missed meals
  assert.match(G.guide(gin(9, { waiting: { n: 'Mom', days: 6 } }, logOf(9, Array(7).fill('read water walk caf ate')))).discipline.text, /6 days since you prayed for Mom/);
  for (let d = -5; d <= 21; d++) { const none = G.guide(gin(d, { food: false, keto: false, caf: '', habits: [{ k: 'give', short: 'Set aside' }, { k: 'pray', short: 'Pray' }, { k: 'walk', short: 'Walk' }, { k: 'water', short: 'Water' }] }, logOf(d, ['pray', 'pray', '']))); assert.ok(!/\b(meal|carb|eat|walk|weight|hung|portion|plate|lunch)/i.test(JSON.stringify(none)), JSON.stringify(none)); }
  const h = G.guide(gin(9, { hold: true }, logOf(9, ['pray!', 'pray!', 'pray!']))); assert.ok(h.fast.length === 1 && !h.care && !/lunch|hunger|window|walk/i.test(JSON.stringify(h)));
});
const Y = await import('data:text/javascript;base64,' + Buffer.from(code('faith.ts')).toString('base64'));
ok('prayer list', () => {
  const t = '2027-01-10'; let x = Y.newPrayer({}, ' Mom ', '2027-01-01', 1); x = Y.newPrayer(x, 'Work', '2027-01-02', 2); const [mom, work] = Object.keys(x); assert.equal(x[mom].n, 'Mom');
  x = Y.prayFor(x, mom, '2027-01-08'); assert.deepEqual(Y.praying(x, t).map(p => p.n), ['Work', 'Mom']); assert.deepEqual(Y.waiting(x, t), { n: 'Work', days: 8 });
  x = Y.prayFor(x, work, t); assert.deepEqual(Y.praying(x, t).map(p => p.n), ['Work', 'Mom']); assert.equal(Y.lastPrayed(x[work], t), 'Prayed for today'); assert.equal(Y.lastPrayed(x[mom], t), 'Last prayed for 2 days ago'); assert.equal(Y.waiting(x, t), null); assert.equal(Y.prayedOn(x, t).length, 1); x = Y.prayFor(x, work, t); assert.equal(Y.prayedOn(x, t).length, 0);
  x = Y.change(x, mom, { done: t, note: 'Yes' }); assert.equal(Y.answered(x)[0].n, 'Mom'); assert.equal(Y.praying(x, t).length, 1); x = Y.change(x, mom, { done: '' }); assert.equal(Y.answered(x).length, 0); x = Y.change(x, mom, { off: true }); assert.equal(Y.praying(x, t).length, 1);
});
ok('reading log', () => {
  assert.equal(Y.BOOKS.length, 66); assert.equal(Y.BOOKS.reduce((a, b) => a + b[2], 0), 1189); assert.equal(new Set(Y.BOOKS.map(b => b[0])).size, 66); assert.deepEqual(Y.book('1TH'), ['1TH', '1 Thessalonians', 5]); assert.deepEqual(Y.book('SNG'), ['SNG', 'Song of Songs', 8]);
  assert.equal(Y.refOf({ b: 'PSA', c: 23, to: 23 }), 'Psalm 23'); assert.equal(Y.refOf({ b: 'JUD', c: 1, to: 1 }), 'Jude'); assert.equal(Y.linkOf({ b: 'JHN', c: 3, to: 4 }, '111'), 'https://www.bible.com/bible/111/JHN.3.NIV');
  let p = Y.pickChapter({ b: 'JHN', c: 1, to: 1 }, 3); assert.equal(Y.refOf(p), 'John 1-3'); p = Y.pickChapter(p, 2); assert.equal(Y.refOf(p), 'John 2');
  let r = Y.logRead({}, '2027-01-04', { b: 'JHN', c: 20, to: 21 }, 1); assert.deepEqual(Y.nextUp({}), { b: 'JHN', c: 1, to: 1 }); assert.deepEqual(Y.nextUp(r), { b: 'ACT', c: 1, to: 1 }); r = Y.logRead(r, '2027-01-04', 'Group plan, day 4', 2); assert.deepEqual(Y.readOn(r, '2027-01-04').map(x => x.ref), ['John 20-21', 'Group plan, day 4']); assert.deepEqual(Y.nextUp(r), { b: 'ACT', c: 1, to: 1 }); r = Y.unread(r, '2027-01-04|John 20-21'); assert.equal(Y.readList(r).length, 1); assert.deepEqual(Y.logRead(r, '2027-01-04', '  '), r);
});
const Q = await import('data:text/javascript;base64,' + Buffer.from(code('reflect.ts')).toString('base64'));
ok('reflection: tabs, prompts, recap and journal', () => {
  const all = Q.kindsFor(true, true), names = l => l.map(x => x[1]).join(); assert.equal(names(all), 'Prayer,Bible,Day'); assert.equal(names(Q.kindsFor(false, false)), 'Day');
  assert.equal(Q.firstOpen(undefined, all), 'pj'); assert.equal(Q.firstOpen({ pj: 'x', bj: ' ' }, all), 'bj'); assert.equal(Q.firstOpen({ pj: 'x', bj: 'x', note: 'x' }, all), 'note');
  for (let n = -14; n < 45; n++) for (const [k] of all) for (const r of ['', 'John 3']) assert.match(Q.promptFor(k, n, r), /^[A-Z].*\?$/); assert.match(Q.promptFor('bj', 0, 'John 3'), /John 3/); assert.notEqual(Q.promptFor('note', 1, ''), Q.promptFor('note', 2, ''));
  assert.equal(Q.recap({ done: 4, of: 5, read: 'John 3', prayed: 2, made: ['Taco bowl'] }), '4 of 5 done, read John 3, prayed for 2, made Taco bowl'); assert.equal(Q.recap({ done: 0, of: 3, read: '', prayed: 0, made: [] }), '0 of 3 done');
  const log = { '2027-01-04': { note: 'old note', pj: 'p' }, '2027-01-05': { bj: ' b ', feel: 3 }, '2027-01-06': { h: { pray: true } }, '2027-01-09': { note: 'later' } };
  assert.deepEqual(Q.entries(log, '2027-01-06').map(e => e.d.slice(8) + e.k + e.text), ['05bjb', '04pjp', '04noteold note']); assert.equal(Q.entries(log, '2027-01-06', 'note').length, 1);
});
ok('chapters show how often they were read', () => {
  let r = Y.logRead({}, '2027-01-04', { b: 'JHN', c: 3, to: 4 }, 1); r = Y.logRead(r, '2027-01-05', { b: 'JHN', c: 3, to: 3 }, 2); r = Y.logRead(r, '2027-01-05', { b: 'JHN', c: 3, to: 3 }, 3); r = Y.logRead(r, '2027-01-05', 'A plan', 4);
  const n = Y.readCounts(r); assert.deepEqual(n, { 'JHN.3': 3, 'JHN.4': 1 }); assert.equal(Y.chaptersRead(n, 'JHN'), 2); assert.equal(Y.passageCount(n, { b: 'JHN', c: 3, to: 4 }), 1); assert.equal(Y.passageCount(n, { b: 'JHN', c: 4, to: 5 }), 0); assert.equal(Y.readOn(r, '2027-01-05').length, 3);
  r = Y.unread(r, Y.readOn(r, '2027-01-05')[0].id); assert.equal(Y.readCounts(r)['JHN.3'], 2); assert.deepEqual([1, 2, 5].map(Y.often), ['Read once', 'Read twice', 'Read 5 times']);
});
ok('everyday mode works without a fast', () => {
  const t = '2027-02-10', after = { ...state(), plan: P.toEveryday(plan(), t) }, p = after.plan, fresh = { ...state(), plan: { ...P.newPlan(new Date(2027, 1, 10)), mode: 'habits', why: 'health', start: t, habits: ['water'] } };
  assert.ok(!P.isFood(p) && P.eats(p) && !P.eats(fresh.plan)); assert.equal(P.windowOf(p).meals, 2); assert.equal(P.stage(p, '2028-01-01'), 'on'); assert.ok(!P.habitsOf(p).some(h => ['ate', 'give'].includes(h.k)));
  assert.ok(!P.eats(P.toEveryday(plan({ flags: ['ed'], give: ['TV and streaming'] }), t))); // stays without food content
  const s = { ...after, log: { '2027-02-07': { h: { pray: true } }, '2027-02-08': { h: { pray: true, water: true } }, '2027-02-09': { h: { water: true } } } };
  assert.equal(P.streak(s, t), 3); assert.equal(P.streak({ ...s, log: { ...s.log, [t]: { h: { pray: true } } } }, t), 4); assert.equal(P.streak(s, '2027-02-11'), 0);
  const d = P.progressDays(s, t); assert.equal(d.all.length, 35); assert.equal(P.dayDate(d.all[0]).getDay(), 0); assert.ok(d.all.includes(t)); assert.deepEqual([d.past[0], d.past.at(-1)], ['2027-02-07', t]); assert.deepEqual(P.progressDays(state(), '2027-01-06').past.length, 3); assert.equal(P.progressDays(state(), '2027-01-06').all.length, 21);
  const m = P.momentAt({ ...s, log: { [t]: { h: { pray: true } } } }, at(t, 9)); assert.equal(m.phase, 'rest'); assert.match(m.big, /^1 of \d$/);
  for (const x of [s, fresh]) { const e = [...P.countdownEntries(x, at(t, 9)), ...P.checklistEntries(x, at(t, 9))]; assert.ok(e.length > 10); e.forEach(y => storable(y.props)); assert.ok(!/fast|eat|Day \d/i.test(JSON.stringify(e))); const n = P.notesFor(x, at(t, 9)); assert.ok(n.length > 5 && n.length <= 60); assert.ok(!/\bfast|\beat |window/i.test(JSON.stringify(n))); }
  const back = P.toFast(p, new Date(2027, 1, 10)); assert.ok(P.isFood(back) && back.days === 21 && back.start >= t);
  for (let day = 1; day < 40; day++) { const g = G.guide(gin(day, { everyday: true, walks: true, food: false, keto: false })); assert.equal(g.when, 'Everyday'); assert.equal(new Set(g.fast).size, 2); assert.ok(!g.care && !/fast|meal|lunch|window|set aside/i.test(JSON.stringify([g.fast, g.discipline])), JSON.stringify(g)); }
});
const C = await import('data:text/javascript;base64,' + Buffer.from(code('made.ts')).toString('base64'));
ok('meals made and their ratings', () => {
  let m = {}; const k = (d, n) => C.madeKey(d, n), chicken = 'Chicken, rice and beans';
  m = C.mark(m, k('2027-01-05', 'Taco bowl'), 0, 1); assert.equal(C.average(C.cooked(m)), 0);
  m = C.mark(m, k('2027-01-05', 'Taco bowl'), 4, 2); m = C.mark(m, k('2027-01-12', 'Taco bowl'), 5, 3); m = C.mark(m, k('2027-01-20', 'Taco bowl'), 0, 4); m = C.mark(m, k('2027-01-06', chicken), 5, 5);
  assert.deepEqual(C.cooked(m, 'Taco bowl').map(x => [x.date, x.r]), [['2027-01-20', 0], ['2027-01-12', 5], ['2027-01-05', 4]]); assert.equal(C.average(C.cooked(m, 'Taco bowl')), 4.5);
  assert.deepEqual(C.favorites(m), [{ name: chicken, n: 1, avg: 5 }, { name: 'Taco bowl', n: 3, avg: 4.5 }]);
  assert.deepEqual(C.weekly(m, '2027-01-20', 4), [{ from: '2026-12-27', n: 0 }, { from: '2027-01-03', n: 2 }, { from: '2027-01-10', n: 1 }, { from: '2027-01-17', n: 1 }]);
  assert.deepEqual(C.weekly(m, '2027-01-10', 2).map(x => x.n), [2, 1]); assert.deepEqual(C.weekly(m, '2027-03-20', 2).map(x => x.from), ['2027-03-07', '2027-03-14']);
  m = C.unmark(m, k('2027-01-06', chicken), 6); assert.equal(C.cooked(m).length, 3); assert.ok(m[k('2027-01-06', chicken)].off);
});
ok('phases through a day', () => {
  const s = state(), ph = (d, h, m) => P.momentAt(s, at(d, h, m)).phase;
  assert.equal(ph('2027-01-03', 12), 'prep'); assert.equal(ph('2027-01-04', 0), 'fast'); assert.equal(ph('2027-01-04', 17, 29), 'fast'); assert.equal(ph('2027-01-04', 17, 30), 'eat'); assert.equal(ph('2027-01-04', 19, 30), 'fast');
  assert.equal(ph('2027-01-24', 19, 29), 'eat'); assert.equal(ph('2027-01-24', 19, 30), 'done'); assert.equal(ph('2027-02-20', 1), 'done');
  const m = P.momentAt(s, at('2027-01-05', 14, 10)); assert.equal(P.span(m.end - at('2027-01-05', 14, 10)), '3h 20m'); assert.equal(m.day, 2); assert.ok(m.part > 0.8 && m.part < 0.9);
});
ok('allergies are never served', () => {
  for (const style of ['keto', 'med', 'plant', 'any']) for (const a of Object.keys(P.ALLERGY)) for (const sched of ['omad', 'twelve']) { const s = state({ style, sched, cook: 0, likes: Object.keys(P.PROT), avoid: [a] }); for (let k = 0; k < 20; k++) for (const m of P.mealsFor(s, P.add('2027-01-04', k))) assert.ok(!m.items.some(([n]) => F.META[n][1].includes(a)), m.n + ' has ' + a); }
  const has = { d: ['Butter', 'Heavy cream', 'Cheddar', 'Greek yogurt', 'Pesto', 'Parmesan', 'Milk', 'Breadcrumbs'], e: ['Eggs', 'Mayonnaise', 'Egg noodles'], f: ['Salmon', 'Cod', 'Tilapia', 'Canned tuna'], s: ['Shrimp'], n: ['Almonds', 'Cashews', 'Walnuts', 'Pecans', 'Peanut butter', 'Pesto'], y: ['Firm tofu', 'Tamari', 'Edamame'], g: ['Whole-wheat bread', 'Whole-wheat buns', 'Whole-wheat pasta', 'Whole-wheat tortillas', 'Egg noodles', 'Breadcrumbs'], t: ['Sesame oil', 'Sesame seeds', 'Tahini'] };
  for (const a in has) for (const n of has[a]) assert.ok(F.META[n][1].includes(a), n + ' lacks ' + a);
});
ok('who may fast', () => { for (const f of ['minor', 'preg', 'ed', 'under']) { const p = plan({ flags: [f, 'dm'], give: ['Social media'] }); assert.equal(P.kind(p), 'rest'); const all = JSON.stringify([P.habitsOf(p), P.rules(p), P.notesFor({ ...state(), plan: p }, at('2026-12-22')), P.countdownEntries({ ...state(), plan: p }, at('2027-01-05')).map(e => ({ ...e.props }))]); assert.ok(!/carb|protein|full meal|until you eat|You can eat/i.test(all)); } assert.ok(P.limited(plan({ flags: ['dm'] }))); assert.equal(P.maxDays(plan()), 30); });
ok('windows stay inside the day', () => { for (const s of ['omad', 'two', 'ten', 'twelve']) { const p = plan({ sched: s, open: '23:55' }); assert.ok(P.windowOf({ ...p, open: P.fitOpen(p) }).close <= 1439); } });
ok('widget timelines are right for every moment of the plan', () => {
  for (const x of [{}, { sched: 'twelve', open: '07:00' }, { flags: ['ed'], give: ['Social media'] }]) for (const from of [at('2026-12-22', 16), at('2027-01-04', 18), at('2027-01-20', 3), at('2027-03-01')]) {
    const s = state(x, { log: { '2027-01-05': { h: { pray: true } } } }), e = P.countdownEntries(s, from), l = P.checklistEntries(s, from);
    [...e, ...l].forEach(y => storable(y.props)); assert.ok(e.length <= 160 && l.length <= 60); assert.equal(e[0].date.getTime(), from.getTime());
    for (const arr of [e, l]) for (let k = 1; k < arr.length; k++) assert.ok(arr[k].date > arr[k - 1].date);
    for (let k = 0; k < 45 * 48; k++) { const t = new Date(from.getTime() + k * 18e5), shown = e.filter(y => y.date <= t).at(-1), real = P.momentAt(s, t); if (P.diff(P.iso(from), P.iso(t)) > 45) break; assert.equal(shown.props.phase, real.phase, t.toString()); assert.equal(shown.props.end, real.end, t.toString()); assert.equal(shown.props.day, real.day, t.toString()); const c = l.filter(y => y.date <= t).at(-1); if (P.stage(s.plan, P.iso(t)) !== 'done') assert.equal(c.props.day, P.iso(t)); }
  }
  P.countdownEntries(P.blank()).concat(P.checklistEntries(P.blank())).forEach(y => storable(y.props));
});
ok('the Lock Screen rings say what they count', () => {
  const s = state(), e = P.countdownEntries(s, at('2027-01-05', 6)), on = (d, h, m = 0) => { const t = at(d, h, m); return e.filter(y => y.date <= t).at(-1).props; };
  assert.equal(on('2027-01-05', 6).short, '11h'); assert.equal(on('2027-01-05', 14, 10).short, '3h'); assert.equal(on('2027-01-05', 16, 10).short, '1h'); assert.equal(on('2027-01-05', 16, 45).short, ''); assert.equal(on('2027-01-05', 16, 45).icon, 'fork.knife');
  assert.equal(on('2027-01-05', 17, 40).icon, 'hourglass'); assert.equal(on('2027-01-05', 19, 0).short, ''); assert.equal(on('2027-01-05', 20).icon, 'fork.knife'); assert.equal(on('2027-01-09', 12).short, '5:30');
  for (let k = 0; k < 40; k++) { const t = new Date(at('2027-01-05', 6).getTime() + k * 36e5 + 6e5), y = e.filter(z => z.date <= t).at(-1).props, left = (y.end - t.getTime()) / 36e5; if (y.short === '5:30') assert.ok(left > 12); else if (y.short) assert.ok(Math.abs(parseInt(y.short) - left) <= 0.51, t + ' ' + y.short + ' ' + left); else assert.ok(left <= 1); }
  assert.equal(P.inRing(s, at('2026-12-30', 9)).short, '5d'); const d = structuredClone(s); d.plan.mode = 'habits'; assert.deepEqual(P.inRing(d, at('2027-01-05', 9)), { short: '0/6', icon: 'checkmark' });
  assert.doesNotMatch(fs.readFileSync(new URL('../src/widgets.tsx', import.meta.url), 'utf8'), /ValueLabel=/); // Expo leaves these out inside a widget
});
ok('reminders for the disciplines run before the fast starts', () => {
  const s = state({}); s.rem = { ...s.rem, prayT: '08:20' }; const n = P.notesFor(s, at('2026-12-30', 8, 5)), day = d => n.filter(x => P.iso(x.at) === d).map(x => x.title + ' ' + x.at.getHours() + ':' + x.at.getMinutes());
  assert.deepEqual(day('2026-12-30'), ['Time to pray 8:20', 'How did today go? 20:30']); assert.equal(n[0].body, 'Your prayer list is ready.'); assert.deepEqual(day('2027-01-03'), ['Time to pray 8:20', 'Your fast starts tomorrow 19:0', 'How did today go? 20:30']);
  assert.ok(day('2027-01-04').includes('Time to pray 8:20') && day('2027-01-04').includes('You can eat now 17:30')); assert.match(n.find(x => P.iso(x.at) === '2027-01-04').body, /^Day 1 of/);
  assert.ok(!P.notesFor({ ...s, log: { '2026-12-30': { h: { pray: true } } } }, at('2026-12-30', 8)).some(x => P.iso(x.at) === '2026-12-30' && x.title === 'Time to pray'));
  assert.ok(!n.some(x => x.at < at('2027-01-04') && /eat|caffeine|lunch/i.test(x.title)));
});
ok('the clock change in March', () => { const s = state({ start: '2027-03-10' }), m = P.momentAt(s, at('2027-03-13', 20)); assert.equal(new Date(m.end).getHours(), 17); assert.equal(new Date(m.end).getMinutes(), 30); });
ok('ticks from the widget reach the app, and the app wins nothing back', () => {
  let s = state({}, { log: { '2027-01-05': { h: { pray: true }, note: 'hi' } } }); const now = at('2027-01-05', 12), e = P.checklistEntries(s, now);
  assert.equal(P.harvest(s, e), s);
  e[0].props.done = { ...e[0].props.done, water: true, pray: false }; e[1].props.done = { ...e[1].props.done, read: 1 };
  s = P.harvest(s, e); assert.equal(s.log['2027-01-05'].h.water, true); assert.equal(s.log['2027-01-05'].h.pray, false); assert.equal(s.log['2027-01-05'].note, 'hi'); assert.equal(s.log['2027-01-06'].h.read, true);
  const again = P.checklistEntries(s, now); assert.equal(P.harvest(s, again), s);
  const later = P.harvest({ ...s, log: { ...s.log, '2027-01-05': { h: { water: false } } } }, again); assert.equal(later.log['2027-01-05'].h.water, false);
});
ok('reminders', () => {
  const s = state(), all = P.notesFor(s, at('2026-12-22')); assert.equal(all.length, 60); assert.equal(all[0].title, 'Time to pray'); assert.equal(all.filter(x => x.title === 'Your fast starts tomorrow').length, 1); assert.equal(all[59].title, 'Open Take Up Daily'); assert.ok(all.every((x, k) => !k || x.at >= all[k - 1].at));
  const day = l => P.notesFor({ ...s, log: { '2027-01-05': l } }, at('2027-01-05')).filter(x => P.iso(x.at) === '2027-01-05').map(x => x.title);
  assert.equal(day({}).length, 6); assert.ok(!day({ h: { ate: true } }).includes('You can eat now')); assert.ok(!day({ stop: true }).includes('30 minutes left to eat')); assert.ok(!day({ h: { pray: true, caf: true } }).includes('Time to pray'));
  assert.equal(P.notesFor(s, at('2027-01-25')).length, 0); assert.equal(P.notesFor({ ...s, rem: { ...s.rem, on: false } }, at('2027-01-05')).length, 0);
});
const draft = x => ({ ...P.draftOf(null), ft: '5', inch: '10', lb: '200', age: '31', sex: 'm', act: 'mid', goal: 'lose', ...x });
const none = { flags: ['none'], cleared: false };
ok('height, weight and age are read right', () => {
  const b = P.readDraft(draft({ aim: '180' })).body; assert.ok(Math.abs(b.cm - 177.8) < 0.01 && Math.abs(b.kg - 90.72) < 0.01 && Math.abs(b.aim - 81.65) < 0.01);
  assert.equal(P.readDraft(draft({ age: '16' })).stop, 'minor'); assert.equal(P.readDraft(draft({ lb: '120' })).stop, 'under'); assert.ok(P.readDraft(draft({ aim: '120' })).say.includes('lowest')); assert.ok(P.readDraft(draft({ aim: '210' })).say); assert.ok(P.readDraft(draft({ lb: '20' })).say); assert.ok(P.readDraft(draft({ inch: '14' })).say);
  assert.equal(P.readDraft(draft({ lb: '140', goal: 'lose' })).body.goal, 'hold'); assert.equal(P.readDraft(draft({ lb: '' })).body, null);
  const back = P.readDraft(P.draftOf(b)).body; assert.ok(Math.abs(back.kg - b.kg) < 0.05 && Math.abs(back.cm - b.cm) < 1.3);
  assert.ok(P.readDraft(draft({ unit: 'si', cm: '178', kg: '90,7' })).body.kg === 90.7);
});
ok('targets fit the person and never go too low', () => {
  const b = P.readDraft(draft({})).body, t = P.targets(b, b.kg, none); assert.deepEqual(t, { kcal: 2300, protein: 120, losing: true });
  for (let cm = 145; cm <= 205; cm += 5) for (let kg = 45; kg <= 200; kg += 5) for (const sex of ['m', 'f', 'x']) for (const act of ['low', 'mid', 'high']) for (const age of [18, 40, 75]) for (const goal of ['lose', 'hold']) {
    const x = { cm, kg, age, sex, act, goal, unit: 'us' }, r = P.targets(x, kg, none), rest = 10 * kg + 6.25 * cm - 5 * age + { m: 5, f: -161, x: -78 }[sex], hold = P.targets({ ...x, goal: 'hold' }, kg, none);
    assert.ok(r.kcal >= 1200 && r.kcal >= rest - 25 && hold.kcal - r.kcal <= 550); if (P.bmi(cm, kg) < 21) assert.ok(!r.losing); assert.ok(r.protein <= 160 && r.protein >= 60);
  }
  assert.equal(P.targets(b, b.kg, { flags: ['organ'], cleared: true }).protein, 0); assert.equal(P.targets(b, b.kg, { flags: ['dm'], cleared: false }).losing, false); assert.equal(P.targets({ ...b, aim: 95 }, b.kg, none).losing, false);
 
});
ok('weight over time', () => {
  const b = P.readDraft(draft({ aim: '180' })).body, w = r => Object.fromEntries(Array.from({ length: 15 }, (_, k) => [P.add('2027-01-14', k), { k: 90 - k * r / 7, t: 1 }]));
  assert.ok(Math.abs(P.weeklyRate(w(0.5), '2027-01-14') + 0.5) < 1e-9); assert.equal(P.weightNote(b, w(0.5), '2027-01-14'), ''); assert.ok(P.weightNote(b, w(1.5), '2027-01-14').includes('faster')); assert.equal(P.weeklyRate({ '2027-01-14': { k: 90, t: 1 } }, '2027-01-01'), null);
  assert.equal(P.weighIns({ a: { k: 0, t: 2 } }).length, 0); const c = P.chart(w(0.5), 86); assert.ok(c.points.every(p => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1) && c.aim > 0 && c.aim < 1);
  const s = state({ body: b }, { weights: { '2027-01-06': { k: 55, t: 1 } } }), m = P.momentAt(s, at('2027-01-06', 12)); assert.equal(m.phase, 'paused'); assert.equal(m.big, 'On hold'); assert.ok(!P.notesFor(s, at('2027-01-06')).some(x => x.title === 'You can eat now')); P.countdownEntries(s, at('2027-01-06')).forEach(y => storable(y.props));
});
const D = await use('disciplines'), V = await use('verses'), M2 = await use('menu'), J2 = await use('journey');
ok('disciplines fall on their own days', () => {
  const p = plan({ mode: 'habits', start: '2027-01-01', caf: 'none', habits: ['pray', 'worship', 'sabbath', 'serve'], own: ['Call mom'], when: { worship: [0], [D.ownKey('Call mom')]: [1, 3] } }), s = { ...P.blank(), plan: p };
  const keys = d => P.habitsOf(p, d).map(h => h.k); // 2027-01-03 is a Sunday
  assert.deepEqual(keys('2027-01-03'), ['pray', 'worship']); assert.deepEqual(keys('2027-01-04'), ['pray', 'own0']); assert.deepEqual(keys('2027-01-05'), ['pray']); assert.equal(P.habitsOf(p).length, 3); // removed ones are passed over in a saved plan
  s.log = { '2027-01-05': { h: { pray: true } }, '2027-01-04': { h: { pray: true } } };
  assert.equal(P.level(s, '2027-01-05'), 3); assert.equal(P.level(s, '2027-01-04'), 2); assert.equal(P.momentAt(s, at('2027-01-05', 9)).big, '1 of 1');
  const e = P.checklistEntries(s, at('2027-01-05', 9)); assert.deepEqual(e[0].props.items.map(x => x.k), ['pray']); assert.ok(e.find(x => x.props.day === '2027-01-10').props.items.some(x => x.k === 'worship')); storable(e);
  // A day with nothing on it does not break the streak, and a plan with only empty days ends
  const w = { ...s, plan: { ...p, habits: ['worship'], own: [], when: { worship: [0] } }, log: { '2027-01-03': { h: { worship: true } }, '2027-01-10': { h: { worship: true } } } };
  assert.equal(P.streak(w, '2027-01-13'), 2); assert.equal(P.momentAt(w, at('2027-01-13', 9)).big, 'Day off'); assert.equal(P.streak({ ...w, log: {} }, '2027-01-13'), 0);
  assert.equal(P.notesFor({ ...w, rem: { ...w.rem, on: true } }, at('2027-01-13', 9)).filter(n => n.title === 'How did today go?').every(n => n.at.getDay() === 0), true);
  assert.equal(P.notesFor({ ...s, plan: { ...p, when: { pray: [1] } }, rem: { ...s.rem, on: true } }, at('2027-01-05', 9)).filter(n => n.title === 'Time to pray').every(n => n.at.getDay() === 1), true);
  // Without any days set, every plan from before works as it did
  assert.deepEqual(P.habitsOf(plan(), '2027-01-05'), P.habitsOf(plan()));
  let x = D.startWhen({}, 'worship'); assert.deepEqual(x, { worship: [0] }); x = D.flipDay(x, 'worship', 0); assert.deepEqual(x, { worship: [0] }); x = D.flipDay(x, 'worship', 3); assert.equal(D.daysText(x.worship), 'Sun, Wed');
  x = D.flipDay({}, 'pray', 6); x = D.flipDay(x, 'pray', 0); assert.equal(D.daysText(x.pray), 'Weekdays'); for (const d of [0, 6]) x = D.flipDay(x, 'pray', d); assert.deepEqual(x, {});
  assert.equal(new Set(D.DISCIPLINES.map(d => d[0])).size, D.DISCIPLINES.length); for (const k of ['pray', 'water', 'read', 'walk', 'journal', 'sleep']) assert.ok(P.HABITS[k]);
});
ok('ready-made fasts: Lent, Daniel, and fasts that are not about food', () => {
  for (const [y, e] of [[2025, [4, 20]], [2026, [4, 5]], [2027, [3, 28]], [2028, [4, 16]], [2030, [4, 21]], [2038, [4, 25]]]) assert.deepEqual(D.easter(y), e);
  assert.equal(D.ashWednesday('2026-12-26'), '2027-02-10'); assert.equal(D.ashWednesday('2027-02-10'), '2027-02-10'); assert.equal(D.ashWednesday('2027-02-11'), '2028-03-01'); assert.equal(P.add('2027-02-10', D.LENT - 1), '2027-03-27');
  const lent = plan({ preset: 'lent', aside: true, sched: 'two', style: '', likes: [], start: '2027-02-10', days: D.LENT, give: ['Social media'] }), s = { ...P.blank(), plan: lent };
  assert.equal(P.isFood(lent), false); assert.equal(P.eats(lent), false); assert.ok(P.maxDays(lent) >= D.LENT); assert.equal(P.habitsOf(lent)[0].k, 'give'); assert.equal(P.momentAt(s, at('2027-02-12', 12)).big, '3 of 46'); assert.equal(P.liveNow(s, at('2027-02-12', 12)), null); storable(P.countdownEntries(s, at('2027-02-12', 12))); storable(P.passageEntries(s, at('2027-02-12', 12)));
  assert.equal(P.toEveryday(lent, '2027-03-28').aside, false);
  // Nothing that belongs outside a Daniel Fast gets onto the plate
  const dan = plan({ preset: 'daniel', sched: 'twelve', open: '07:00', style: 'plant', likes: ['beans', 'tofu'], caf: 'none', cook: 0 }), ds = state(); ds.plan = dan; const l = P.weekOf(ds, dan.start, 21), bad = new Set(D.NOT_WHOLE);
  assert.ok(P.matching(dan).length >= 12); assert.equal(l.length, 63); for (const m of l) for (const i of P.plateItems(m)) { assert.ok(!bad.has(i.name), i.name); assert.ok(['', 'beans', 'tofu'].includes(F.META[i.name][2]), i.name); assert.notEqual(F.META[i.name][0], 'D'); }
  assert.ok(M2.options('side', { style: 'plant', likes: ['beans', 'tofu'], avoid: [], cook: 0 }).length > M2.options('side', P.want(dan)).length);
  // The answers about safety still rule
  assert.equal(P.isFood(plan({ flags: ['preg'], preset: 'dark' })), false); assert.equal(P.limited(plan({ flags: ['dm'], preset: 'dark' })), true); for (const x of D.PRESETS.filter(x => x.k === 'dark' || x.k === 'first')) assert.ok(x.hard);
  assert.match(P.inviteText(dan, '2026-12-30'), /a Daniel Fast from January 4 to January 24/); assert.ok(!P.inviteText({ ...dan, aim: 'my secret' }, '2027-01-05').includes('secret'));
});
ok('Scripture memory', () => {
  assert.equal(V.VERSES.length, 25); for (const x of V.VERSES) { assert.ok(x.about && x.about.length < 40, x.ref); assert.equal(V.readRef(x.ref)?.ref, x.ref); } assert.equal(V.VERSES[0].ref, 'Luke 9:23');
  for (const [a, ref, id] of [['rom 5:8', 'Romans 5:8', 'ROM.5.8'], ['1 cor. 10:13', '1 Corinthians 10:13', '1CO.10.13'], ['psalms 23:1–3', 'Psalm 23:1-3', 'PSA.23.1-3'], ['Phil 4:6-7', 'Philippians 4:6-7', 'PHP.4.6-7'], ['song of songs 2:4', 'Song of Songs 2:4', 'SNG.2.4'], ['1John 1:9', '1 John 1:9', '1JN.1.9'], ['jhn 3.16', 'John 3:16', 'JHN.3.16']]) assert.deepEqual(V.readRef(a), { ref, id }, a);
  for (const a of ['', 'Romans', 'Romans 5', 'Romans 17:1', 'Nope 1:1', 'Romans 5:8-3', 'John 14:31-15:2', '5:8']) assert.equal(V.readRef(a), null, a);
  assert.equal(V.verseLink('1 John 1:9', '111', 'NIV'), 'https://www.bible.com/bible/111/1JN.1.9.NIV');
  let v = {}, d = '2027-01-04'; assert.equal(V.verseFor(v, d), 'Luke 9:23');
  v = V.saidIt(v, 'Luke 9:23', d, 1); assert.equal(V.verseFor(v, d), 'Luke 9:23'); assert.equal(V.progressText(v['Luke 9:23']), 'Said from memory on 1 of 3 days'); assert.deepEqual(V.saidIt(v, 'Luke 9:23', d, 2)['Luke 9:23'].ok, []);
  v = V.saidIt(v, 'Luke 9:23', '2027-01-05', 2); v = V.saidIt(v, 'Luke 9:23', '2027-01-07', 3); assert.equal(V.known(v).length, 1); assert.equal(V.verseFor(v, '2027-01-08'), 'Psalm 119:11'); assert.equal(V.verseFor(v, '2027-01-11'), 'Luke 9:23'); assert.equal(V.againText(v['Luke 9:23'], '2027-01-10'), 'Say it again tomorrow');
  v = V.learn(v, 'Romans 5:8', '2027-01-08', 'My own words', 4); assert.equal(V.verseFor(v, '2027-01-08'), 'Romans 5:8'); assert.equal(v['Romans 5:8'].x, 'My own words'); v = V.dropVerse(v, 'Romans 5:8', 5); assert.equal(V.verseFor(v, '2027-01-08'), 'Psalm 119:11');
  const t = 'Be still, and know that I am God.'; assert.equal(V.mask(t, 0), t); assert.equal(V.mask(t, 1), 'Be _____, and know ____ I am ___.'); assert.equal(V.mask(t, 3), 'B_ s____, a__ k___ t___ I a_ G__.'); assert.ok(!/[a-z]/i.test(V.mask(t, 4))); assert.equal(V.STEPS.length, 5);
  const s = { ...state({ when: { worship: [0], bad: 'x' }, preset: 'daniel' }), verses: v }, b = J2.readBackup(J2.backupText(s, d)); assert.deepEqual(b.data.verses, v); assert.deepEqual(b.data.plan.when, { worship: [0] }); assert.equal(b.data.plan.preset, 'daniel');
  assert.equal(J2.lookBack({ log: {}, habits: [], made: {}, prayers: {}, reads: {}, verses: v, weights: {}, from: '2027-01-04', to: '2027-01-10' }).verses, 1);
});
ok('the live countdown', () => {
  const s = state(), l = P.liveNow(s, at('2027-01-05', 12)); assert.equal(l.phase, 'fast'); assert.equal(l.end, at('2027-01-05', 17, 30).getTime()); assert.equal(l.day, 'Day 2 of 21'); storable(l);
  assert.equal(P.liveNow(s, at('2027-01-05', 8)), null); assert.ok(P.liveNow(s, at('2027-01-05', 9, 30))); assert.equal(P.liveNow(s, at('2027-01-05', 18)).phase, 'eat'); assert.equal(P.liveNow({ ...s, rem: { ...s.rem, live: false } }, at('2027-01-05', 12)), null); assert.equal(P.liveNow({ ...s, log: { '2027-01-05': { stop: true } } }, at('2027-01-05', 12)), null); assert.equal(P.liveNow(P.blank()), null); assert.equal(P.liveNow(s, at('2027-01-02', 12)), null);
});
const Fa = await use('faith');
ok('hunger, and the usual lunch time, lead to prayer', () => {
  let x = {}; for (const [i, [n, on]] of [['Mike', ['2026-12-30']], ['Mom', ['2027-01-04']], ['Dad', ['2027-01-02']]].entries()) { x = Fa.newPrayer(x, n, '2026-12-01', 1000 + i); x = Fa.change(x, Object.keys(x)[i], { on }, 1000 + i); }
  const t = '2027-01-05', ids = Object.keys(x), who = (p, s) => Fa.whoNext(x, p, t, s)?.n; assert.equal(who([]), 'Mike'); assert.equal(who([], 1), 'Dad'); assert.equal(who([], 3), 'Mike'); assert.equal(Fa.whoNext({}, [], t), null);
  x = Fa.prayFor(x, ids[0], t); assert.equal(who([{ t: '12:00', id: ids[0] }]), 'Dad'); x = Fa.prayFor(Fa.prayFor(x, ids[1], t), ids[2], t); assert.notEqual(who([{ t: '12:00', id: ids[0] }]), 'Mike'); // everyone prayed for: those with the fewest turns
  const s = state({}, { prayers: x }), n = P.notesFor(s, at('2027-01-05', 9)).filter(y => y.body.startsWith('You’d usually')); assert.equal(n[0].at.getHours() * 60 + n[0].at.getMinutes(), 735); assert.equal(new Set(n.slice(0, 3).map(y => y.title)).size, 3); assert.ok(n.every(y => y.title.startsWith('Pray for ')));
  const lunch = (st, now = at('2027-01-05', 9)) => P.notesFor(st, now).filter(y => y.body.startsWith('You’d usually') && P.iso(y.at) === t); assert.equal(lunch(state())[0].title, 'Pray at lunch time');
  assert.equal(lunch({ ...s, log: { [t]: { stop: true, e: '10:00' } } }).length, 0); assert.equal(lunch({ ...s, rem: { ...s.rem, lunch: false } }).length, 0); assert.equal(lunch(state({ sched: 'two', open: '12:00' })).length, 0); assert.equal(lunch(state({ aside: true, give: ['TV'] })).length, 0); assert.equal(lunch({ ...s, rem: { ...s.rem, lunchT: '18:00' } }).length, 0);
  assert.equal(P.urgeOn(s, at(t, 12)), true); assert.equal(P.urgeOn(s, at(t, 18)), false); assert.equal(P.urgeOn(s, at(t, 21)), true); assert.equal(P.urgeOn(s, at('2027-01-02', 12)), false); assert.equal(P.urgeOn({ ...s, log: { [t]: { stop: true } } }, at(t, 12)), false); assert.equal(P.urgeOn(state({ mode: 'habits', start: '2027-01-01' }), at(t, 12)), true); assert.equal(P.urgeName(plan({ aside: true })), 'I’m tempted');
  const e = P.urgeEntries({ ...s, log: { [t]: { u: [{ t: '12:00' }, { t: '14:00' }] } } }, at(t, 15)); storable(e); assert.equal(e[0].props.line, 'Prayed twice today'); assert.equal(e[1].props.big, 'Time to eat'); assert.ok(e.length < 80); assert.ok(!JSON.stringify(e).includes('Mike')); // no names where others can see them
  const st = { ...s, log: { [t]: { u: [{ t: '12:00', id: ids[0] }, { t: '14:00' }] }, '2027-01-06': { u: [{ t: '09:00' }] }, '2027-02-20': { u: [{ t: '09:00' }] } } }, l = J2.lookBack({ log: st.log, habits: [], made: {}, prayers: x, reads: {}, weights: {}, from: '2027-01-04', to: '2027-01-24' });
  assert.equal(l.urges, 3); assert.equal(l.shown, 2 + 1); assert.equal(l.names.length, 3); assert.ok(J2.lookRows(l).some(r => r[0] === 'Prayed when hungry' && r[1] === '3 times')); assert.deepEqual(J2.readBackup(J2.backupText(st, t)).data.log, st.log);
  assert.equal(J2.readBackup(JSON.stringify({ app: 'steadfast', v: 1, data: { plan: s.plan, log: { [t]: { u: [{ t: 'x' }] } } } })).data.log[t], undefined);
});
console.log(`\n${n} checks passed`);
