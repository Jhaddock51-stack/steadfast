// The guidelines on Today. guide.ts decides what they say, from the last 7 days of ticks.
import { View } from 'react-native';
import { tooLight } from './body';
import { guide } from './guide';
import { add, clock, diff, habitsOf, isFood, iso, mins, stage, windowOf, type State } from './plan';
import { st, T, useTheme } from './ui';

export function Guidelines({ s, now }: { s: State; now: Date }) {
  const c = useTheme(), p = s.plan!, t = iso(now), i = diff(p.start, t), food = isFood(p);
  const g = guide({ today: t, last7: Array.from({ length: 7 }, (_, k) => add(t, k - 7)), day: i + 1, left: p.days - 1 - i, stage: stage(p, t), start: p.start, food, hold: food && tooLight(p.body, s.weights), keto: p.style === 'keto', meals: windowOf(p).meals, widest: p.sched === 'twelve', healthy: p.flags.includes('none'), caf: food ? p.caf : '', cutText: clock(mins(p.cut)), habits: habitsOf(p).filter(h => stage(p, t) === 'on' || h.k !== 'give'), log: s.log });
  return <View><T v="h2" style={{ marginTop: 28, marginBottom: 2 }}>Guidelines</T><T v="s" dim style={{ marginBottom: 6 }}>{g.sub}</T>
    {g.tips.map(x => <View key={x.tone + x.title} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: c.line, gap: 3 }}>
      <View style={st.between}><T v="b" style={{ flex: 1 }}>{x.title}</T>{x.dots ? <View accessible accessibilityLabel={`${x.dots.filter(Boolean).length} of ${x.dots.length} days`} style={{ flexDirection: 'row', gap: 4 }}>{x.dots.map((d, k) => <View key={k} style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: d ? c.on : c.dim, backgroundColor: d ? c.on : undefined }} />)}</View> : null}</View>
      <T>{x.text}</T></View>)}</View>;
}
