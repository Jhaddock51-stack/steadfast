import * as Clipboard from 'expo-clipboard';
import { useState, type ReactNode } from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { portion, showKg, tooLight } from './body';
import { Targets, targetsOf, WeightCard } from './BodyUI';
import { DaySheet } from './DayUI';
import { FaithLine, faithLines } from './FaithUI';
import { Guidelines, Week } from './GuideUI';
import { Favorites, FoodSheet, MadeLine, PlateLine, type Look } from './FoodUI';
import { Pick } from './Pick';
import { add, ALLERGY, clock, dayDate, diff, doneCount, eats, everyday, fmt, groceries, habitsOf, isFood, iso, level, mealsFor, mins, momentAt, progressDays, PROT, remKinds, rules, SCHED, span, stage, streak, STYLE, toEveryday, WHY, windowOf, type Meal, type Plan, type Reminders, type State } from './plan';
import { Journal, Reflection } from './ReflectUI';
import { BLUE, Btn, CORAL, Note, Ring, Row, st, T, useTheme } from './ui';

type Set = (f: (s: State) => State) => void;
const H2 = ({ children }: { children: string }) => <T v="h2" style={{ marginTop: 28, marginBottom: 8 }}>{children}</T>;
const Dots = ({ items }: { items: string[] }) => <View style={{ gap: 9 }}>{items.map(r => <View key={r} style={{ flexDirection: 'row', gap: 10 }}><T dim>•</T><T style={{ flex: 1 }}>{r}</T></View>)}</View>;
function Page({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) { const c = useTheme(), i = useSafeAreaInsets(); return <ScrollView style={{ backgroundColor: c.bg }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 20, paddingTop: i.top + 18, paddingBottom: 40 }}><T v="h1">{title}</T>{sub ? <T dim style={{ marginTop: 4 }}>{sub}</T> : null}{children}</ScrollView>; }
export const setTick = (set: Set, d: string, k: string) => set(s => ({ ...s, log: { ...s.log, [d]: { ...s.log[d], h: { ...s.log[d]?.h, [k]: !s.log[d]?.h?.[k] } } } }));

function MealCard({ m, head, set, s }: { m: Meal & { id: string }; head?: string; set: Set; s: State }) {
  const c = useTheme(), [look, open] = useState<Look | null>(null), b = s.plan!.body, size = b ? portion(m.p, targetsOf(s)?.protein || 0, windowOf(s.plan!).meals, b.unit) : '';
  return (
    <View style={[st.card, { backgroundColor: c.card }]}>
      <View style={st.between}><View style={{ flex: 1 }}>{head ? <T v="s" dim>{head}</T> : null}<T v="b">{m.n}</T></View>
        <Pressable accessibilityRole="button" accessibilityLabel={'Swap ' + m.n} hitSlop={12} onPress={() => set(s => ({ ...s, swap: { ...s.swap, [m.id]: (s.swap[m.id] || 0) + 1 } }))}><T v="b" color={c.on}>Swap</T></Pressable></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14 }}>{m.i.map(x => <Pressable key={x} accessibilityRole="button" accessibilityLabel={'Nutrition in ' + x} style={{ minHeight: 40, justifyContent: 'center' }} onPress={() => open({ meal: m, food: x })}><T style={{ fontSize: 15, textDecorationLine: 'underline' }} color={c.on}>{x}</T></Pressable>)}</View><T v="s">{m.h}</T>{size ? <T v="s" style={{ fontWeight: '700' }}>{`Your portion: about ${size} ${PROT[m.p].toLowerCase()}`.replace('eggs eggs', 'eggs').replace('chicken and turkey', m.i[0].includes('turkey') ? 'turkey' : 'chicken').replace('beans and lentils', m.i[0].toLowerCase()).replace(/ fish$/, ' ' + m.i[0].toLowerCase())}</T> : null}
      <PlateLine m={m} s={s} onPress={() => open({ meal: m })} /><MadeLine m={m} s={s} set={set} />{look ? <FoodSheet look={look} open={open} s={s} set={set} /> : null}
    </View>
  );
}

