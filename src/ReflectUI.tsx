// Reflection: one box, up to three tabs. Used on Today and on a past day. The journal on Progress lists all of it.
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { DaySheet, dayTitle } from './DayUI';
import { prayedOn, readOn } from './faith';
import { cooked } from './made';
import { tap } from './phone';
import { diff, eats, habitsOf, iso, type Plan, type State } from './plan';
import { anyWords, entries, FEEL, firstOpen, has, kindsFor, KINDS, promptFor, recap, type Kind } from './reflect';
import { called } from './recipes';
import { Chip, st, T, useTheme } from './ui';

type Set = (f: (s: State) => State) => void;
const kindsOf = (p: Plan) => { const faith = p.why !== 'health'; return kindsFor(faith || p.habits.includes('pray'), faith || p.habits.includes('read')); };
export function Reflection({ s, set, d, tab }: { s: State; set: Set; d: string; tab?: Kind }) {
  const c = useTheme(), p = s.plan!, l = s.log[d] || {}, kinds = kindsOf(p), [k, go] = useState<Kind>(() => tab || firstOpen(l, kinds)), n = diff(p.start, d), read = readOn(s.reads, d).map(x => x.ref).join(', '), H = habitsOf(p, d).filter(h => (n >= 0 && n < p.days) || h.k !== 'give');
  const put = (x: object) => set(o => ({ ...o, log: { ...o.log, [d]: { ...o.log[d], ...x } } }));
  // The first words of the day also tick "Write a few lines", when that is a goal
  const write = (v: string) => set(o => { const was = o.log[d] || {}, now = { ...was, [k]: v }; return { ...o, log: { ...o.log, [d]: !anyWords(was) && anyWords(now) && o.plan!.habits.includes('journal') ? { ...now, h: { ...was.h, journal: true } } : now } }; });
  const facts = recap({ done: H.filter(h => l.h?.[h.k]).length, of: H.length, read, prayed: prayedOn(s.prayers, d).length, made: eats(p) ? cooked(s.made).filter(x => x.date === d).map(x => called(s.recipes, x.name)) : [] });
  return <View>
    {kinds.length > 1 ? <View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 14, backgroundColor: c.card, marginBottom: 12 }}>{kinds.map(([x, short, name]) => { const on = x === k; return <Pressable key={x} accessibilityRole="tab" accessibilityLabel={name + (has(l, x) ? ', written' : '')} accessibilityState={{ selected: on }} onPress={() => { tap(); go(x); }} style={{ flex: 1, flexDirection: 'row', gap: 7, minHeight: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.main : undefined }}><T v="b" color={on ? '#FFF' : c.ink}>{short}</T>{has(l, x) ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: on ? '#FFF' : c.on }} /> : null}</Pressable>; })}</View> : null}
    {k === 'note' ? <><T v="s" dim>{'So far: ' + facts}</T><View style={[st.chips, { marginBottom: 14 }]}>{FEEL.map((x, i) => <Chip key={x} on={l.feel === i + 1} label={x} onPress={() => put({ feel: l.feel === i + 1 ? 0 : i + 1 })} />)}</View></> : null}
    <T v="b" style={{ marginBottom: 8 }}>{promptFor(k, n, read, d !== iso(new Date()))}</T>
    <TextInput key={k + d} accessibilityLabel={`${KINDS.find(x => x[0] === k)![2]} for ${dayTitle(d, iso(new Date()))}`} multiline maxLength={5000} placeholder="A line or two is plenty" placeholderTextColor={c.dim} value={l[k] || ''} onChangeText={write} style={{ backgroundColor: c.card, color: c.ink, borderRadius: 14, padding: 14, minHeight: 120, fontSize: 16, lineHeight: 23, textAlignVertical: 'top' }} />
  </View>;
}
// Everything written, on Progress
export function Journal({ s, now, set }: { s: State; now: Date; set: Set }) {
  const c = useTheme(), t = iso(now), [only, pick] = useState<Kind | ''>(''), [n, more] = useState(10), [day, open] = useState<string | null>(null), [tab, at] = useState<Kind>('note'), kinds = kindsOf(s.plan!), l = entries(s.log, t, only);
  return <View><T v="h2" style={{ marginTop: 28, marginBottom: 8 }}>Your journal</T>
    {kinds.length > 1 ? <View style={[st.chips, { marginBottom: 8 }]}>{([['', 'All'], ...kinds] as [Kind | '', string][]).map(([k, x]) => <Chip key={k} on={only === k} label={x} onPress={() => { pick(k); more(10); }} />)}</View> : null}
    {l.length ? l.slice(0, n).map(e => <Pressable key={e.d + e.k} accessibilityRole="button" accessibilityLabel={`${dayTitle(e.d, t)}, ${e.name}: ${e.text}`} onPress={() => { at(e.k); open(e.d); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: c.line, gap: 2 }}><View style={st.between}><T v="b">{dayTitle(e.d, t)}</T><T v="s" dim>{e.name}</T></View><T numberOfLines={4}>{e.text}</T></Pressable>) : <T dim>What you write under Reflection on the Today screen is listed here.</T>}
    {l.length > n ? <Pressable accessibilityRole="button" onPress={() => more(n + 20)} style={{ minHeight: 48, justifyContent: 'center' }}><T v="b" color={c.on}>Show older</T></Pressable> : null}
    {day ? <DaySheet day={day} tab={tab} open={open} s={s} set={set} /> : null}</View>;
}
