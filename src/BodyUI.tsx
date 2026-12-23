import { useState } from 'react';
import { Alert, Platform, Pressable, TextInput, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { ACT, canLose, chart, currentKg, isAsk, readDraft, SEX, showKg, targets, tooLight, toKg, weighIns, weightNote, type BodyDraft, type Health } from './body';
import { add, fmt, iso, type State } from './plan';
import { Btn, Chip, Note, Option, st, T, useTheme } from './ui';

const useField = () => { const c = useTheme(); return { backgroundColor: c.card, borderColor: c.line, borderWidth: 2, borderRadius: 12, paddingHorizontal: 12, minHeight: 48, fontSize: 17, color: c.ink, textAlign: 'center' as const, width: 84 }; };

export function BodyForm({ d, health, onChange, onSkip }: { d: BodyDraft; health: Health; onChange: (x: Partial<BodyDraft>) => void; onSkip: () => void }) {
  const f = useField(), r = readDraft(d), us = d.unit === 'us', ask = isAsk(health), lose = !ask && (!(r.kg > 0 && r.cm > 0) || canLose(r.cm, r.kg));
  const box = (k: keyof BodyDraft, label: string, unit: string, max = 5) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><TextInput accessibilityLabel={label} keyboardType="decimal-pad" maxLength={max} value={d[k]} onChangeText={v => onChange({ [k]: v })} style={f} /><T dim>{unit}</T></View>;
  const line = (label: string, right: React.ReactNode) => <View style={[st.between, { minHeight: 56, flexWrap: 'wrap' }]}><T v="b">{label}</T><View style={{ flexDirection: 'row', gap: 10 }}>{right}</View></View>;
  return (
    <View>
      <View style={[st.chips, { marginBottom: 10 }]}><Chip on={us} label="Feet and pounds" onPress={() => onChange({ unit: 'us' })} /><Chip on={!us} label="Metric" onPress={() => onChange({ unit: 'si' })} /></View>
      {line('Height', us ? <>{box('ft', 'Height, feet', 'ft', 1)}{box('inch', 'Height, inches', 'in', 4)}</> : box('cm', 'Height, centimeters', 'cm'))}
      {line('Weight', us ? box('lb', 'Weight, pounds', 'lb') : box('kg', 'Weight, kilograms', 'kg'))}
      {line('Age', box('age', 'Age', 'years', 3))}
      {r.say ? <Note>{r.say}</Note> : null}
      <T v="b" style={{ marginTop: 16 }}>Sex, for the energy estimate</T><View style={st.chips}>{SEX.map(([k, t]) => <Chip key={k} on={d.sex === k} label={t} onPress={() => onChange({ sex: k })} />)}</View>
      <T v="b" style={{ marginBottom: 10 }}>Most days you are</T><View style={{ gap: 10 }}>{ACT.map(([k, t, s]) => <Option key={k} on={d.act === k} title={t} sub={s} onPress={() => onChange({ act: k })} />)}</View>
      <T v="b" style={{ marginTop: 22, marginBottom: 10 }}>Your weight goal</T><View style={{ gap: 10 }}>
        <Option on={d.goal === 'hold' || (d.goal === 'lose' && !lose)} title="Hold steady" sub="Enough food to keep your weight" onPress={() => onChange({ goal: 'hold' })} />
        <Option on={d.goal === 'lose' && lose} disabled={!lose} title="Lose slowly" sub={ask ? 'Opens once your clinician clears it' : lose ? 'A modest cut, about 1 lb (0.5 kg) a week or less' : 'Not offered at your height and weight'} onPress={() => onChange({ goal: 'lose' })} /></View>
      {d.goal === 'lose' && lose ? line('Goal weight, optional', box('aim', 'Goal weight', us ? 'lb' : 'kg')) : null}
      <T v="s" dim style={{ marginTop: 16 }}>These are estimates. They set your protein, food and portion targets, and stay on this iPhone.</T>
      <Btn quiet label="Skip this" onPress={onSkip} style={{ marginTop: 16, alignSelf: 'flex-start' }} />
    </View>
  );
}

const health = (s: State): Health => ({ flags: s.plan!.flags, cleared: s.plan!.cleared });
export const targetsOf = (s: State) => s.plan?.body && !tooLight(s.plan.body, s.weights) ? targets(s.plan.body, currentKg(s.weights, s.plan.body.kg), health(s)) : null;

export function Targets({ s }: { s: State }) {
  const c = useTheme(), t = targetsOf(s); if (!t) return null;
  return (
    <View style={[st.card, { backgroundColor: c.card }]}>
      <View style={{ flexDirection: 'row' }}>{t.protein ? <View style={{ flex: 1 }}><T style={{ fontSize: 32, lineHeight: 38, fontWeight: '800' }}>{t.protein} g</T><T v="s" dim>protein</T></View> : null}
        <View style={{ flex: 1.2 }}><T style={{ fontSize: 32, lineHeight: 38, fontWeight: '800' }}>{t.kcal.toLocaleString()}</T><T v="s" dim>calories, about</T></View></View>
      <T v="s">{t.losing ? 'Enough to lose slowly while keeping muscle. Eating well below this works against you.' : 'Enough to hold your weight.'}{t.protein ? '' : ' Ask your clinician how much protein suits you.'}</T>
    </View>
  );
}

export function WeightCard({ s, set, now, onEdit }: { s: State; set: (f: (s: State) => State) => void; now: Date; onEdit: () => void }) {
  const c = useTheme(), f = useField(), b = s.plan!.body, [v, setV] = useState(''), [say, setSay] = useState(''), [w, setW] = useState(0), t = iso(now);
  if (!b) return <View><T v="h2" style={{ marginTop: 28, marginBottom: 8 }}>Weight</T><T dim>Add your height and weight to get targets made for you and to track your weight.</T><Btn quiet label="Add height and weight" onPress={onEdit} style={{ marginTop: 12, alignSelf: 'flex-start' }} /></View>;
  const l = weighIns(s.weights), kg = currentKg(s.weights, b.kg), note = weightNote(b, s.weights, add(s.plan!.start, 10)), g = chart(s.weights, b.goal === 'lose' ? b.aim : undefined), H = 170;
  const put = (d: string, k: number) => set(o => ({ ...o, weights: { ...o.weights, [d]: { k, t: Date.now() } } }));
  const save = () => {
    const k = toKg(v, b.unit); if (!k) return setSay('Check that number.');
    const go = () => { put(t, k); setV(''); setSay('Saved.'); };
    if (Math.abs(k - kg) > kg * 0.08 && Platform.OS !== 'web') return Alert.alert('Is that right?', `${showKg(k, b.unit)} is far from your recent ${showKg(kg, b.unit)}.`, [{ text: 'Fix it', style: 'cancel' }, { text: 'Save it', onPress: go }]);
    go();
  };
  const stat = (big: string, small: string) => <View key={small} style={{ flex: 1 }}><T style={{ fontSize: 24, lineHeight: 30, fontWeight: '800' }}>{big}</T><T v="s" dim>{small}</T></View>;
  const change = l.length ? kg - l[0][1] : 0;
  return (
    <View>
      <T v="h2" style={{ marginTop: 28, marginBottom: 10 }}>Weight</T>
      <View style={{ flexDirection: 'row', gap: 10 }}>{stat(showKg(kg, b.unit), 'recent average')}{stat((change > 0 ? '+' : '') + showKg(change, b.unit), 'since you started')}{b.goal === 'lose' && b.aim ? stat(showKg(Math.max(0, kg - b.aim), b.unit), 'to your goal') : null}</View>
      {note ? <Note>{note}</Note> : null}
      {g ? <View accessible accessibilityLabel={`Weight from ${showKg(g.first[1], b.unit)} to ${showKg(g.last[1], b.unit)}`} onLayout={e => setW(e.nativeEvent.layout.width)} style={{ marginTop: 14 }}>
        {w ? <Svg width={w} height={H}>{g.aim === null ? null : <Line x1={0} x2={w} y1={8 + g.aim * (H - 16)} y2={8 + g.aim * (H - 16)} stroke={c.dim} strokeWidth={2} strokeDasharray="6 6" />}
          <Path d={g.points.map((p, i) => `${i ? 'L' : 'M'}${6 + p.x * (w - 12)} ${8 + p.y * (H - 16)}`).join('')} stroke={c.on} strokeWidth={3} strokeLinejoin="round" fill="none" />
          {g.points.length < 32 || true ? g.points.filter((_, i) => g.points.length < 32 || i === g.points.length - 1).map(p => <Circle key={p.d} cx={6 + p.x * (w - 12)} cy={8 + p.y * (H - 16)} r={4.5} fill={c.on} />) : null}</Svg> : null}
        <View style={st.between}><T v="s" dim>{fmt(g.first[0], { month: 'short', day: 'numeric' })}</T>{g.aim === null ? null : <T v="s" dim>Dashed line: your goal</T>}<T v="s" dim>{fmt(g.last[0], { month: 'short', day: 'numeric' })}</T></View></View> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}><TextInput accessibilityLabel="Today's weight" keyboardType="decimal-pad" maxLength={5} value={v} onChangeText={x => { setV(x); setSay(''); }} style={[f, { width: 100 }]} /><T dim>{b.unit === 'us' ? 'lb' : 'kg'}</T><Btn label={s.weights[t]?.k ? "Replace today's" : 'Save today'} disabled={!v.trim()} onPress={save} style={{ minHeight: 48 }} /></View>
      <T v="s" dim style={{ marginTop: 8 }} accessibilityLiveRegion="polite">{say || 'Once a week, same time of day, is plenty. Early keto loss is mostly water.'}</T>
      {l.slice(-4).reverse().map(([d, k]) => <View key={d} style={[st.between, { minHeight: 46, borderBottomWidth: 1, borderColor: c.line }]}><T style={{ flex: 1 }}>{fmt(d, { weekday: 'short', month: 'short', day: 'numeric' })}</T><T style={{ fontWeight: '600' }}>{showKg(k, b.unit)}</T><Pressable accessibilityRole="button" accessibilityLabel={`Delete ${fmt(d, { month: 'short', day: 'numeric' })}`} hitSlop={10} onPress={() => put(d, 0)}><T color={c.on} style={{ fontWeight: '600' }}>Delete</T></Pressable></View>)}
    </View>
  );
}
