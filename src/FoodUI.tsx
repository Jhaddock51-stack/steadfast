// What is in a meal or a single food. Opened from the meal cards and the grocery list.
import { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { targetsOf } from './BodyUI';
import { amounts, bestOf, caution, extras, FOODS, LIMITS, netCarbs, NOTE, NUTS, percent, plate, show, usual, type Amount, type Item } from './food';
import { average, cooked, favorites, madeKey, mark, times, unmark, weekly, type Cooked } from './made';
import { tap } from './phone';
import { add, fmt, iso, MEALS, windowOf, type Meal, type State } from './plan';
import { BLUE, Btn, Note, st, T, useTheme } from './ui';

type Set = (f: (s: State) => State) => void;

export type Look = { meal?: Meal; food?: string };
const plateOf = (m: Meal, s: State) => plate(m, targetsOf(s)?.protein || 100, windowOf(s.plan!).meals); // 100 g a day when we have no body data
const low = (x: string) => x.startsWith('Vitamin') ? x : x[0].toLowerCase() + x.slice(1), listOf = (x: string[]) => { const l = x.map(low).map(y => y.replace('Vitamin', 'vitamin')); return l.length < 3 ? l.join(' and ') : l.slice(0, -1).join(', ') + ', and ' + l.at(-1); };

export function PlateLine({ m, s, onPress }: { m: Meal; s: State; onPress: () => void }) {
  const c = useTheme(), a = amounts(plateOf(m, s)), cells = [[Math.round(a[0].v).toLocaleString(), 'cal'], [Math.round(a[1].v) + ' g', 'protein'], [Math.round(netCarbs(a)) + ' g', 'net carbs']];
  return <Pressable accessibilityRole="button" accessibilityLabel={`Nutrition in ${m.n}: ${cells.map(x => x.join(' ')).join(', ')}`} onPress={onPress} style={[st.between, { minHeight: 48, marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderColor: c.line, gap: 6 }]}>{cells.map(([v, n]) => <T key={n} v="s" dim><T v="b">{v}</T> {n}</T>)}<T v="h2" color={c.on}>›</T></Pressable>;
}
// ---- Made and rated ----
const Star = ({ on, size }: { on: boolean; size: number }) => { const c = useTheme(); return <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill={on ? c.on : 'none'} stroke={on ? c.on : c.dim} strokeWidth={1.6} strokeLinejoin="round" /></Svg>; };
const save = (set: Set, key: string, r: number) => { tap(); set(o => ({ ...o, made: mark(o.made, key, r) })); };
const drop = (set: Set, key: string) => { tap(); set(o => ({ ...o, made: unmark(o.made, key) })); };
export const Stars = ({ x, set }: { x: Cooked; set: Set }) => <View style={{ flexDirection: 'row', marginLeft: -9 }}>{[1, 2, 3, 4, 5].map(i => <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${i} star${i > 1 ? 's' : ''} for ${x.name}`} accessibilityState={{ selected: i === x.r }} onPress={() => save(set, x.key, i)} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Star on={i <= x.r} size={30} /></Pressable>)}</View>;
function Score({ l }: { l: Cooked[] }) { const a = average(l); return l.length ? <View accessible accessibilityLabel={times(l.length) + (a ? `, average ${a} stars` : '')} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><T v="s" dim>{times(l.length) + (a ? `, ${a}` : '')}</T>{a ? <Star on size={15} /> : null}</View> : null; }
const Quiet = ({ label, said, onPress }: { label: string; said: string; onPress: () => void }) => { const c = useTheme(); return <Pressable accessibilityRole="button" accessibilityLabel={said} hitSlop={8} onPress={onPress} style={{ minHeight: 40, justifyContent: 'center' }}><T v="b" color={c.on}>{label}</T></Pressable>; };
export const Drop = ({ x, set }: { x: Cooked; set: Set }) => <Quiet label="Remove" said={'Remove ' + x.name} onPress={() => drop(set, x.key)} />;
export function MadeLine({ m, s, set }: { m: Meal; s: State; set: Set }) {
  const c = useTheme(), t = iso(new Date()), l = cooked(s.made, m.n), now = l.find(x => x.date === t);
  return <View style={{ borderTopWidth: 1, borderColor: c.line, marginTop: 6, paddingTop: 10 }}>{now ? <><View style={st.between}><T v="b" style={{ flex: 1 }}>{now.r ? 'Made today' : 'Made today. How was it?'}</T><Quiet label="Undo" said={`Undo, I did not make ${m.n} today`} onPress={() => drop(set, now.key)} /></View><Stars x={now} set={set} /></>
    : <View style={st.between}><Pressable accessibilityRole="button" accessibilityLabel={`I made ${m.n} today`} onPress={() => save(set, madeKey(t, m.n), 0)} style={{ minHeight: 44, borderRadius: 14, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: c.bg }}><T v="b">I made this</T></Pressable><Score l={l} /></View>}</View>;
}
function MadeList({ m, s, set }: { m: Meal; s: State; set: Set }) {
  const c = useTheme(), t = iso(new Date()), y = add(t, -1), l = cooked(s.made, m.n), has = (d: string) => l.some(x => x.date === d);
  return <View><Score l={l} />{l.map(x => <View key={x.key} style={{ borderBottomWidth: 1, borderColor: c.line, paddingVertical: 6 }}><View style={st.between}><T v="b" style={{ flex: 1 }}>{x.date === t ? 'Today' : x.date === y ? 'Yesterday' : fmt(x.date, { weekday: 'short', month: 'short', day: 'numeric', ...(x.date.slice(0, 4) === t.slice(0, 4) ? {} : { year: 'numeric' }) })}</T><Quiet label="Remove" said={`Remove ${fmt(x.date, { month: 'long', day: 'numeric' })}`} onPress={() => drop(set, x.key)} /></View><Stars x={x} set={set} /></View>)}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>{has(t) ? null : <Btn quiet label="I made it today" onPress={() => save(set, madeKey(t, m.n), 0)} />}{has(y) ? null : <Btn quiet label="I made it yesterday" onPress={() => save(set, madeKey(y, m.n), 0)} />}</View></View>;
}
export function Favorites({ s, open }: { s: State; open: (l: Look) => void }) {
  const c = useTheme(), l = favorites(s.made).flatMap(x => { const m = MEALS.find(y => y.n === x.name); return m ? [{ ...x, m }] : []; });
  return l.length ? <View><T v="h2" style={{ marginTop: 28, marginBottom: 8 }}>Meals you've made</T>{l.map(x => <Pressable key={x.name} accessibilityRole="button" accessibilityLabel={`${x.name}, ${times(x.n)}${x.avg ? `, average ${x.avg} stars` : ''}`} onPress={() => open({ meal: x.m })} style={[st.between, { minHeight: 52, borderBottomWidth: 1, borderColor: c.line }]}><T v="b" style={{ flex: 1, fontWeight: '600' }}>{x.name}</T>{x.avg ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><T dim>{String(x.avg)}</T><Star on size={15} /></View> : null}<T dim>{x.n > 1 ? x.n + ' times' : 'once'}</T><T v="h2" color={c.on}>›</T></Pressable>)}</View> : null;
}
// The meals part of Progress: totals, meals made each week, and a recipe card for each meal made, best rated first
export function MealsProgress({ s, set, now }: { s: State; set: Set; now: Date }) {
  const c = useTheme(), t = iso(now), [look, open] = useState<Look | null>(null), [every, all] = useState(false), l = cooked(s.made), avg = average(l), w = weekly(s.made, t), top = Math.max(1, ...w.map(x => x.n));
  const cards = favorites(s.made).flatMap(x => { const m = MEALS.find(y => y.n === x.name); return m ? [{ ...x, m, last: cooked(s.made, x.name)[0].date }] : []; }), day = (d: string) => fmt(d, { month: 'short', day: 'numeric' });
  const H = ({ children }: { children: string }) => <T v="h2" style={{ fontSize: 18, marginTop: 24, marginBottom: 10 }}>{children}</T>;
  return <View><T v="h2" style={{ marginTop: 28, marginBottom: 8 }}>Meals</T>{!l.length ? <T dim>Tap “I made this” on a meal and it shows up here with your rating.</T> : <>
    <View style={{ flexDirection: 'row' }}>{([[String(l.length), l.length === 1 ? 'meal made' : 'meals made'], [avg ? String(avg) : '–', avg ? 'average rating' : 'no ratings yet'], [String(w.at(-1)!.n), 'this week']]).map(([a, b], i) => <View key={b} accessible style={{ flex: 1 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><T style={{ fontSize: 40, lineHeight: 46, fontWeight: '800' }}>{a}</T>{i === 1 && avg ? <Star on size={20} /> : null}</View><T v="s" dim>{b}</T></View>)}</View>
    <H>Made each week</H><View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>{w.map((x, i) => <View key={x.from} accessible accessibilityLabel={`Week of ${fmt(x.from, { month: 'long', day: 'numeric' })}, ${x.n} ${x.n === 1 ? 'meal' : 'meals'}`} style={{ flex: 1, alignItems: 'center' }}><T v="b" dim={!x.n}>{x.n}</T><View style={{ alignSelf: 'stretch', height: x.n ? Math.max(8, (x.n / top) * 84) : 3, marginTop: 4, marginBottom: 6, borderRadius: x.n ? 8 : 2, backgroundColor: x.n ? c.on : c.line }} /><T v="s" dim={i < w.length - 1} numberOfLines={1} style={{ fontSize: 13 }}>{day(x.from)}</T></View>)}</View>
    {cards.length ? <H>Your recipe cards</H> : null}{(every ? cards : cards.slice(0, 3)).map(x => <Pressable key={x.name} accessibilityRole="button" accessibilityHint="Opens your ratings and the nutrition" onPress={() => open({ meal: x.m })} style={[st.card, { backgroundColor: c.card }]}>
      <View style={st.between}><T v="b" style={{ flex: 1 }}>{x.name}</T>{x.avg ? <View accessible accessibilityLabel={`Average ${x.avg} stars`} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><T v="b">{String(x.avg)}</T><Star on size={18} /></View> : <T v="s" dim>Not rated</T>}</View>
      <T v="s" dim>{`${times(x.n)}, ${x.n > 1 ? 'last ' : ''}${x.last === t ? 'today' : 'on ' + day(x.last)}`}</T><T v="s" style={{ marginTop: 8, fontWeight: '700' }}>{x.m.i.join(', ')}</T><T v="s" style={{ marginTop: 4 }}>{x.m.h}</T></Pressable>)}
    {cards.length > 3 ? <Quiet label={every ? 'Show fewer' : `Show all ${cards.length}`} said={every ? 'Show fewer recipe cards' : `Show all ${cards.length} recipe cards`} onPress={() => all(!every)} /> : null}</>}{look ? <FoodSheet look={look} open={open} s={s} set={set} /> : null}</View>;
}
function Foods({ items, cal, pick }: { items: Item[]; cal?: boolean; pick: (name: string) => void }) {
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
export function FoodSheet({ look, open, s, set }: { look: Look; open: (l: Look | null) => void; s: State; set: Set }) {
  const c = useTheme(), p = s.plan!, [per100, setPer] = useState(false), m = look.meal, t = targetsOf(s), items = m ? plateOf(m, s) : [], one = look.food ? items.find(x => x.name === look.food) || usual(look.food) : null;
  const a = amounts(one ? [per100 ? { ...one, g: 100 } : one] : items), best = bestOf(a), care = caution(p.flags || [], a), meals = windowOf(p).meals, aim = t ? t.kcal / meals : 0;
  const pick = (food: string) => { setPer(false); open({ meal: m, food }); }, H = ({ children }: { children: string }) => <T v="h2" style={{ fontSize: 18, marginTop: 26, marginBottom: 6 }}>{children}</T>;
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={() => open(null)}>
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={[st.between, { alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 10 }]}>
          <View style={{ flex: 1 }}>{one && m ? <Pressable accessibilityRole="button" hitSlop={8} style={{ minHeight: 40, justifyContent: 'center' }} onPress={() => { setPer(false); open({ meal: m }); }}><T v="b" color={c.on}>{'‹ ' + m.n}</T></Pressable> : null}<T v="h1" style={{ fontSize: 26, lineHeight: 32 }}>{one ? one.name : m!.n}</T></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => open(null)} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card }}><T v="b">✕</T></Pressable></View>
        <ScrollView key={(m?.n || '') + (look.food || '')} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 48 }}>
          {one ? <View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 14, backgroundColor: c.card }}>{[[one.label, false], ['100 g', true]].map(([l, v]) => { const on = per100 === v; return <Pressable key={String(v)} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setPer(v as boolean)} style={{ flex: 1, minHeight: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? BLUE : undefined }}><T v="b" color={on ? '#FFF' : c.ink}>{l as string}</T></Pressable>; })}</View> : <T dim>{t?.protein ? 'Your portion' : 'A typical portion'}</T>}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 18, marginBottom: 4 }}>{[[Math.round(a[0].v).toLocaleString(), 'calories'], [show(1, a[1]), 'protein'], [Math.round(netCarbs(a) * 10) / 10 + ' g', 'net carbs'], [show(2, a[2]), 'fat']].map(([v, n]) => <View key={n} style={{ flex: 1 }}><T v="h2" numberOfLines={1} style={{ fontSize: 22 }}>{v}</T><T v="s" dim>{n}</T></View>)}</View>
          {best.length ? <Note>{`Rich in ${listOf(best)}.`}</Note> : null}{care ? <Note><T v="b">{care}</T></Note> : null}
          {one ? null : <><H>Times you made it</H><MadeList m={m!} s={s} set={set} /><H>What's in it</H><Foods items={items} pick={pick} /></>}
          {!one && aim && a[0].v < aim * 0.9 ? <><H>Round it out</H><T>{`This plate has about ${Math.round((a[0].v / aim) * 100)}% of the ${Math.round(aim).toLocaleString()} calories you're aiming for${meals > 1 ? ' at each meal' : ' today'}. Eating enough matters, so add some of these:`}</T><Foods items={extras(p.style || 'any', p.avoid)} cal pick={pick} /></> : null}
          <H>Macros</H><Nutrients a={a} group="macro" /><H>Minerals</H><Nutrients a={a} group="mineral" /><H>Vitamins</H><Nutrients a={a} group="vitamin" />
          <T v="s" dim style={{ marginTop: 16 }}>{`${one && NOTE[one.name] ? NOTE[one.name] + ' ' : ''}Percentages are of the FDA Daily Value for adults. ${a.some(x => x.part) ? 'A plus sign means that USDA has no figure for one of the foods, so the real amount may be higher. ' : ''}Vegetables are measured raw, and cooking lowers some vitamins, mainly C and folate. These are estimates: brands and cuts vary.`}</T>
          <T v="s" dim style={{ marginTop: 8 }}>{`Source: USDA National Nutrient Database, Release 28${one ? `, “${FOODS[one.name][1]}”` : ''}.`}</T>
        </ScrollView>
      </View>
    </Modal>
  );
}
