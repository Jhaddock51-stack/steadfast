// npm test: checks the plan rules, the widget timelines, the tick sync and the reminders.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const code = f => ts.transpileModule(fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), { compilerOptions: { module: 'ESNext', target: 'ES2022' } }).outputText;
const js = code('body.ts') + code('plan.ts').replace(/^import .*$/gm, '');
const P = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
let n = 0; const ok = (name, f) => { f(); n++; console.log('ok  ' + name); };
const plan = (x = {}) => ({ ...P.newPlan(new Date(2026, 11, 22)), why: 'both', flags: ['none'], start: '2027-01-04', sched: 'omad', open: '17:30', style: 'keto', likes: ['beef', 'pork', 'poultry', 'fish', 'shell'], caf: 'keep', habits: ['pray', 'water', 'read', 'walk', 'journal'], ...x });
const state = (x = {}, y = {}) => ({ ...P.blank(), plan: plan(x), ...y, rem: { ...P.blank().rem, on: true } });
const at = (d, h = 0, m = 0) => P.dayDate(d, h * 60 + m);
// What UserDefaults on the iPhone refuses: null, undefined and NaN
const storable = (v, w = 'props') => { if (v === null || v === undefined || Number.isNaN(v)) throw Error('not storable: ' + w); if (typeof v === 'object' && !(v instanceof Date)) for (const k in v) storable(v[k], w + '.' + k); };

