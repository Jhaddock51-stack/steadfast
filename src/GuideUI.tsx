// The guidelines on Today. guide.ts decides what they say.
import { View } from 'react-native';
import { tooLight } from './body';
import { nextUp, refOf, waiting } from './faith';
import { guide } from './guide';
import { add, clock, dueOn, everyday, diff, habitsOf, isFood, iso, kind, mins, stage, windowOf, type State } from './plan';
import { Note, st, T, useTheme } from './ui';

export function Guidelines({ s, now }: { s: State; now: Date }) {
  const c = useTheme(), p = s.plan!, t = iso(now), food = isFood(p), sg = stage(p, t);
  const g = guide({ today: t, last7: Array.from({ length: 7 }, (_, k) => add(t, k - 7)), day: diff(p.start, t) + 1, days: p.days, stage: sg, start: p.start, everyday: everyday(p), walks: everyday(p) ? kind(p) !== 'rest' : food && !tooLight(p.body, s.weights), food, hold: food && tooLight(p.body, s.weights), keto: food && p.style === 'keto', meals: windowOf(p).meals, widest: p.sched === 'twelve', healthy: p.flags.includes('none'), caf: food || everyday(p) ? p.caf : '', cut: clock(mins(p.cut)), open: clock(mins(p.open)), metric: p.body?.unit === 'si', due: (k, d) => dueOn(p, k, d), daniel: p.preset === 'daniel', habits: habitsOf(p, t).filter(h => sg === 'on' || h.k !== 'give'), log: s.log, waiting: waiting(s.prayers, t), nextRead: refOf(nextUp(s.reads)) });
  return <View><T v="h2" style={{ marginTop: 28 }}>Guidelines</T><T dim style={{ marginBottom: 10 }}>{g.when}</T>
    {g.care ? <Note><T v="b" style={{ fontWeight: '600' }}>{g.care}</T></Note> : null}
    <View style={{ gap: 9 }}>{g.fast.map(x => <View key={x} style={{ flexDirection: 'row', gap: 10 }}><T dim>•</T><T style={{ flex: 1 }}>{x}</T></View>)}</View>
    {g.discipline ? <View style={{ marginTop: 16, borderTopWidth: 1, borderColor: c.line, paddingTop: 14, gap: 2 }}><T v="b">{g.discipline.title}</T><T>{g.discipline.text}</T></View> : null}</View>;
}
// The last 7 days of one habit, for Progress
export function Week({ s, now, k }: { s: State; now: Date; k: string }) {
  const c = useTheme(), t = iso(now), d = Array.from({ length: 7 }, (_, i) => { const x = add(t, i - 6); return { on: !!s.log[x]?.h?.[k], due: dueOn(s.plan!, k, x) }; });
  return <View accessible accessibilityLabel={`${d.filter(x => x.on && x.due).length} of ${d.filter(x => x.due).length} in the last 7 days`} style={[st.between, { gap: 4 }]}>{d.map(({ on, due }, i) => <View key={i} style={{ width: 10, height: 10, borderRadius: 5, borderWidth: due || on ? 1.5 : 0, transform: [{ scale: due || on ? 1 : 0.4 }], borderColor: on ? c.on : c.dim, backgroundColor: on ? c.on : due ? undefined : c.line }} />)}</View>;
}
