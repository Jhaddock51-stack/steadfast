// A look back at one day: goals, reflection, meals and weight. Opened from the week strip on Today and from Progress.
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { showKg } from './body';
import { FaithDay } from './FaithUI';
import { Drop, Stars } from './FoodUI';
import { gap, passageFor } from './journey';
import { putLog, Times } from './JourneyUI';
import { cooked, madeKey, mark } from './made';
import { called, nameOf } from './recipes';
import { add, diff, eats, everyday, fmt, habitsOf, isFood, iso, mealsFor, windowOf, type State } from './plan';
import type { Kind } from './reflect';
import { Reflection } from './ReflectUI';
import { Btn, Note, Row, st, T, useTheme } from './ui';

type Set = (f: (s: State) => State) => void;
export const dayTitle = (d: string, t: string) => d === t ? 'Today' : d === add(t, -1) ? 'Yesterday' : fmt(d, { weekday: 'long', month: 'short', day: 'numeric', ...(d.slice(0, 4) === t.slice(0, 4) ? {} : { year: 'numeric' }) });

export function DaySheet({ day: d, tab, open, s, set }: { day: string; tab?: Kind; open: (d: string | null) => void; s: State; set: Set }) {
  const c = useTheme(), p = s.plan!, t = iso(new Date()), i = diff(p.start, d), all = everyday(p), on = all || (i >= 0 && i < p.days), l = s.log[d] || {}, food = eats(p), H = habitsOf(p).filter(h => on || h.k !== 'give'), n = H.filter(h => l.h?.[h.k]).length;
  const made = food ? cooked(s.made).filter(x => x.date === d) : [], plan = isFood(p) && eats(p) && on ? mealsFor(s, d).filter(m => !made.some(x => x.name === m.n)) : [], kg = food && p.body ? s.weights[d]?.k : 0, near = d === t || d === add(t, -1);
  const log = (x: object) => set(o => ({ ...o, log: { ...o.log, [d]: { ...o.log[d], ...x } } })), H3 = ({ children }: { children: string }) => <T v="h2" style={{ fontSize: 18, marginTop: 26, marginBottom: 6 }}>{children}</T>;
  const go = (label: string, to: string, off: boolean) => <Pressable accessibilityRole="button" accessibilityState={{ disabled: off }} disabled={off} onPress={() => open(to)} style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.4 : 1 }}><T v="b">{label}</T></Pressable>;
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={() => open(null)}>
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={[st.between, { alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 10 }]}>
          <View style={{ flex: 1 }}><T v="h1" style={{ fontSize: 26, lineHeight: 32 }}>{dayTitle(d, t)}</T><T dim>{(all ? 'Everyday' : i < 0 ? 'Before your plan' : on ? `Day ${i + 1} of ${p.days}` : 'After your plan') + (near ? ', ' + fmt(d, { weekday: 'long', month: 'short', day: 'numeric' }) : '')}</T></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => open(null)} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card }}><T v="b">✕</T></Pressable></View>
        <ScrollView key={d} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 48 }}>
          <View style={{ flexDirection: 'row', borderRadius: 14, padding: 4, backgroundColor: c.card }}>{go('‹ Day before', add(d, -1), false)}{go('Day after ›', add(d, 1), d >= t)}</View>
          <H3>{`Goals, ${n} of ${H.length} done`}</H3><View style={{ height: 12, borderRadius: 9, backgroundColor: c.card, overflow: 'hidden', marginBottom: 4 }}><View style={{ height: 12, width: `${H.length ? (n / H.length) * 100 : 0}%`, backgroundColor: c.on }} /></View>
          {H.map(h => <Row key={h.k} on={!!l.h?.[h.k]} label={h.n} onPress={() => log({ h: { ...l.h, [h.k]: !l.h?.[h.k] } })} />)}
          {l.stop && food ? <Note>You chose to eat early this day.</Note> : null}
          {isFood(p) && on ? <><H3>Eating times</H3><Times l={l} put={f => putLog(set, d, f)} early={windowOf(p).open} />{gap(s.log[add(d, -1)], l) ? <T v="s" dim>{`About ${Math.round(gap(s.log[add(d, -1)], l))} hours after your last bite the day before.`}</T> : null}</> : null}
          {l.f && !all && on ? <><H3>Passage</H3><T>{passageFor(i + 1, p.days).ref}</T></> : null}
          <H3>Reflection</H3><Reflection key={d} s={s} set={set} d={d} tab={tab} />
          <FaithDay s={s} d={d} />
          {made.length || plan.length ? <H3>{made.length + plan.length > 1 ? 'Meals' : 'Meal'}</H3> : null}
          {made.map(x => <View key={x.key} style={{ borderBottomWidth: 1, borderColor: c.line, paddingVertical: 6 }}><View style={st.between}><T v="b" style={{ flex: 1 }}>{called(s.recipes, x.name)}</T><Drop x={x} set={set} /></View><Stars x={x} set={set} /></View>)}
          {plan.map(m => <View key={m.id} style={[st.between, { borderBottomWidth: 1, borderColor: c.line, paddingVertical: 10 }]}><View style={{ flex: 1 }}><T v="b">{nameOf(m)}</T><T v="s" dim>On the plan, not marked as made</T></View><Btn quiet label="I made this" onPress={() => set(o => ({ ...o, made: mark(o.made, madeKey(d, m.n), 0) }))} /></View>)}
          {kg ? <><H3>Weight</H3><T>{showKg(kg, p.body!.unit)}</T></> : null}
        </ScrollView>
      </View>
    </Modal>
  );
}
