// Bible text from YouVersion, the people behind the Bible app. Each version belongs to its publisher, so the text is asked for when it is shown,
// kept only as long as YouVersion's answer allows, and always shown with the publisher's copyright line. The key comes from Expo's project settings, not from this code.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { readRef } from './verses';

// Only the first word counts, so a key that was pasted twice or with a space after it still works.
const KEY = (process.env.EXPO_PUBLIC_YVP_APP_KEY || '').trim().split(/\s+/)[0], API = 'https://api.youversion.com/v1/bibles/', STORE = 'scripture.cache';
export const hasBible = !!KEY;
type Kept = Record<string, { v: string; until: number }>;
let kept: Promise<Kept> | null = null; // read once, and shared by every request

// How long an answer may be reused, in ms. YouVersion says so with each one. 0: not at all.
export function lifeOf(control: string | null, age: string | null): number {
  if (!control || /no-store|no-cache/i.test(control)) return 0;
  const m = control.match(/max-age=(\d+)/i); return m ? Math.max(0, +m[1] - (Number(age) || 0)) * 1000 : 0;
}
async function ask(path: string, field: string): Promise<string> {
  kept ??= AsyncStorage.getItem(STORE).then(x => JSON.parse(x || '{}') as Kept).catch(() => ({}));
  const now = Date.now(), all = await kept, k = path + '#' + field; if (all[k] && all[k].until > now) return all[k].v;
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 12000);
  try {
    const r = await fetch(API + path, { headers: { 'X-YVP-App-Key': KEY, Accept: 'application/json' }, signal: stop.signal });
    if (!r.ok) throw new Error(String(r.status));
    const v = ((await r.json()) as Record<string, unknown>)[field]; if (typeof v !== 'string' || !v.trim()) throw new Error('empty');
    const life = lifeOf(r.headers.get('cache-control'), r.headers.get('age')); for (const x of Object.keys(all)) if (all[x].until <= now) delete all[x];
    if (life) all[k] = { v, until: now + life }; AsyncStorage.setItem(STORE, JSON.stringify(all)).catch(() => {});
    return v.replace(/\s+/g, ' ').trim();
  } finally { clearTimeout(timer); }
}
export type Text = { state: 'none' | 'wait' | 'ok' | 'fail'; text: string; by: string; why: string };
const NONE: Text = { state: 'none', text: '', by: '', why: '' };
// The words of a verse in one version. Off when the person typed their own.
export function useVerse(ref: string, version: string, off: boolean): Text & { again: () => void } {
  const id = readRef(ref)?.id || '', use = hasBible && !off && !!id, [x, set] = useState<Text>(use ? { ...NONE, state: 'wait' } : NONE), [n, more] = useState(0);
  useEffect(() => {
    if (!use) { set(NONE); return; }
    let on = true; set({ ...NONE, state: 'wait' });
    Promise.all([ask(`${version}/passages/${id}`, 'content'), ask(version, 'copyright')]).then(([text, by]) => { if (on) set({ state: 'ok', text, by, why: '' }); },
      e => { const m = String(e?.message); if (on) set({ ...NONE, state: 'fail', why: m === '401' || m === '403' || m === '412' ? 'This version isn’t available inside the app yet.' : m === '404' ? 'YouVersion doesn’t have that verse in this version.' : m === '429' ? 'YouVersion is busy. Try again in a few minutes.' : 'Couldn’t reach YouVersion. Check your connection.' }); });
    return () => { on = false; };
  }, [use, id, version, n]);
  return { ...x, again: () => more(k => k + 1) };
}
