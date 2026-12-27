// Scripture memory: verses to learn, hiding words step by step, and when to say one again. No UI. The web version embeds this same file.
// No Bible text is kept in here. The iPhone app gets it from YouVersion in the person's own version (scripture.ts). They can also type the words themselves.
import { BOOKS } from './faith';
// reference | what it is about, in our own words
export const VERSES = `Luke 9:23|Taking up your cross
Psalm 119:11|Keeping God’s word close
Philippians 4:6-7|When you’re anxious
Matthew 6:33|What to seek first
Joshua 1:9|Courage
Proverbs 3:5-6|Trusting God with the way ahead
2 Timothy 1:7|Power, love and self-control
Matthew 4:4|More than bread
Isaiah 40:31|New strength
Psalm 46:10|Being still
John 15:5|Staying connected to Jesus
Romans 12:2|A changed mind
Lamentations 3:22-23|New mercy each morning
Romans 8:28|God at work in all things
1 John 1:9|Confession and forgiveness
Galatians 5:22-23|The fruit of the Spirit
Micah 6:8|What God asks of you
James 1:5|Asking for wisdom
Colossians 3:23|Working for the Lord
Ephesians 2:8-9|Saved by grace
Matthew 11:28-30|Rest for the weary
1 Corinthians 10:13|A way out of temptation
Psalm 23:1-3|The good shepherd
Joel 2:12|Coming back with fasting
John 3:16|God’s love for the world`.split('\n').map(l => { const [ref, about] = l.split('|'); return { ref, about }; });
// "rom 5:8" becomes { ref: 'Romans 5:8', id: 'ROM.5.8' }. The id is the one YouVersion uses. null when it is not a verse in one chapter.
export function readRef(s: string): { ref: string; id: string } | null {
  const m = s.trim().replace(/[–—]/g, '-').match(/^([1-3]?\s*[a-z][a-z. ]*?)\.?\s*(\d+)\s*[:.]\s*(\d+)(?:\s*-\s*(\d+))?$/i); if (!m) return null;
  const flat = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, ''), n = flat(m[1]), b = BOOKS.find(x => flat(x[1]) === n || flat(x[0]) === n) || (n.length > 2 ? BOOKS.find(x => flat(x[1]).startsWith(n)) : undefined), c = +m[2], v = +m[3], to = m[4] ? +m[4] : v;
  if (!b || c < 1 || c > b[2] || v < 1 || v > 176 || to < v || to > 176) return null;
  const part = to > v ? `${v}-${to}` : `${v}`; return { ref: `${b[1] === 'Psalms' ? 'Psalm' : b[1]} ${c}:${part}`, id: `${b[0]}.${c}.${part}` };
}
export const verseLink = (ref: string, version: string, short: string) => { const r = readRef(ref); return `https://www.bible.com/bible/${version}/${r ? r.id : 'LUK.9.23'}.${short}`; };
// Kept by reference. x: the words typed by the person, in place of YouVersion's. ok: the days it was said from memory. t: the last change, so that two devices can be merged.
export type Verse = { x?: string; ok: string[]; d: string; t: number; off?: boolean };
export type Verses = Record<string, Verse>;

const days = (a: string, b: string) => { const u = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }; return u(b) - u(a); };
export const LEARNED = 3; // said from memory on this many days
const GAP = [0, 1, 2, 4, 7, 14, 30, 60]; // days until the next time, by how often it was said
const live = (v: Verses) => Object.entries(v).filter(([, x]) => !x.off).map(([ref, x]) => ({ ref, ...x }));
// Days until it should be said again. 0 or less means today.
export const wait = (x: Verse, today: string) => x.ok.length ? GAP[Math.min(x.ok.length, GAP.length - 1)] - days(x.ok[x.ok.length - 1], today) : 0;
export const known = (v: Verses) => live(v).filter(x => x.ok.length >= LEARNED).sort((a, b) => a.ref.localeCompare(b.ref));
export const learning = (v: Verses) => live(v).filter(x => x.ok.length < LEARNED).sort((a, b) => a.d.localeCompare(b.d) || a.t - b.t);
// Today's verse: the one in progress, then a known one that is due, then the next on the list. One said today stays for the rest of the day.
export function verseFor(v: Verses, today: string): string {
  const said = live(v).filter(x => x.ok.includes(today)).sort((a, b) => b.t - a.t)[0], now = learning(v), due = known(v).filter(x => wait(x, today) <= 0).sort((a, b) => wait(a, today) - wait(b, today))[0];
  return said?.ref || now.find(x => wait(x, today) <= 0)?.ref || due?.ref || now[0]?.ref || VERSES.find(x => !v[x.ref] || v[x.ref].off)?.ref || known(v)[0]?.ref || VERSES[0].ref;
}
const put = (v: Verses, ref: string, today: string, y: Partial<Verse>, now: number): Verses => ({ ...v, [ref]: { ...(v[ref] || { ok: [], d: today }), off: false, ...y, t: now } });
export const saidIt = (v: Verses, ref: string, today: string, now = Date.now()) => { const ok = v[ref]?.off ? [] : v[ref]?.ok || []; return put(v, ref, today, { ok: ok.includes(today) ? ok.filter(d => d !== today) : [...ok, today].sort() }, now); };
// Puts a verse first in line
export const learn = (v: Verses, ref: string, today: string, x = '', now = Date.now()): Verses => { const r = ref.trim().slice(0, 60); return r ? put(v, r, today, { d: '0', ...(v[r]?.off ? { ok: [] } : {}), ...(x.trim() ? { x: x.trim().slice(0, 1200) } : {}) }, now) : v; };
export const setWords = (v: Verses, ref: string, today: string, x: string, now = Date.now()) => put(v, ref, today, { x: x.trim().slice(0, 1200) }, now);
export const dropVerse = (v: Verses, ref: string, now = Date.now()): Verses => v[ref] ? { ...v, [ref]: { ...v[ref], off: true, t: now } } : v;

/* ---- hiding ---- */
export const STEPS = ['Hide some words', 'Hide more', 'First letters only', 'Hide it all', 'Show the verse']; // the button at each step, 0 to 4
export function mask(text: string, step: number): string {
  if (!step) return text;
  return text.split(' ').map((w, i) => {
    const hide = step >= 3 || (step === 1 ? i % 3 === 1 : i % 3 !== 0); if (!hide) return w;
    let first = step !== 3; // step 3 keeps the first letter
    return w.replace(/[\p{L}\p{N}’]/gu, c => { if (first) return '_'; first = true; return c; });
  }).join(' ');
}
export const againText = (x: Verse, today: string) => { const n = wait(x, today); return x.ok.includes(today) ? 'Said today' : n <= 0 ? 'Say it today' : n === 1 ? 'Say it again tomorrow' : `Say it again in ${n} days`; };
export const progressText = (x: Verse | undefined) => { const n = x && !x.off ? x.ok.length : 0; return n >= LEARNED ? 'You know this one' : n ? `Said from memory on ${n} of ${LEARNED} days` : 'New'; };