export function Today({ s, set, now, next, toRest, plan }: { s: State; set: Set; now: Date; next: () => void; toRest: () => void; plan: () => void }) {
  const [back, look] = useState<string | null>(null), c = useTheme(), inset = useSafeAreaInsets(), p = s.plan!, t = iso(now), sg = stage(p, t), i = diff(p.start, t), m = momentAt(s, now), daily = everyday(p), food = isFood(p), w = windowOf(p), log = s.log[t] || {}, more = faithLines(s).filter(k => !p.habits.includes(k));
  const big = m.end ? span(m.end - now.getTime()) : m.phase === 'prep' ? String(-i) : m.phase === 'done' ? 'Done' : daily ? m.big : m.phase === 'rest' ? String(i + 1) : m.big;
  const label = { none: '', prep: -i === 1 ? 'day until day 1' : 'days until day 1', fast: 'until you eat', eat: 'left to eat', paused: tooLight(p.body, s.weights) ? 'Eat regular meals' : 'Fasting resumes tomorrow', done: `${p.days} days complete`, rest: `of ${p.days} days` }[m.phase];
  const week = Array.from({ length: 7 }, (_, k) => add(t, k - dayDate(t).getDay())), run = daily ? streak(s, t) : 0, week7 = daily ? Array.from({ length: 7 }, (_, k) => doneCount(s, add(t, -k))).reduce((a, b) => a + b, 0) : 0;
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={{ backgroundColor: m.phase === 'eat' ? CORAL : BLUE, paddingTop: inset.top + 14, paddingBottom: 26, paddingHorizontal: 20 }}>
        {/* the same color above the page when it is pulled down */}
        <View style={{ position: 'absolute', left: 0, right: 0, top: -600, height: 600, backgroundColor: m.phase === 'eat' ? CORAL : BLUE }} />
        <View style={st.between}><T v="h2" color="#FFF">{daily ? 'Everyday' : sg === 'prep' ? 'Lead-in' : sg === 'on' ? `Day ${i + 1} of ${p.days}` : 'Plan finished'}</T><T color="#FFF">{fmt(t, { weekday: 'long', month: 'short', day: 'numeric' })}</T></View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, marginBottom: 12 }}>{week.map(d => { const lv = level(s, d), full = lv === 3, past = d < t; return (
          <Pressable key={d} disabled={!past} accessibilityRole={past ? 'button' : undefined} accessibilityLabel={past ? 'Look back at ' + fmt(d, { weekday: 'long', month: 'long', day: 'numeric' }) : undefined} hitSlop={6} onPress={() => look(d)} style={{ alignItems: 'center', gap: 4, opacity: d > t ? 0.55 : 1 }}><T v="s" color="#FFF">{fmt(d, { weekday: 'narrow' })}</T><View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: full ? '#FFF' : '#FFFFFF24', borderWidth: d === t || (lv > 0 && !full) ? 2 : 0, borderColor: d === t ? '#FFF' : '#FFFFFFB0' }}><T v="s" color={full ? '#11131A' : '#FFF'} style={{ fontWeight: '800' }}>{dayDate(d).getDate()}</T></View></Pressable>); })}</View>
        <Ring part={m.part} big={big} label={daily ? 'goals done today' : label} />
        {food || daily ? <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 40, marginTop: 14 }}>{(daily ? [['Streak', run === 1 ? '1 day' : run + ' days'], ['Last 7 days', `${Math.round((week7 / Math.max(1, 7 * habitsOf(p).length)) * 100)}%`]] : [['Eat from', clock(w.open)], ['Until', clock(w.close)]]).map(([a, b]) => <View key={a} style={{ alignItems: 'center' }}><T v="s" color="#FFF">{a}</T><T v="b" color="#FFF">{b}</T></View>)}</View> : null}
      </View>
      <View style={{ paddingHorizontal: 20 }}>
        {sg === 'done' ? <><H2>{`You finished ${p.days} days`}</H2>
          <T>{food && p.sched === 'omad' ? 'A good next step is two meals a day, which makes it easier to eat enough. If you plan to stay on this way of eating, ask your doctor about routine blood work, including cholesterol.' : 'Keep the habits that helped, or plan another fast.'}</T>
          {food ? <T style={{ marginTop: 10 }}>Bring back other foods gradually over a few days.</T> : null}<Btn label="Keep my habits going" onPress={() => set(o => ({ ...o, plan: toEveryday(o.plan!, t) }))} style={{ marginTop: 16 }} /><Btn quiet label="Plan another fast" onPress={next} style={{ marginTop: 10 }} /></>
        : <>{food && tooLight(p.body, s.weights) ? <Note><T v="b">Your fast is on hold.</T><T style={{ fontSize: 15 }}>Your weight is below the healthy range for your height. Eat regular meals and talk with a doctor. You can keep going with a fast that isn't about food.</T><Btn label="Switch to a non-food fast" onPress={toRest} style={{ marginTop: 8 }} /></Note> : null}<H2>Today</H2>
          {habitsOf(p).filter(h => sg === 'on' || h.k !== 'give').map(h => h.k === 'pray' || h.k === 'read' ? <FaithLine key={h.k} k={h.k} s={s} set={set} now={now} /> : <Row key={h.k} on={!!log.h?.[h.k]} label={h.n} onPress={() => setTick(set, t, h.k)} />)}{more.map(k => <FaithLine key={k} k={k} s={s} set={set} now={now} />)}
          {food && sg === 'on' && m.phase !== 'done' ? <Btn quiet label={log.stop ? "Resume today's fast" : 'I need to eat now'} style={{ marginTop: 16, alignSelf: 'flex-start' }} onPress={() => set(o => ({ ...o, log: { ...o.log, [t]: { ...o.log[t], stop: !o.log[t]?.stop } } }))} /> : null}
          {log.stop ? <Note><T v="b">Go ahead and eat.</T><T style={{ fontSize: 15 }}>Listening to your body is part of doing this well, and the plan carries on tomorrow. If you feel faint, sit down and don't drive. Get medical care if you fainted, feel confused, have chest pain or a racing heartbeat, or keep vomiting.</T></Note> : null}</>}
        {sg === 'done' ? <View style={{ marginTop: 14 }}>{faithLines(s).map(k => <FaithLine key={k} k={k} s={s} set={set} now={now} />)}</View> : null}{sg === 'done' ? null : <Guidelines s={s} now={now} />}{daily ? <Btn quiet label="Plan a fast" onPress={plan} style={{ marginTop: 20, alignSelf: 'flex-start' }} /> : null}
        {food && p.body && sg !== 'done' && !tooLight(p.body, s.weights) ? <><H2>{sg === 'prep' ? 'Your daily targets' : "Today's targets"}</H2><Targets s={s} /></> : null}
        {food && sg === 'on' ? <><H2>{w.meals > 1 ? "Today's meals" : "Today's meal"}</H2>{mealsFor(s, t).map(x => <MealCard key={x.id} m={x} set={set} s={s} />)}</> : null}
        <H2>Reflection</H2><Reflection key={t} s={s} set={set} d={t} />
        <Btn quiet label="Look back at past days" onPress={() => look(add(t, -1))} style={{ marginTop: 12, alignSelf: 'flex-start' }} />{back ? <DaySheet day={back} open={look} s={s} set={set} /> : null}
      </View>
    </ScrollView>
  );
}

export function Meals({ s, set, now }: { s: State; set: Set; now: Date }) {
  const c = useTheme(), p = s.plan!, t = iso(now), prep = stage(p, t) === 'prep', from = prep ? p.start : t, g = groceries(s, from), many = windowOf(p).meals > 1, [said, say] = useState(''), [look, open] = useState<Look | null>(null);
  return (
    <Page title="Meals" sub={`${prep ? 'Your first week' : 'The next seven days'}, ${STYLE[p.style || 'any'].n.toLowerCase()}`}>
      <View style={{ height: 18 }} />{Array.from({ length: 7 }, (_, k) => add(from, k)).flatMap(d => mealsFor(s, d).map((m, j) => <MealCard key={m.id} m={m} set={set} s={s} head={fmt(d, { weekday: 'long', month: 'short', day: 'numeric' }) + (many ? `, meal ${j + 1}` : '')} />))}
      <Favorites s={s} open={open} /><H2>Grocery list</H2>{g.map(([x, n]) => <View key={x} style={{ flexDirection: 'row', alignItems: 'center' }}><View style={{ flex: 1 }}><Row on={!!s.shop[x]} label={n > 1 ? `${x}, for ${n} meals` : x} onPress={() => set(o => ({ ...o, shop: { ...o.shop, [x]: !o.shop[x] } }))} /></View><Pressable accessibilityRole="button" accessibilityLabel={'Nutrition in ' + x} style={{ minHeight: 48, paddingLeft: 16, justifyContent: 'center' }} onPress={() => open({ food: x })}><T v="b" color={c.on}>Info</T></Pressable></View>)}{look ? <FoodSheet look={look} open={open} s={s} set={set} /> : null}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}><Btn quiet label="Copy list" onPress={() => { Clipboard.setStringAsync(g.filter(([x]) => !s.shop[x]).map(([x]) => x).join('\n')).then(() => say('Copied what is left to buy.')).catch(() => say('Could not copy the list.')); }} /><Btn quiet label="Clear ticks" onPress={() => set(o => ({ ...o, shop: {} }))} /></View>
      {said ? <T v="s" dim style={{ marginTop: 10, color: c.dim }} accessibilityLiveRegion="polite">{said}</T> : null}
    </Page>
  );
}

