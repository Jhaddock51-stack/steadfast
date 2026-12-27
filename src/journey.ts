// The fast as a whole: a passage for each day, when someone really ate, the look back, and the backup file. No UI. The web version embeds this same file.
import { lookOf } from './colors';
import { PRESETS } from './disciplines';
import { answered, BOOKS, book, linkOf, prayedOn, timesText, type Pang, type Prayers, type Reads } from './faith';
import { average, cooked, type Made } from './made';
import { LEARNED, type Verses } from './verses';
import { entries, KINDS, type Kind, type Written } from './reflect';

/* ---- a passage for each day ---- */
// book, chapter, verses | what it is about, in our own words | what to pray. The text itself is read in the Bible app, in the person's own version.
export type DayPassage = { b: string; c: number; v: string; ref: string; say: string; pray: string };
const parse = (l: string): DayPassage => { const [at, say, pray] = l.split('|'), [b, c, v] = at.split(' '), n = book(b)[1]; return { b, c: +c, v, ref: `${n === 'Psalms' ? 'Psalm' : n} ${c}:${v}`, say, pray }; };
const PASSAGES = `MAT 6 16-18|Jesus on fasting quietly, for God and not for show.|Ask God to keep this fast between you and him.
JOL 2 12-13|A call to come back to God with the whole heart, fasting included.|Tell God what you want to come back from.
MAT 4 1-4|Jesus, hungry after a long fast, leans on what God has said.|When you’re hungry today, ask God for what food can’t give.
PSA 63 1-8|David thirsts for God in a dry place.|Tell God what you long for most right now.
ISA 58 6-9|The fast God wants reaches people who need help.|Ask who you could help this week, and how.
PSA 51 1-12|David asks for a clean heart and a fresh start.|Be honest about one thing, and ask for a clean heart.
MAT 6 5-15|Jesus teaches his followers how to pray.|Pray the Lord’s Prayer slowly, one line at a time.
DAN 1 8-16|Daniel and his friends choose plain food and stay faithful.|Ask for resolve on the days it’s hard to say no.
PHP 4 4-9|Bring worries to God with thanks, and his peace stands guard.|Name what worries you, and hand it over.
JHN 15 1-8|Jesus is the vine. Staying close to him is what bears fruit.|Ask what staying close looks like today.
EZR 8 21-23|Ezra’s group fasts and asks God for a safe road.|Pray for protection over your family and what’s ahead.
NEH 1 4-11|Nehemiah grieves, fasts and prays before he acts.|Pray about something broken that you want to help fix.
LUK 11 5-13|Jesus says to keep asking, seeking and knocking.|Ask again for something you’ve stopped asking for.
ROM 12 1-2|Offer your whole life to God and let him renew your mind.|Ask God to change how you think about one thing.
JAS 4 6-10|Come near to God, and he comes near to you.|Ask for humility in one relationship.
EPH 6 10-18|Stand firm in what God provides, and keep praying.|Pray for strength for you and someone who is struggling.
2CH 20 3-12|Facing more than they can handle, a whole nation fasts and looks to God.|Tell God where you don’t know what to do.
ACT 13 1-3|A church fasts and prays, then sends people out.|Pray for your church and its leaders.
PSA 46 1-11|God is a refuge when everything shakes. Be still.|Sit quietly for a few minutes before you say anything.
COL 3 12-17|Kindness, patience, forgiveness, and love over all of it.|Ask who you need to forgive, or ask to forgive you.
EPH 3 14-21|Paul prays that people would grasp how deep Christ’s love is.|Pray this over someone you love.
PSA 23 1-6|The Lord as a shepherd who leads, feeds and stays close.|Thank God for a time he carried you.
MAT 11 28-30|Jesus offers rest to people who are worn out.|Tell him what you’re tired of carrying.
LAM 3 22-26|In the middle of loss, God’s mercies are new each morning.|Thank God for one mercy from this morning.
ISA 40 28-31|God doesn’t grow tired, and he gives strength to those who wait.|Ask for strength for today only.
HEB 4 14-16|Jesus understands weakness, so come boldly.|Ask boldly for help where you feel weak.
PSA 139 1-12|God knows you fully and is never far away.|Ask God to show you something you’ve missed.
LUK 18 1-8|A widow won’t stop asking, and Jesus says not to lose heart.|Pray again for what feels slow.
1JN 1 5-9|Walk in the light. God forgives what we bring to him.|Confess one thing plainly, and accept forgiveness.
PSA 27 7-14|Seek God’s face, and wait for him with courage.|Ask for patience with what hasn’t happened yet.
GAL 5 22-25|What the Spirit grows in a person.|Pick one of these, and ask God to grow it in you.
EST 4 12-16|Esther asks her people to fast before she risks everything.|Ask for courage for a conversation you’ve put off.
1TH 5 16-24|Be joyful, keep praying, and give thanks.|Thank God for five things from this week.
DAN 9 3-10|Daniel fasts and confesses on behalf of his people.|Pray for your town and your country.
ROM 8 26-28|When words run out, the Spirit prays for us.|Sit with God without finding the right words.
2CO 12 7-10|God’s grace is enough, and his power shows in weakness.|Thank God for what a weakness has taught you.
LUK 2 36-38|Anna worships for years with fasting and prayer.|Pray for someone older whose faith has shaped you.
PSA 103 1-12|Bless the Lord, and don’t forget what he has done.|List what God has done for you this year.
JHN 6 32-35|Jesus calls himself the bread of life.|Ask to want him more than what you gave up.`.split('\n').map(parse);
const LAST = parse('LUK 17 11-19|Ten are healed, and one comes back to say thank you.|Thank God for what he did in this fast, and ask what to keep.');
export const passageFor = (day: number, days: number): DayPassage => day >= days ? LAST : PASSAGES[(Math.max(1, day) - 1) % PASSAGES.length]; // day: 1 is the first
export const allPassages = () => [...PASSAGES, LAST];
export const passageLink = (p: DayPassage, version: string) => linkOf({ b: p.b, c: p.c, to: p.c }, version).replace(/\.([A-Z]+)$/, `.${p.v}.$1`);