const F = await import('data:text/javascript;base64,' + Buffer.from(code('food.ts')).toString('base64'));
ok('every food on the menu has its nutrition', () => {
  assert.equal(F.NUTS.length, 31); for (const n in F.FOODS) assert.equal(F.FOODS[n][5].length, 31, n);
  for (const m of P.MEALS) { const l = F.plate(m, 120, 1); assert.deepEqual(l.map(x => x.name).sort(), [...m.i].sort(), m.n); const a = F.amounts(l); assert.ok(a.every(x => Number.isFinite(x.v)) && a[0].v > 400, m.n); if (m.s.includes('k')) assert.ok(F.netCarbs(a) < 25, m.n + ' is not keto');
    const energy = a[1].v * 4 + a[2].v * 9 + a[4].v * 4; assert.ok(Math.abs(energy - a[0].v) / a[0].v < 0.2, m.n + ' energy'); }
  const b = F.amounts([{ name: 'Broccoli', g: 100 }]); assert.deepEqual([b[0].v, b[8].v, b[12].v, b[19].v], [34, 47, 316, 89.2]);
});
ok('the plate uses the portion that the card states', () => { for (const m of P.MEALS) for (const g of [70, 100, 130, 180]) for (const k of [1, 2, 3]) { const said = P.portion(m.p, g, k, 'us'), used = F.plate(m, g, k)[0].label; assert.equal(parseFloat(said.replace('½', '.5').replace('¼', '.25')), parseFloat(used.replace('½', '.5').replace('¼', '.25')), `${m.n}: ${said} / ${used}`); } });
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
  assert.equal(Q.recap({ done: 4, of: 5, read: 'John 3', prayed: 2, made: ['Taco bowl'] }), '4 of 5 goals, read John 3, prayed for 2, made Taco bowl'); assert.equal(Q.recap({ done: 0, of: 3, read: '', prayed: 0, made: [] }), '0 of 3 goals');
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
  m = C.unmark(m, k('2027-01-06', chicken), 6); assert.equal(C.cooked(m).length, 3); assert.ok(m[k('2027-01-06', chicken)].off); for (const x of P.MEALS) assert.ok(!x.n.includes('|'));
});
ok('phases through a day', () => {
  const s = state(), ph = (d, h, m) => P.momentAt(s, at(d, h, m)).phase;
  assert.equal(ph('2027-01-03', 12), 'prep'); assert.equal(ph('2027-01-04', 0), 'fast'); assert.equal(ph('2027-01-04', 17, 29), 'fast'); assert.equal(ph('2027-01-04', 17, 30), 'eat'); assert.equal(ph('2027-01-04', 19, 30), 'fast');
  assert.equal(ph('2027-01-24', 19, 29), 'eat'); assert.equal(ph('2027-01-24', 19, 30), 'done'); assert.equal(ph('2027-02-20', 1), 'done');
  const m = P.momentAt(s, at('2027-01-05', 14, 10)); assert.equal(P.span(m.end - at('2027-01-05', 14, 10)), '3h 20m'); assert.equal(m.day, 2); assert.ok(m.part > 0.8 && m.part < 0.9);
});
ok('same meals as the web app', () => { assert.deepEqual(['2027-01-04', '2027-01-05', '2027-01-08'].map(d => P.mealsFor(state(), d)[0].n), ['Sausage and cabbage skillet', 'Garlic shrimp and zucchini', 'Taco bowl']); });
ok('allergies are never served', () => {
  for (const style of ['keto', 'med', 'plant', 'any']) for (const a of Object.keys(P.ALLERGY)) for (const sched of ['omad', 'two', 'twelve']) { const s = state({ style, sched, likes: Object.keys(P.PROT), avoid: [a] }); for (let k = 0; k < 40; k++) for (const m of P.mealsFor(s, P.add('2027-01-04', k))) assert.ok(!m.a.includes(a)); }
  const has = { Egg: 'e', Salmon: 'f', Cod: 'f', Shrimp: 's', Tamari: 'y', tofu: 'y', Feta: 'd', Mayonnaise: 'e', Sesame: 't' };
  for (const m of P.MEALS) for (const w in has) if (m.i.some(i => i.includes(w))) assert.ok(m.a.includes(has[w]), m.n + ' lacks ' + w);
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
  const s = state(), all = P.notesFor(s, at('2026-12-22')); assert.equal(all.length, 60); assert.equal(all[0].title, 'Your fast starts tomorrow'); assert.equal(all[59].title, 'Open Steadfast'); assert.ok(all.every((x, k) => !k || x.at >= all[k - 1].at));
  const day = l => P.notesFor({ ...s, log: { '2027-01-05': l } }, at('2027-01-05')).filter(x => P.iso(x.at) === '2027-01-05').map(x => x.title);
  assert.equal(day({}).length, 5); assert.ok(!day({ h: { ate: true } }).includes('You can eat now')); assert.ok(!day({ stop: true }).includes('30 minutes left to eat')); assert.ok(!day({ h: { pray: true, caf: true } }).includes('Time to pray'));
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
  assert.equal(P.portion('beef', 120, 1, 'us'), '12 oz cooked'); assert.equal(P.portion('eggs', 120, 1, 'us'), '5 eggs'); assert.equal(P.portion('beans', 120, 3, 'us'), '2 cups cooked'); assert.equal(P.portion('beef', 0, 1, 'us'), '');
});
ok('weight over time', () => {
  const b = P.readDraft(draft({ aim: '180' })).body, w = r => Object.fromEntries(Array.from({ length: 15 }, (_, k) => [P.add('2027-01-14', k), { k: 90 - k * r / 7, t: 1 }]));
  assert.ok(Math.abs(P.weeklyRate(w(0.5), '2027-01-14') + 0.5) < 1e-9); assert.equal(P.weightNote(b, w(0.5), '2027-01-14'), ''); assert.ok(P.weightNote(b, w(1.5), '2027-01-14').includes('faster')); assert.equal(P.weeklyRate({ '2027-01-14': { k: 90, t: 1 } }, '2027-01-01'), null);
  assert.equal(P.weighIns({ a: { k: 0, t: 2 } }).length, 0); const c = P.chart(w(0.5), 86); assert.ok(c.points.every(p => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1) && c.aim > 0 && c.aim < 1);
  const s = state({ body: b }, { weights: { '2027-01-06': { k: 55, t: 1 } } }), m = P.momentAt(s, at('2027-01-06', 12)); assert.equal(m.phase, 'paused'); assert.equal(m.big, 'On hold'); assert.ok(!P.notesFor(s, at('2027-01-06')).some(x => x.title === 'You can eat now')); P.countdownEntries(s, at('2027-01-06')).forEach(y => storable(y.props));
});
console.log(`\n${n} checks passed`);