export function Progress({ s, set, now, onEdit }: { s: State; set: Set; now: Date; onEdit: () => void }) {
  const c = useTheme(), p = s.plan!, daily = everyday(p), t = iso(now), { all: ds, past } = progressDays(s, t), n = past.length, H = habitsOf(p), [chosen, choose] = useState(''), [back, look] = useState<string | null>(null);
  const pick = past.includes(chosen) ? chosen : past.at(-1), cells: (string | null)[] = [...Array(dayDate(ds[0]).getDay()).fill(null), ...ds];
  while (cells.length % 7) cells.push(null);
  const stats: [number, string][] = [daily ? [streak(s, t), 'day streak'] : [n, `of ${p.days} days`], [past.filter(d => level(s, d) === 3).length, 'full days'], [past.reduce((a, d) => a + doneCount(s, d), 0), 'habits ticked']];
  return (
    <Page title="Progress">
      <View style={{ flexDirection: 'row', marginTop: 18 }}>{stats.map(([a, b]) => <View key={b} style={{ flex: 1 }}><T style={{ fontSize: 40, lineHeight: 46, fontWeight: '800' }}>{a}</T><T v="s" dim>{b}</T></View>)}</View>
      {eats(p) ? <WeightCard s={s} set={set} now={now} onEdit={onEdit} /> : null}
      <H2>{daily ? 'Last five weeks' : 'Calendar'}</H2>{Array.from({ length: cells.length / 7 }, (_, r) => <View key={r} style={{ flexDirection: 'row', gap: 7, marginBottom: 7 }}>{cells.slice(r * 7, r * 7 + 7).map((d, k) => { if (!d) return <View key={k} style={{ flex: 1 }} />; const on = past.includes(d), l = on ? level(s, d) : 0; return (
        <Pressable key={k} disabled={!on} accessibilityRole="button" accessibilityLabel={`${fmt(d, { month: 'long', day: 'numeric' })}, ${doneCount(s, d)} of ${H.length} habits`} onPress={() => choose(d)} style={{ flex: 1, aspectRatio: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center', opacity: on ? 1 : 0.55, backgroundColor: [c.card, c.l1, c.l2, BLUE][l], borderWidth: d === pick ? 3 : 0, borderColor: c.ink }}><T v="b" color={l === 3 ? '#FFF' : l === 2 ? c.l2ink : c.ink}>{dayDate(d).getDate()}</T></Pressable>); })}</View>)}
      <T v="s" dim>Darker days have more habits ticked.</T>
      {pick ? <><H2>{fmt(pick, { weekday: 'long', month: 'long', day: 'numeric' })}</H2>{H.map(h => <Row key={h.k} on={!!s.log[pick]?.h?.[h.k]} label={h.n} onPress={() => setTick(set, pick, h.k)} />)}<Btn quiet label="Open this day" onPress={() => look(pick)} style={{ marginTop: 14, alignSelf: 'flex-start' }} />{back ? <DaySheet day={back} open={look} s={s} set={set} /> : null}<Journal s={s} now={now} set={set} />
        <H2>By habit</H2><T v="s" dim style={{ marginBottom: 12 }}>The dots are your last 7 days, ending today.</T>{H.map(h => { const k = past.filter(d => s.log[d]?.h?.[h.k]).length; return <View key={h.k} style={{ marginBottom: 14, gap: 5 }}><View style={st.between}><T v="b" style={{ flex: 1, fontWeight: '600' }}>{h.n}</T><Week s={s} now={now} k={h.k} /><T dim>{`${k}/${n}`}</T></View><View style={{ height: 12, borderRadius: 9, backgroundColor: c.card, overflow: 'hidden' }}><View style={{ height: 12, width: `${(k / n) * 100}%`, backgroundColor: c.on }} /></View></View>; })}</>
      : <><H2>Nothing to show yet</H2><T dim>Your calendar fills in from {fmt(p.start, { month: 'long', day: 'numeric' })}.</T><Journal s={s} now={now} set={set} /></>}
    </Page>
  );
}

export function Summary({ p }: { p: Plan }) {
  const c = useTheme(), short = { month: 'short', day: 'numeric' } as const, w = windowOf(p);
  const r: [string, string][] = [['For', WHY.find(x => x[0] === p.why)?.[1] || ''], everyday(p) ? ['Goals', habitsOf(p).map(h => h.short).join(', ')] : ['Dates', `${fmt(p.start, short)} to ${fmt(add(p.start, p.days - 1), short)}, ${p.days} days`]];
  if (eats(p) && p.body) r.push(['Weight goal', p.body.goal === 'lose' ? (p.body.aim ? `Down to ${showKg(p.body.aim, p.body.unit)}` : 'Lose slowly') : 'Hold steady']);
  if (isFood(p)) r.push(['Schedule', SCHED[p.sched || 'twelve'].n], ['Eating window', `${clock(w.open)} to ${clock(w.close)}`], ['Food', STYLE[p.style || 'any'].n], ['Leaving out', p.avoid.map(a => ALLERGY[a]).join(', ') || 'Nothing'], ['Caffeine', p.caf === 'keep' ? 'Done by ' + clock(mins(p.cut)) : p.caf === 'taper' ? 'Tapering off' : 'None']);
  else if (everyday(p)) { if (eats(p)) r.push(['Food', STYLE[p.style || 'any'].n]); }
  else r.push(['Setting aside', p.give.join(', ')]);
  return <View>{r.map(([a, b]) => <View key={a} style={[st.between, { paddingVertical: 12, borderBottomWidth: 1, borderColor: c.line }]}><T dim>{a}</T><T style={{ flex: 1, textAlign: 'right', fontWeight: '600' }}>{b}</T></View>)}</View>;
}

const SOURCES: [string, string][] = [['FDA: how much caffeine is too much', 'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much'], ['USDA: safe cooking temperatures', 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart'], ['Mifflin-St Jeor energy estimate (AJCN, 1990)', 'https://pubmed.ncbi.nlm.nih.gov/2305711/'], ['Protein and keeping muscle while losing weight', 'https://pubmed.ncbi.nlm.nih.gov/23446962/'], ['USDA food composition data', 'https://fdc.nal.usda.gov/'], ['NIH StatPearls: the ketogenic diet', 'https://www.ncbi.nlm.nih.gov/books/NBK499830/']];
export function PlanTab({ s, set, now, alerts, onAlerts, onEdit, onFast, onWipe }: { s: State; set: Set; now: Date; alerts: boolean; onAlerts: (on: boolean) => void; onEdit: () => void; onFast: () => void; onWipe: () => void }) {
  const c = useTheme(), p = s.plan!, on = s.rem.on && alerts, rem = (x: Partial<Reminders>) => set(o => ({ ...o, rem: { ...o.rem, ...x } }));
  const wipe = () => { if (Platform.OS === 'web') return onWipe(); Alert.alert('Erase everything?', "This deletes your plan, ticks, journal, weights, meal ratings, prayer list and reading from this iPhone. It can't be undone.", [{ text: 'Cancel', style: 'cancel' }, { text: 'Erase', style: 'destructive', onPress: onWipe }]); };
  const keep = () => set(o => ({ ...o, plan: toEveryday(o.plan!, iso(now)) }));
  const end = () => { if (Platform.OS === 'web') return keep(); Alert.alert('End this fast?', 'Your goals, prayer list, journal and history stay. You can plan another fast any time.', [{ text: 'Cancel', style: 'cancel' }, { text: 'End the fast', onPress: keep }]); };
  return (
    <Page title="Plan">
      <View style={{ height: 10 }} /><Summary p={p} />
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}><Btn label="Edit plan" onPress={onEdit} /><Btn quiet label="Start over" onPress={wipe} /></View>
      {everyday(p) ? <><H2>Ready to fast?</H2><T>Your habits carry over into the fast, and come back out of it.</T><Btn label="Plan a fast" onPress={onFast} style={{ marginTop: 12, alignSelf: 'flex-start' }} /></> : <><H2>Not fasting?</H2><T>Everyday mode keeps your goals, reading, prayer list and journal, without the fast.</T><Btn quiet label="Switch to everyday" onPress={end} style={{ marginTop: 12, alignSelf: 'flex-start' }} /></>}
      {stage(p, iso(now)) === 'done' ? null : <><H2>Reminders</H2>
        <View style={[st.between, { minHeight: 52 }]}><T v="b" style={{ flex: 1 }}>Send me reminders</T><Switch accessibilityLabel="Send me reminders" value={on} onValueChange={onAlerts} trackColor={{ true: BLUE }} /></View>
        {on ? remKinds(p).map(r => <View key={r.k} style={[st.between, { minHeight: 56, borderTopWidth: 1, borderColor: c.line }]}><View style={{ flex: 1 }}><T>{r.n}</T>{r.t ? null : <T v="s" dim>{clock(r.at!)}</T>}</View>{r.t && s.rem[r.k] ? <Pick mode="time" label={r.n + ' time'} value={s.rem[r.t]} onChange={v => rem({ [r.t!]: v })} /> : null}<Switch accessibilityLabel={r.n} value={s.rem[r.k]} onValueChange={v => rem({ [r.k]: v })} trackColor={{ true: BLUE }} /></View>) : null}</>}
      <H2>The basics</H2><Dots items={rules(p)} />
      {isFood(p) ? <><H2>When to stop</H2><Dots items={["Eat if you feel faint, shaky or unwell. Don't drive or run machinery until it passes.", 'Get medical care for fainting, confusion, chest pain, a racing heartbeat or repeated vomiting.', "Check with a clinician if you start a new medicine, become pregnant or lose weight you didn't mean to."]} /></> : null}
      <H2>Widgets</H2><T>Touch and hold your Home Screen, tap Edit, then Add Widget, and choose Steadfast. Countdown shows the time until you eat. Checklist lets you tick things off without opening the app.</T>
      <H2>Your data</H2><T>Everything stays on this iPhone and in your own iCloud backup, if you use one. There is no account, and Steadfast sends nothing anywhere. Opening a passage in the Bible app tells that app which passage to show.</T>
      {isFood(p) ? <><H2>Sources</H2>{SOURCES.map(([n, u]) => <Pressable key={u} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center' }} onPress={() => { Linking.openURL(u).catch(() => {}); }}><T color={c.on}>{n}</T></Pressable>)}</> : null}
      <T v="s" dim style={{ marginTop: 14 }}>General guidance, not medical advice.</T>
    </Page>
  );
}