/* ---- when someone really ate ---- */
// e: the first bite, x: the last one, as "18:45". Without them the planned window counts.
export type Ate = { e?: string; x?: string; stop?: boolean };
const min = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const eatSpan = (l: Ate | undefined, open: number, len: number, meals: number): { from: number; to: number; began: boolean; ended: boolean } => {
  const e = l?.e ? min(l.e) : -1, x = l?.e && l.x ? min(l.x) : -1, close = open + len;
  // One long meal keeps its length when it starts late. A longer window keeps its closing time.
  const to = x >= e && x >= 0 ? x : e < 0 ? close : meals === 1 ? e + len : Math.max(close, e + 60);
  return { from: e < 0 ? open : e, to: Math.min(1439, to), began: e >= 0, ended: x >= 0 && x >= e };
};
// Setting one time by hand. An end before the start is dropped, so the pair always makes sense.
export const setAte = <L extends Ate>(l: L, k: 'e' | 'x', t: string): L => { const n = { ...l, [k]: t }; if (n.e && n.x && n.x < n.e) { if (k === 'e') delete n.x; else n.x = n.e; } return n; };
export const clearAte = <L extends Ate>(l: L): L => { const n = { ...l }; delete n.e; delete n.x; return n; };
// Hours between the last bite of one day and the first of the next, when both were logged
export const gap = (before: Ate | undefined, l: Ate | undefined) => before?.x && l?.e ? Math.round((1440 - min(before.x) + min(l.e)) / 6) / 10 : 0;

