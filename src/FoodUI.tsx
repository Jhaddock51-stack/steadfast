// What is in a food or a plate, and the meals made and rated.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { amounts, bestOf, caution, FOODS, LIMITS, netCarbs, NOTE, NUTS, percent, show, type Amount, type Item } from './food';
import { average, cooked, favorites, madeKey, mark, times, unmark, weekly, type Cooked } from './made';
import { tap } from './phone';
import { add, fmt, iso, type State } from './plan';
import { nameOf, recipe } from './recipes';
import { Btn, Note, st, T, useTheme } from './ui';

type Set = (f: (s: State) => State) => void;

const low = (x: string) => x.startsWith('Vitamin') ? x : x[0].toLowerCase() + x.slice(1), listOf = (x: string[]) => { const l = x.map(low).map(y => y.replace('Vitamin', 'vitamin')); return l.length < 3 ? l.join(' and ') : l.slice(0, -1).join(', ') + ', and ' + l.at(-1); };

// ---- Made and rated ----
export const Star = ({ on, size }: { on: boolean; size: number }) => { const c = useTheme(); return <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill={on ? c.on : 'none'} stroke={on ? c.on : c.dim} strokeWidth={1.6} strokeLinejoin="round" /></Svg>; };
const save = (set: Set, key: string, r: number) => { tap(); set(o => ({ ...o, made: mark(o.made, key, r) })); };
const drop = (set: Set, key: string) => { tap(); set(o => ({ ...o, made: unmark(o.made, key) })); };
export const Stars = ({ x, set }: { x: Cooked; set: Set }) => <View style={{ flexDirection: 'row', marginLeft: -9 }}>{[1, 2, 3, 4, 5].map(i => <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${i} star${i > 1 ? 's' : ''} for ${x.name}`} accessibilityState={{ selected: i === x.r }} onPress={() => save(set, x.key, i)} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Star on={i <= x.r} size={30} /></Pressable>)}</View>;
export function Score({ l }: { l: Cooked[] }) { const a = average(l); return l.length ? <View accessible accessibilityLabel={times(l.length) + (a ? `, average ${a} stars` : '')} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><T v="s" dim>{times(l.length) + (a ? `, ${a}` : '')}</T>{a ? <Star on size={15} /> : null}</View> : null; }
export const Quiet = ({ label, said, onPress }: { label: string; said: string; onPress: () => void }) => { const c = useTheme(); return <Pressable accessibilityRole="button" accessibilityLabel={said} hitSlop={8} onPress={onPress} style={{ minHeight: 40, justifyContent: 'center' }}><T v="b" color={c.on}>{label}</T></Pressable>; };
export const Drop = ({ x, set }: { x: Cooked; set: Set }) => <Quiet label="Remove" said={'Remove ' + x.name} onPress={() => drop(set, x.key)} />;
export function MadeLine({ m, s, set }: { m: { n: string; title?: string }; s: State; set: Set }) {
  const c = useTheme(), t = iso(new Date()), l = cooked(s.made, m.n), now = l.find(x => x.date === t);
  return <View style={{ borderTopWidth: 1, borderColor: c.line, marginTop: 6, paddingTop: 10 }}>{now ? <><View style={st.between}><T v="b" style={{ flex: 1 }}>{now.r ? 'Made today' : 'Made today. How was it?'}</T><Quiet label="Undo" said={`Undo, I did not make ${nameOf(m)} today`} onPress={() => drop(set, now.key)} /></View><Stars x={now} set={set} /></>
    : <View style={st.between}><Pressable accessibilityRole="button" accessibilityLabel={`I made ${nameOf(m)} today`} onPress={() => save(set, madeKey(t, m.n), 0)} style={{ minHeight: 44, borderRadius: 14, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: c.bg }}><T v="b">I made this</T></Pressable><Score l={l} /></View>}</View>;
}
export function MadeList({ m, s, set }: { m: { n: string }; s: State; set: Set }) {
  const c = useTheme(), t = iso(new Date()), y = add(t, -1), l = cooked(s.made, m.n), has = (d: string) => l.some(x => x.date === d);
  return <View><Score l={l} />{l.map(x => <View key={x.key} style={{ borderBottomWidth: 1, borderColor: c.line, paddingVertical: 6 }}><View style={st.between}><T v="b" style={{ flex: 1 }}>{x.date === t ? 'Today' : x.date === y ? 'Yesterday' : fmt(x.date, { weekday: 'short', month: 'short', day: 'numeric', ...(x.date.slice(0, 4) === t.slice(0, 4) ? {} : { year: 'numeric' }) })}</T><Quiet label="Remove" said={`Remove ${fmt(x.date, { month: 'long', day: 'numeric' })}`} onPress={() => drop(set, x.key)} /></View><Stars x={x} set={set} /></View>)}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>{has(t) ? null : <Btn quiet label="I made it today" onPress={() => save(set, madeKey(t, m.n), 0)} />}{has(y) ? null : <Btn quiet label="I made it yesterday" onPress={() => save(set, madeKey(y, m.n), 0)} />}</View></View>;
}
// The meals part of Progress: totals, meals made each week, and a recipe card for each meal made, best rated first
export function MealsProgress({ s, now, open }: { s: State; now: Date; open: (name: string) => void }) {
  const c = useTheme(), t = iso(now), [every, all] = useState(false), l = cooked(s.made), avg = average(l), w = weekly(s.made, t), top = Math.max(1, ...w.map(x => x.n));
  const cards = favorites(s.made).flatMap(x => { const m = recipe(x.name, s.recipes); return m ? [{ ...x, m, last: cooked(s.made, x.name)[0].date }] : []; }), day = (d: string) => fmt(d, { month: 'short', day: 'numeric' });
  const H = ({ children }: { children: string }) => <T v="h2" style={{ fontSize: 18, marginTop: 24, marginBottom: 10 }}>{children}</T>;
  return <View><T v="h2" style={{ marginTop: 28, marginBottom: 8 }}>Meals</T>{!l.length ? <T dim>Tap “I made this” on a meal and it shows up here with your rating.</T> : <>
    <View style={{ flexDirection: 'row' }}>{([[String(l.length), l.length === 1 ? 'meal made' : 'meals made'], [avg ? String(avg) : '–', avg ? 'average rating' : 'no ratings yet'], [String(w.at(-1)!.n), 'this week']]).map(([a, b], i) => <View key={b} accessible style={{ flex: 1 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><T style={{ fontSize: 40, lineHeight: 46, fontWeight: '800' }}>{a}</T>{i === 1 && avg ? <Star on size={20} /> : null}</View><T v="s" dim>{b}</T></View>)}</View>
    <H>Made each week</H><View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>{w.map((x, i) => <View key={x.from} accessible accessibilityLabel={`Week of ${fmt(x.from, { month: 'long', day: 'numeric' })}, ${x.n} ${x.n === 1 ? 'meal' : 'meals'}`} style={{ flex: 1, alignItems: 'center' }}><T v="b" dim={!x.n}>{x.n}</T><View style={{ alignSelf: 'stretch', height: x.n ? Math.max(8, (x.n / top) * 84) : 3, marginTop: 4, marginBottom: 6, borderRadius: x.n ? 8 : 2, backgroundColor: x.n ? c.on : c.line }} /><T v="s" dim={i < w.length - 1} numberOfLines={1} style={{ fontSize: 13 }}>{day(x.from)}</T></View>)}</View>
    {cards.length ? <H>Your recipe cards</H> : null}{(every ? cards : cards.slice(0, 3)).map(x => <Pressable key={x.name} accessibilityRole="button" accessibilityHint="Opens the recipe" onPress={() => open(x.name)} style={[st.card, { backgroundColor: c.card }]}>
      <View style={st.between}><T v="b" style={{ flex: 1 }}>{nameOf(x.m)}</T>{x.avg ? <View accessible accessibilityLabel={`Average ${x.avg} stars`} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><T v="b">{String(x.avg)}</T><Star on size={18} /></View> : <T v="s" dim>Not rated</T>}</View>
      <T v="s" dim>{`${times(x.n)}, ${x.n > 1 ? 'last ' : ''}${x.last === t ? 'today' : 'on ' + day(x.last)}`}</T><T v="s" style={{ marginTop: 8, fontWeight: '700' }}>{x.m.items.slice(0, 5).map(y => y[0]).join(', ')}</T><T v="s" dim style={{ marginTop: 4 }}>{`${x.m.a} min of cooking`}</T></Pressable>)}
    {cards.length > 3 ? <Quiet label={every ? 'Show fewer' : `Show all ${cards.length}`} said={every ? 'Show fewer recipe cards' : `Show all ${cards.length} recipe cards`} onPress={() => all(!every)} /> : null}</>}</View>;
}
export function Foods({ items, cal, pick }: { items: Item[]; cal?: boolean; pick: (name: string) => void }) {
  const c = useTheme();
  return <View>{items.map(x => <Pressable key={x.name} accessibilityRole="button" onPress={() => pick(x.name)} style={[st.between, { minHeight: 50, borderBottomWidth: 1, borderColor: c.line }]}><T v="b" style={{ flex: 1, fontWeight: '600' }}>{x.name}</T><T dim>{x.label + (cal ? `, ${Math.round(amounts([x])[0].v)} cal` : '')}</T><T v="h2" color={c.on}>›</T></Pressable>)}</View>;
}
function Nutrients({ a, group }: { a: Amount[]; group: string }) {
  const c = useTheme();
  return <View>{NUTS.map((n, k) => {
    if (n[4] !== group || k === 0) return null;
    const p = percent(k, a[k]), t = show(k, a[k]), bar = p !== null && t !== 'No data', per = bar ? p + '%' + (LIMITS.includes(n[0]) ? ' of limit' : '') : '';
    return <View key={n[0]} accessible accessibilityLabel={`${n[1]}, ${t}${per ? ', ' + per : ''}`} style={{ paddingVertical: 8, gap: 5 }}><View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}><T style={{ flex: 1 }}>{n[1]}</T><T v="b">{t}</T><T v="s" dim style={{ width: 92, textAlign: 'right' }}>{per}</T></View>
      {bar ? <View style={{ height: 7, borderRadius: 9, backgroundColor: c.card, overflow: 'hidden' }}><View style={{ height: 7, borderRadius: 9, width: `${Math.min(100, p)}%`, backgroundColor: c.on }} /></View> : null}</View>;
  })}</View>;
}
// The full nutrition of some foods: the big four, what it is rich in, and every nutrient. `one` is set for a single food.
export function Nutrition({ items, one, flags }: { items: Item[]; one?: string; flags: string[] }) {
  const a = amounts(items), best = bestOf(a), care = caution(flags, a), H = ({ children }: { children: string }) => <T v="h2" style={{ fontSize: 18, marginTop: 26, marginBottom: 6 }}>{children}</T>;
  return <View><View style={{ flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 4 }}>{[[Math.round(a[0].v).toLocaleString(), 'calories'], [show(1, a[1]), 'protein'], [Math.round(netCarbs(a) * 10) / 10 + ' g', 'net carbs'], [show(2, a[2]), 'fat']].map(([v, n]) => <View key={n} style={{ flex: 1 }}><T v="h2" numberOfLines={1} style={{ fontSize: 22 }}>{v}</T><T v="s" dim>{n}</T></View>)}</View>
    {best.length ? <Note>{`Rich in ${listOf(best)}.`}</Note> : null}{care ? <Note><T v="b">{care}</T></Note> : null}
    <H>Macros</H><Nutrients a={a} group="macro" /><H>Minerals</H><Nutrients a={a} group="mineral" /><H>Vitamins</H><Nutrients a={a} group="vitamin" />
    <T v="s" dim style={{ marginTop: 16 }}>{`${one && NOTE[one] ? NOTE[one] + ' ' : ''}Percentages are of the FDA Daily Value for adults. ${a.some(x => x.part) ? 'A plus sign means that USDA has no figure for one of the foods, so the real amount may be higher. ' : ''}Vegetables are measured raw, and cooking lowers some vitamins, mainly C and folate. Canned beans are counted without salt. These are estimates: brands and cuts vary, and salt you add isn't counted.`}</T>
    <T v="s" dim style={{ marginTop: 8 }}>{`Source: USDA National Nutrient Database, Release 28${one ? `, “${FOODS[one][1]}”` : ''}.`}</T></View>;
}
export function OneFood({ item, flags }: { item: Item; flags: string[] }) {
  const c = useTheme(), [per100, setPer] = useState(false);
  return <View><View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 14, backgroundColor: c.card }}>{([[item.label, false], ['100 g', true]] as [string, boolean][]).map(([l, v]) => { const on = per100 === v; return <Pressable key={String(v)} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setPer(v)} style={{ flex: 1, minHeight: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.main : undefined }}><T v="b" color={on ? '#FFF' : c.ink}>{l}</T></Pressable>; })}</View><Nutrition items={[per100 ? { ...item, g: 100 } : item]} one={item.name} flags={flags} /></View>;
}
