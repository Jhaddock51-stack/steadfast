// The prayer list and the reading log. No UI. The web version embeds this same file.
// Every entry has t, the time of its last change, so that two devices can be merged entry by entry. off: removed, kept so that another device learns of it.
export type Prayer = { n: string; d: string; on: string[]; t: number; done?: string; note?: string; how?: string; off?: boolean }; // d: added. how: how it was answered. on: days it was prayed for. done: day it was answered
export type Prayers = Record<string, Prayer>;
export type Passage = { b: string; c: number; to: number }; // b: book code
export type Read = { d: string; ref: string; p?: Passage; t: number; off?: boolean };
export type Reads = Record<string, Read>;
export type Reading = Passage & { d: string }; // opened in the Bible app, not yet marked as finished

/* ---- prayer ---- */
const live = (x: Prayers) => Object.entries(x).filter(([, p]) => !p.off).map(([id, p]) => ({ id, ...p }));
const lastBefore = (p: Prayer, today: string) => p.on.filter(d => d < today).sort().at(-1) || '';
// Longest without prayer first. Today's ticks do not move a row while the person is praying through the list.
export const praying = (x: Prayers, today: string) => live(x).filter(p => !p.done).sort((a, b) => lastBefore(a, today).localeCompare(lastBefore(b, today)) || a.d.localeCompare(b.d) || a.id.localeCompare(b.id));
export const answered = (x: Prayers) => live(x).filter(p => p.done).sort((a, b) => b.done!.localeCompare(a.done!) || b.t - a.t);
export const prayedOn = (x: Prayers, d: string) => live(x).filter(p => p.on.includes(d));
export const newPrayer = (x: Prayers, n: string, today: string, now = Date.now()): Prayers => ({ ...x, ['p' + now.toString(36) + Object.keys(x).length]: { n: n.trim().slice(0, 200), d: today, on: [], t: now } });
export const change = (x: Prayers, id: string, y: Partial<Prayer>, now = Date.now()): Prayers => x[id] ? { ...x, [id]: { ...x[id], ...y, t: now } } : x;
export const prayFor = (x: Prayers, id: string, d: string, now = Date.now()): Prayers => x[id] ? change(x, id, { on: x[id].on.includes(d) ? x[id].on.filter(y => y !== d) : [...x[id].on, d] }, now) : x;
const days = (a: string, b: string) => { const u = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }; return u(b) - u(a); };
export const lastPrayed = (p: Prayer, today: string) => { if (p.on.includes(today)) return 'Prayed for today'; const l = lastBefore(p, today); if (!l) return 'Not prayed for yet'; const n = days(l, today); return n === 1 ? 'Last prayed for yesterday' : `Last prayed for ${n} days ago`; };
// The one that has waited longest, when that is 4 days or more
export const waiting = (x: Prayers, today: string) => { const p = praying(x, today).find(y => !y.on.includes(today)); if (!p) return null; const n = days(lastBefore(p, today) || p.d, today); return n >= 4 ? { n: p.n, days: n } : null; };

/* ---- when hunger hits, or another urge ---- */
export type Pang = { t: string; id?: string }; // t: the time, "12:05". id: who was prayed for
// Who comes next: those not prayed for today, longest wait first, then the rest in turn. skip: how often "Someone else" was tapped
export const whoNext = (x: Prayers, pangs: Pang[] | undefined, today: string, skip = 0) => { const l = praying(x, today), fresh = l.filter(p => !p.on.includes(today)), times = (id: string) => (pangs || []).filter(u => u.id === id).length, all = [...fresh, ...l.filter(p => p.on.includes(today)).sort((a, b) => times(a.id) - times(b.id))]; return all.length ? all[skip % all.length] : null; };
// Who the lunch reminder names, some days ahead. A new one each day.
export const whoOn = (x: Prayers, today: string, ahead: number) => { const l = praying(x, today), fresh = l.filter(p => !p.on.includes(today)), all = [...fresh, ...l.filter(p => p.on.includes(today))]; return all.length ? all[ahead % all.length] : null; };
export const timesText = (n: number) => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;

