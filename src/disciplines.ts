// The disciplines someone can keep, the days they fall on, and the ready-made fasts. No UI. The web version embeds this same file.
// key, name, short name, group, the days it starts out on (0 is Sunday, none means every day)
export const GROUPS = ['With God', 'With others', 'Rest and body'];
export const DISCIPLINES: [string, string, string, number, number[]?][] = [
  ['pray', 'Pray', 'Pray', 0], ['read', 'Read the Bible', 'Read', 0], ['verse', 'Memorize Scripture', 'Memorize', 0], ['quiet', 'Sit quietly with God', 'Quiet', 0], ['thanks', 'Give thanks for three things', 'Give thanks', 0], ['journal', 'Write a few lines', 'Write', 0],
  ['worship', 'Worship with my church', 'Worship', 1, [0]], ['group', 'Meet with other believers', 'Meet up', 1, [3]], ['serve', 'Serve someone', 'Serve', 1, [6]], ['offer', 'Give generously', 'Give', 1, [0]],
  ['sabbath', 'Keep a Sabbath rest', 'Sabbath', 2, [0]], ['walk', 'Take an easy walk', 'Walk', 2], ['water', 'Drink water through the day', 'Water', 2], ['sleep', 'In bed on time', 'Bed on time', 2]];

export type When = Record<string, number[]>; // the days of the week by discipline. One's own goes by "own:" and its text, because its place in the list can change.
export const ownKey = (text: string) => 'own:' + text;
export const isDue = (w: When | undefined, k: string, date: string) => { const l = w?.[k]; if (!l?.length) return true; const [y, m, d] = date.split('-').map(Number); return l.includes(new Date(y, m - 1, d).getDay()); };
const SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], LONG = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
export const DAYS = LONG.map(x => x.slice(0, -1));
export const daysText = (l?: number[]) => { const s = [...(l || [])].sort(); return !s.length || s.length === 7 ? 'Every day' : s.length === 1 ? LONG[s[0]] : s.join() === '1,2,3,4,5' ? 'Weekdays' : s.join() === '0,6' ? 'Weekends' : s.map(d => SHORT[d]).join(', '); };
// Taps one day on or off. At least one stays, and all seven is the same as every day.
export const flipDay = (w: When | undefined, k: string, day: number): When => { const now = w?.[k]?.length ? w[k] : [0, 1, 2, 3, 4, 5, 6], l = now.includes(day) ? now.filter(d => d !== day) : [...now, day].sort(), n = { ...w }; if (!l.length) return n; if (l.length === 7) delete n[k]; else n[k] = l; return n; };
// Turning one on gives it its usual days
export const startWhen = (w: When | undefined, k: string): When => { const d = DISCIPLINES.find(x => x[0] === k)?.[4], n = { ...w }; if (d) n[k] = [...d]; else delete n[k]; return n; };

/* ---- ready-made fasts ---- */
// food: goes without some food, so the safety answers count. meals once a day needs a clinician's yes when a condition was named.
export type Preset = 'dark' | 'daniel' | 'first' | 'lent' | 'screens' | 'own';
export const PRESETS: { k: Preset; n: string; d: string; food: boolean; hard?: boolean }[] = [
  { k: 'dark', n: '21 days, one meal after dark', d: 'Fast through the day and eat one full evening meal', food: true, hard: true },
  { k: 'daniel', n: 'Daniel Fast', d: '21 days of vegetables, fruit, beans, whole grains, nuts and water. Regular meals.', food: true },
  { k: 'first', n: 'A first fast', d: '7 days, two meals a day', food: true, hard: true },
  { k: 'lent', n: 'Lent', d: 'Set something aside from Ash Wednesday until Easter', food: false },
  { k: 'screens', n: 'Screen fast', d: '21 days without social media and TV', food: false },
  { k: 'own', n: 'Make my own', d: 'Choose the length, the eating window and the food', food: true }];
// Easter Sunday in the Western churches (the Gregorian rule), as [month, day]
export function easter(y: number): [number, number] {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return [Math.floor(n / 31), (n % 31) + 1];
}
const iso = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
// The next Ash Wednesday that is still ahead. From there to the day before Easter is 46 days, Sundays included.
export const ashWednesday = (today: string): string => { for (let y = +today.slice(0, 4); ; y++) { const [m, d] = easter(y), a = iso(new Date(y, m - 1, d - 46)); if (a >= today) return a; } };
export const LENT = 46;
// Not part of a Daniel Fast: bread, sweeteners and refined grains
export const NOT_WHOLE = ['Honey', 'Barbecue sauce', 'Breadcrumbs', 'Whole-wheat bread', 'Whole-wheat buns', 'Egg noodles', 'White rice'];
