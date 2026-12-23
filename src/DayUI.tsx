// A look back at one day: goals, notes, meals and weight. Opened from the week strip on Today and from Progress.
import { useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { showKg } from './body';
import { FaithDay } from './FaithUI';
import { Drop, Stars } from './FoodUI';
import { cooked, madeKey, mark } from './made';
import { add, diff, fmt, habitsOf, isFood, iso, mealsFor, type State } from './plan';
import { Btn, Note, Row, st, T, useTheme } from './ui';

type Set = (f: (s: State) => State) => void;
export const dayTitle = (d: string, t: string) => d === t ? 'Today' : d === add(t, -1) ? 'Yesterday' : fmt(d, { weekday: 'long', month: 'short', day: 'numeric', ...(d.slice(0, 4) === t.slice(0, 4) ? {} : { year: 'numeric' }) });

export function DaySheet({ day: d, open, s, set }: { day: string; open: (d: string | null) => void; s: State; set: Set }) {
  const c = useTheme(), p = s.plan!, t = iso(new Date()), i = diff(p.start, d), on = i >= 0 && i < p.days, l = s.log[d] || {}, food = isFood(p), H = habitsOf(p).filter(h => on || h.k !== 'give'), n = H.filter(h => l.h?.[h.k]).length;
  const made = food ? cooked(s.made).filter(x => x.date === d) : [], plan = food && on ? mealsFor(s, d).filter(m => !made.some(x => x.name === m.n)) : [], kg = food && p.body ? s.weights[d]?.k : 0, near = d === t || d === add(t, -1);
  const log = (x: object) => set(o => ({ ...o, log: { ...o.log, [d]: { ...o.log[d], ...x } } })), H3 = ({ children }: { children: string }) => <T v="h2" style={{ fontSize: 18, marginTop: 26, marginBottom: 6 }}>{children}</T>;
  const go = (label: string, to: string, off: boolean) => <Pressable accessibilityRole="button" accessibilityState={{ disabled: off }} disabled={off} onPress={() => open(to)} style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.4 : 1 }}><T v="b">{label}</T></Pressable>;
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={() => open(null)}>
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={[st.between, { alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 10 }]}>
          <View style={{ flex: 1 }}><T v="h1" style={{ fontSize: 26, lineHeight: 32 }}>{dayTitle(d, t)}</T><T dim>{(i < 0 ? 'Before your plan' : on ? `Day ${i + 1} of ${p.days}` : 'After your plan') + (near ? ', ' + fmt(d, { weekday: 'long', month: 'short', day: 'numeric' }) : '')}</T></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => open(null)} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card }}><T v="b">✕</T></Pressable></View>
        <ScrollView key={d} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 48 }}>
          <View style={{ flexDirection: 'row', borderRadius: 14, padding: 4, backgroundColor: c.card }}>{go('‹ Day before', add(d, -1), false)}{go('Day after ›', add(d, 1), d >= t)}</View>
          <H3>{`Goals, ${n} of ${H.length} done`}</H3><View style={{ height: 12, borderRadius: 9, backgroundColor: c.card, overflow: 'hidden', marginBottom: 4 }}><View style={{ height: 12, width: `${H.length ? (n / H.length) * 100 : 0}%`, backgroundColor: c.on }} /></View>
          {H.map(h => <Row key={h.k} on={!!l.h?.[h.k]} label={h.n} onPress={() => log({ h: { ...l.h, [h.k]: !l.h?.[h.k] } })} />)}
          {l.stop && food ? <Note>You chose to eat early this day.</Note> : null}
          <H3>Notes</H3><TextInput accessibilityLabel={'Notes for ' + dayTitle(d, t)} multiline maxLength={2000} placeholder="No notes for this day. You can add some now." placeholderTextColor={c.dim} value={l.note || ''} onChangeText={note => log({ note })} style={{ backgroundColor: c.card, color: c.ink, borderRadius: 14, padding: 14, minHeight: 120, fontSize: 16, textAlignVertical: 'top' }} />
          <FaithDay s={s} d={d} />
          {made.length || plan.length ? <H3>{made.length + plan.length > 1 ? 'Meals' : 'Meal'}</H3> : null}
          {made.map(x => <View key={x.key} style={{ borderBottomWidth: 1, borderColor: c.line, paddingVertical: 6 }}><View style={st.between}><T v="b" style={{ flex: 1 }}>{x.name}</T><Drop x={x} set={set} /></View><Stars x={x} set={set} /></View>)}
          {plan.map(m => <View key={m.id} style={[st.between, { borderBottomWidth: 1, borderColor: c.line, paddingVertical: 10 }]}><View style={{ flex: 1 }}><T v="b">{m.n}</T><T v="s" dim>On the plan, not marked as made</T></View><Btn quiet label="I made this" onPress={() => set(o => ({ ...o, made: mark(o.made, madeKey(d, m.n), 0) }))} /></View>)}
          {kg ? <><H3>Weight</H3><T>{showKg(kg, p.body!.unit)}</T></> : null}
        </ScrollView>
      </View>
    </Modal>
  );
}
// Every day with a note, newest first
export function NoteList({ s, now, set }: { s: State; now: Date; set: Set }) {
  const c = useTheme(), t = iso(now), [day, open] = useState<string | null>(null), l = Object.keys(s.log).filter(d => d <= t && s.log[d].note?.trim()).sort().reverse();
  return <View><T v="h2" style={{ marginTop: 28, marginBottom: 8 }}>Your notes</T>{l.length ? l.map(d => <Pressable key={d} accessibilityRole="button" accessibilityLabel={`${dayTitle(d, t)}: ${s.log[d].note}`} onPress={() => open(d)} style={[st.between, { minHeight: 58, paddingVertical: 8, borderBottomWidth: 1, borderColor: c.line }]}><View style={{ flex: 1 }}><T v="b">{dayTitle(d, t)}</T><T dim numberOfLines={1}>{s.log[d].note!.trim()}</T></View><T v="h2" color={c.on}>›</T></Pressable>) : <T dim>Notes you write on the Today screen are listed here.</T>}{day ? <DaySheet day={day} open={open} s={s} set={set} /> : null}</View>;
}