/* ---- the look back ---- */
type Log = Record<string, Written & Ate & { h?: Record<string, boolean>; f?: boolean; u?: Pang[] }>;
export type LookIn = { log: Log; habits: { k: string; n: string }[]; made: Made; prayers: Prayers; reads: Reads; verses?: Verses; weights: Record<string, { k: number; t: number }>; from: string; to: string };
export type LookBack = { days: number; shown: number; best: { n: string; c: number } | null; people: number; urges: number; names: { n: string; c: number }[]; answered: { n: string; how: string }[]; chapters: number; verses: number; meals: number; stars: number; kg: number | null; words: { d: string; k: Kind; name: string; text: string }[] };
const num = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }, iso = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);
export function lookBack(x: LookIn): LookBack {
  const n = Math.max(0, num(x.to) - num(x.from) + 1), ds = Array.from({ length: n }, (_, i) => iso(num(x.from) + i)), inside = (d: string) => d >= x.from && d <= x.to;
  const made = cooked(x.made).filter(m => inside(m.date)), reads = Object.values(x.reads).filter(r => !r.off && inside(r.d)), people = new Set(ds.flatMap(d => prayedOn(x.prayers, d).map(p => p.id)));
  // Any sign of life counts. A day is not lost because one goal was missed.
  const on = (d: string) => { const l = x.log[d] || {}; return Object.values(l.h || {}).some(Boolean) || KINDS.some(([k]) => !!l[k]?.trim()) || !!l.feel || !!l.e || !!l.f || !!l.u?.length || made.some(m => m.date === d) || reads.some(r => r.d === d) || prayedOn(x.prayers, d).length > 0; };
  const tally = x.habits.map(h => ({ n: h.n, c: ds.filter(d => x.log[d]?.h?.[h.k]).length })).sort((a, b) => b.c - a.c);
  const w = Object.entries(x.weights).filter(([d, y]) => y.k > 0 && d <= x.to).sort(([a], [b]) => a.localeCompare(b)), start = w.filter(([d]) => d <= x.from).at(-1) || w[0], end = w.at(-1);
  // Up to three entries: the first, the one from the best day, and the last
  const all = entries(x.log, x.to).filter(e => e.d >= x.from).reverse(), top = all.filter(e => (x.log[e.d]?.feel || 0) >= 3).sort((a, b) => (x.log[b.d]?.feel || 0) - (x.log[a.d]?.feel || 0))[0] || all[Math.floor(all.length / 2)];
  const words = [...new Set([all[0], top, all.at(-1)])].filter(e => !!e).sort((a, b) => a.d.localeCompare(b.d));
  return { days: n, shown: ds.filter(on).length, best: tally[0]?.c ? tally[0] : null, people: people.size, urges: ds.reduce((a, d) => a + (x.log[d]?.u?.length || 0), 0), names: Object.values(x.prayers).filter(p => !p.off).map(p => ({ n: p.n, c: p.on.filter(inside).length })).filter(p => p.c).sort((a, b) => b.c - a.c || a.n.localeCompare(b.n)), answered: answered(x.prayers).filter(p => inside(p.done!)).map(p => ({ n: p.n, how: p.how || '' })), verses: Object.values(x.verses || {}).filter(v => !v.off && v.ok.length >= LEARNED && inside(v.ok[LEARNED - 1])).length, chapters: reads.reduce((a, r) => a + (r.p ? r.p.to - r.p.c + 1 : 1), 0), meals: made.length, stars: average(made), kg: start && end && start[0] !== end[0] && end[0] >= x.from ? end[1].k - start[1].k : null, words };
}
const many = (n: number, a: string, b = a + 's') => `${n} ${n === 1 ? a : b}`;
// Only what happened is listed, so an empty line never reads as a failing. weight: the change as text, or nothing.
export const lookRows = (l: LookBack, weight = '', when = 'when hungry'): [string, string][] => ([['Days you showed up', `${l.shown} of ${l.days}`], l.best ? ['Steadiest', `${l.best.n}, ${many(l.best.c, 'day')}`] : null, l.urges ? ['Prayed ' + when, timesText(l.urges)] : null, l.people ? ['On your prayer list', `Prayed for ${l.people}`] : null, l.answered.length ? ['Prayers answered', String(l.answered.length)] : null, l.chapters ? ['Bible reading', many(l.chapters, 'chapter')] : null, l.verses ? ['Learned by heart', many(l.verses, 'verse')] : null, l.meals ? ['Meals made', l.meals + (l.stars ? `, rated ${l.stars}` : '')] : null, weight ? ['Weight', weight] : null] as ([string, string] | null)[]).filter(r => !!r);