/* ---- reading ---- */
// code, name, chapters. The codes are the ones in the Bible app's links.
export const BOOKS: [string, string, number][] = 'GEN Genesis 50|EXO Exodus 40|LEV Leviticus 27|NUM Numbers 36|DEU Deuteronomy 34|JOS Joshua 24|JDG Judges 21|RUT Ruth 4|1SA 1 Samuel 31|2SA 2 Samuel 24|1KI 1 Kings 22|2KI 2 Kings 25|1CH 1 Chronicles 29|2CH 2 Chronicles 36|EZR Ezra 10|NEH Nehemiah 13|EST Esther 10|JOB Job 42|PSA Psalms 150|PRO Proverbs 31|ECC Ecclesiastes 12|SNG Song of Songs 8|ISA Isaiah 66|JER Jeremiah 52|LAM Lamentations 5|EZK Ezekiel 48|DAN Daniel 12|HOS Hosea 14|JOL Joel 3|AMO Amos 9|OBA Obadiah 1|JON Jonah 4|MIC Micah 7|NAM Nahum 3|HAB Habakkuk 3|ZEP Zephaniah 3|HAG Haggai 2|ZEC Zechariah 14|MAL Malachi 4|MAT Matthew 28|MRK Mark 16|LUK Luke 24|JHN John 21|ACT Acts 28|ROM Romans 16|1CO 1 Corinthians 16|2CO 2 Corinthians 13|GAL Galatians 6|EPH Ephesians 6|PHP Philippians 4|COL Colossians 4|1TH 1 Thessalonians 5|2TH 2 Thessalonians 3|1TI 1 Timothy 6|2TI 2 Timothy 4|TIT Titus 3|PHM Philemon 1|HEB Hebrews 13|JAS James 5|1PE 1 Peter 5|2PE 2 Peter 3|1JN 1 John 5|2JN 2 John 1|3JN 3 John 1|JUD Jude 1|REV Revelation 22'.split('|').map(x => { const w = x.split(' '); return [w[0], w.slice(1, -1).join(' '), +w.at(-1)!]; });
export const VERSIONS: [string, string][] = [['111', 'NIV'], ['59', 'ESV'], ['1', 'KJV'], ['116', 'NLT'], ['114', 'NKJV']];
export const book = (b: string) => BOOKS.find(x => x[0] === b) || BOOKS[42];
export const refOf = (p: Passage) => { const [, n, total] = book(p.b), name = n === 'Psalms' && p.c === p.to ? 'Psalm' : n; return total === 1 ? name : `${name} ${p.c}${p.to > p.c ? '-' + p.to : ''}`; };
export const linkOf = (p: Passage, v: string) => `https://www.bible.com/bible/${v}/${p.b}.${p.c}.${(VERSIONS.find(x => x[0] === v) || VERSIONS[0])[1]}`;
// The first tap picks a chapter. A tap further on reads through to it.
export const pickChapter = (p: Passage, c: number): Passage => p.c === p.to && c > p.c ? { ...p, to: c } : { ...p, c, to: c };
export const readList = (x: Reads) => Object.entries(x).filter(([, r]) => !r.off).map(([id, r]) => ({ id, ...r })).sort((a, b) => b.d.localeCompare(a.d) || b.t - a.t);
export const readOn = (x: Reads, d: string) => readList(x).filter(r => r.d === d).reverse();
// Where the person left off: the next chapter, or the next book. John 1 for a first reading.
export const nextUp = (x: Reads): Passage => { const l = readList(x).find(r => r.p)?.p; if (!l) return { b: 'JHN', c: 1, to: 1 }; const i = BOOKS.findIndex(b => b[0] === l.b); if (l.to < BOOKS[i][2]) return { b: l.b, c: l.to + 1, to: l.to + 1 }; return { b: BOOKS[(i + 1) % 66][0], c: 1, to: 1 }; };
export const logRead = (x: Reads, d: string, what: Passage | string, now = Date.now()): Reads => { const ref = typeof what === 'string' ? what.trim().slice(0, 120) : refOf(what); let id = d + '|' + ref; for (let n = 2; x[id] && !x[id].off; n++) id = `${d}|${ref}|${n}`; return ref ? { ...x, [id]: { d, ref, t: now, ...(typeof what === 'string' ? {} : { p: { b: what.b, c: what.c, to: what.to } }) } } : x; };
// How often each chapter was read, by "JHN.3"
export const readCounts = (x: Reads) => { const n: Record<string, number> = {}; for (const { p } of readList(x)) if (p) for (let c = p.c; c <= p.to; c++) n[p.b + '.' + c] = (n[p.b + '.' + c] || 0) + 1; return n; };
export const chaptersRead = (n: Record<string, number>, b: string) => Array.from({ length: book(b)[2] }, (_, i) => n[b + '.' + (i + 1)] ? 1 : 0).reduce<number>((a, v) => a + v, 0);
export const often = (n: number) => n === 1 ? 'Read once' : n === 2 ? 'Read twice' : `Read ${n} times`;
// The fewest times any chapter in this passage was read
export const passageCount = (n: Record<string, number>, p: Passage) => Math.min(...Array.from({ length: p.to - p.c + 1 }, (_, i) => n[p.b + '.' + (p.c + i)] || 0));
export const unread = (x: Reads, id: string, now = Date.now()): Reads => x[id] ? { ...x, [id]: { ...x[id], off: true, t: now } } : x;
