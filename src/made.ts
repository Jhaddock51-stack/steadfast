// Which meals were made, when, and how each one was rated. The web version embeds this same file.
// One entry for each meal and day. r: 1 to 5 stars, 0 when not rated yet. off: taken back, kept so that another device learns of it.
export type Made = Record<string, { r: number; t: number; off?: boolean }>;
export type Cooked = { key: string; date: string; name: string; r: number };
export const madeKey = (date: string, name: string) => date + '|' + name;
export const cooked = (made: Made, name?: string): Cooked[] => Object.entries(made).filter(([, x]) => !x.off).map(([key, x]) => ({ key, date: key.slice(0, 10), name: key.slice(11), r: x.r })).filter(x => !name || x.name === name).sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name));
export const average = (l: Cooked[]) => { const r = l.filter(x => x.r > 0); return r.length ? Math.round((r.reduce((a, x) => a + x.r, 0) / r.length) * 10) / 10 : 0; };
export const times = (n: number) => n === 1 ? 'Made once' : n === 2 ? 'Made twice' : `Made ${n} times`;
// Best rated first, then the ones made most
export const favorites = (made: Made) => { const by: Record<string, Cooked[]> = {}; cooked(made).forEach(x => (by[x.name] ||= []).push(x)); return Object.entries(by).map(([name, l]) => ({ name, n: l.length, avg: average(l) })).sort((a, b) => b.avg - a.avg || b.n - a.n || a.name.localeCompare(b.name)); };
export const mark = (made: Made, key: string, r: number, now = Date.now()): Made => ({ ...made, [key]: { r, t: now } });
export const unmark = (made: Made, key: string, now = Date.now()): Made => ({ ...made, [key]: { r: 0, t: now, off: true } });
// How many meals were made in each of the last n weeks, oldest first. Weeks run Sunday to Saturday, like the calendar.
export const weekly = (made: Made, today: string, n = 6) => { const [y, m, d] = today.split('-').map(Number), sun = d - new Date(y, m - 1, d).getDay(), at = (k: number) => { const x = new Date(y, m - 1, sun + k); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }, l = cooked(made); return Array.from({ length: n }, (_, i) => { const from = at((i - n + 1) * 7), to = at((i - n + 2) * 7); return { from, n: l.filter(x => x.date >= from && x.date < to).length }; }); };