/* ---- the backup file ---- */
const KEYS = ['plan', 'log', 'swap', 'serves', 'sides', 'menu', 'recipes', 'shop', 'added', 'weights', 'made', 'prayers', 'reads', 'reading', 'bible', 'verses', 'words', 'rem', 'look'] as const;
type Obj = Record<string, unknown>;
const obj = (x: unknown): x is Obj => !!x && typeof x === 'object' && !Array.isArray(x), DAY = /^\d{4}-\d\d-\d\d$/, TIME = /^\d\d:\d\d$/, strings = (x: unknown) => Array.isArray(x) && x.every(y => typeof y === 'string');
export const backupText = (s: object, today: string) => JSON.stringify({ app: 'steadfast', v: 1, saved: today, data: Object.fromEntries(KEYS.map(k => [k, (s as Obj)[k]]).filter(([, v]) => v !== undefined)) });
export const backupName = (today: string) => `Take Up Daily backup ${today}.json`;
// Reads a file that could be anything. Gives null unless it is ours, and leaves out entries that would not fit.
export function readBackup(text: string): { saved: string; data: Obj } | null {
  let x: unknown; try { x = JSON.parse(text); } catch { return null; }
  if (!obj(x) || x.app !== 'steadfast' || x.v !== 1 || !obj(x.data)) return null;
  const d = x.data, p = d.plan, out: Obj = {};
  if (!obj(p) || !['faith', 'health', 'both'].includes(p.why as string) || typeof p.days !== 'number' || !(p.days > 0 && p.days <= 60) || !DAY.test(String(p.start)) || !TIME.test(String(p.open)) || !TIME.test(String(p.cut)) || !['omad', 'two', 'ten', 'twelve', ''].includes(p.sched as string) || !['keto', 'med', 'plant', 'any', ''].includes(p.style as string) || !['flags', 'likes', 'avoid', 'habits', 'own', 'give'].every(k => strings(p[k]))) return null;
  // Newer parts of a plan are left out when they don't fit. The rest still loads.
  const { when, preset, ...rest } = p, days = (l: unknown) => Array.isArray(l) && l.every(n => Number.isInteger(n) && n >= 0 && n <= 6);
  out.plan = { ...rest, ...(obj(when) ? { when: Object.fromEntries(Object.entries(when).filter(([, l]) => days(l))) } : {}), ...(PRESETS.some(x => x.k === preset) ? { preset } : {}) };
  const keep = (k: string, key: RegExp, ok: (v: unknown) => boolean) => { if (obj(d[k])) out[k] = Object.fromEntries(Object.entries(d[k] as Obj).filter(([a, v]) => key.test(a) && ok(v))); };
  keep('log', DAY, v => obj(v) && (v.h === undefined || obj(v.h)) && (v.u === undefined || (Array.isArray(v.u) && v.u.every(u => obj(u) && TIME.test(String(u.t))))) && ['note', 'pj', 'bj'].every(k => v[k] === undefined || typeof v[k] === 'string') && ['e', 'x'].every(k => v[k] === undefined || TIME.test(String(v[k]))));
  keep('swap', /^\d{4}-\d\d-\d\d\.\d$/, v => typeof v === 'string' || typeof v === 'number'); keep('serves', /^\d{4}-\d\d-\d\d\.\d$/, v => typeof v === 'number' && v >= 1 && v <= 20); keep('sides', /^\d{4}-\d\d-\d\d\.\d$/, v => obj(v) && Object.values(v).every(n => typeof n === 'number' && n >= 0 && n <= 9)); keep('menu', /^\d{4}-\d\d-\d\d\.\d\.(first|side|end)$/, v => typeof v === 'string'); keep('shop', /^/, v => typeof v === 'boolean' || v === 1);
  keep('weights', DAY, v => obj(v) && typeof v.k === 'number' && typeof v.t === 'number'); keep('made', /^\d{4}-\d\d-\d\d\|./, v => obj(v) && typeof v.r === 'number'); keep('prayers', /^\w+$/, v => obj(v) && typeof v.n === 'string' && strings(v.on) && DAY.test(String(v.d)));
  keep('reads', /^\d{4}-\d\d-\d\d\|/, v => obj(v) && typeof v.ref === 'string' && DAY.test(String(v.d)) && (v.p === undefined || (obj(v.p) && BOOKS.some(b => b[0] === (v.p as Obj).b) && typeof (v.p as Obj).c === 'number' && typeof (v.p as Obj).to === 'number')));
  keep('verses', /^[^|]+$/, v => obj(v) && strings(v.ok) && (v.ok as string[]).every(x => DAY.test(x)) && typeof v.d === 'string' && typeof v.t === 'number' && (v.x === undefined || typeof v.x === 'string'));
  keep('recipes', /^[^|]+$/, v => obj(v) && Array.isArray(v.items) && v.items.every(i => Array.isArray(i) && typeof i[0] === 'string' && typeof i[1] === 'number') && strings(v.steps) && typeof v.pantry === 'string' && typeof v.a === 'number' && typeof v.total === 'number' && typeof v.t === 'number' && (v.title === undefined || typeof v.title === 'string'));
  if (strings(d.added)) out.added = d.added; if (/^\d+$/.test(String(d.bible))) out.bible = String(d.bible); if (d.words === 'kjv' || d.words === 'web') out.words = d.words; if (obj(d.rem)) out.rem = d.rem; if (obj(d.look)) out.look = lookOf(d.look); out.reading = null;
  return { saved: DAY.test(String(x.saved).slice(0, 10)) ? String(x.saved).slice(0, 10) : '', data: out };
}
