// The color sets, and everything drawn from them. No UI. The web version embeds this same file.
export type Look = { color: string; mode: 'auto' | 'light' | 'dark' };
export const LOOK: Look = { color: 'blue', mode: 'auto' };
export const MODES: [Look['mode'], string][] = [['auto', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']];
// key, name, the main color, and the one for the eating window. The two stay far apart, so the screen still says at a glance which part of the day it is.
export const COLORS: [string, string, string, string][] = [
  ['blue', 'Blue', '#1D46E8', '#C9371C'], ['teal', 'Teal', '#0E6A78', '#C9371C'], ['green', 'Green', '#1B6B45', '#B4500B'], ['purple', 'Purple', '#6A3DC4', '#BF4A0A'],
  ['red', 'Red', '#A8233C', '#1B5E9E'], ['orange', 'Orange', '#B34A0C', '#1B5E9E'], ['graphite', 'Graphite', '#3B4252', '#C9371C'],
];
const part = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => '#' + part(a).map((x, i) => Math.round(x + (part(b)[i] - x) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
export const lookOf = (x: unknown): Look => { const l = (x || {}) as Partial<Look>; return { color: COLORS.some(c => c[0] === l.color) ? l.color! : 'blue', mode: MODES.some(m => m[0] === l.mode) ? l.mode! : 'auto' }; };
export function paint(look: Look | undefined, dark: boolean) {
  const [k, , main, eat] = COLORS.find(c => c[0] === look?.color) || COLORS[0], blue = k === 'blue';
  return dark
    ? { bg: '#101217', card: '#1B1E26', ink: '#F4F5F8', dim: '#A9AEBC', line: '#30343F', done: '#1D5A36', doneInk: '#D5F7E1', main, eat, on: blue ? '#8FA6FF' : mix(main, '#FFFFFF', 0.58), note: blue ? '#1C2750' : mix(main, '#101217', 0.62), l1: blue ? '#26356F' : mix(main, '#101217', 0.5), l2: blue ? '#3450BD' : mix(main, '#101217', 0.18), l2ink: '#FFFFFF' }
    : { bg: '#FFFFFF', card: '#F3F4F7', ink: '#11131A', dim: '#565B69', line: '#DCDFE6', done: '#BFEBCD', doneInk: '#0B4A26', main, eat, on: main, note: blue ? '#E8EDFF' : mix(main, '#FFFFFF', 0.89), l1: blue ? '#CBD5FF' : mix(main, '#FFFFFF', 0.76), l2: blue ? '#8EA4FF' : mix(main, '#FFFFFF', 0.48), l2ink: '#11131A' };
}
