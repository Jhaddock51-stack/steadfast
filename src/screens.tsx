import { useState, type ReactNode } from 'react';
import { Alert, Platform, Pressable, ScrollView, Share, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showKg, tooLight } from './body';
import { Targets, WeightCard } from './BodyUI';
import { DaySheet } from './DayUI';
import { COLORS, MODES } from './colors';
import { pickFile, shareFile } from './files';
import { hasLive, tap } from './phone';
import { backupName, backupText, readBackup } from './journey';
import { Eating, Focus, Help, LookBack } from './JourneyUI';
import { FaithLine, faithLines, Urge } from './FaithUI';
import { VerseLine } from './VerseUI';
import { Guidelines, Week } from './GuideUI';
import { MealsProgress } from './FoodUI';
import { MealCard, MealSheet, type Look } from './MealsUI';
import { Pick } from './Pick';
import { add, ALLERGY, ateOn, clock, dayDate, diff, doneCount, dueOn, eats, everyday, fmt, habitsOf, inviteText, isFood, iso, level, mins, momentAt, presetName, progressDays, remKinds, SCHED, span, stage, streak, STYLE, toEveryday, urgeOn, weekOf, windowOf, type Plan, type Reminders, type State } from './plan';
import { Journal, Reflection } from './ReflectUI';
import { Btn, Note, Ring, Row, st, T, useTheme } from './ui';

type Set = (f: (s: State) => State) => void;
const H2 = ({ children }: { children: string }) => <T v="h2" style={{ marginTop: 28, marginBottom: 8 }}>{children}</T>;
function Page({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) { const c = useTheme(), i = useSafeAreaInsets(); return <ScrollView style={{ backgroundColor: c.bg }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 20, paddingTop: i.top + 18, paddingBottom: 40 }}><T v="h1">{title}</T>{sub ? <T dim style={{ marginTop: 4 }}>{sub}</T> : null}{children}</ScrollView>; }
export const setTick = (set: Set, d: string, k: string) => set(s => ({ ...s, log: { ...s.log, [d]: { ...s.log[d], h: { ...s.log[d]?.h, [k]: !s.log[d]?.h?.[k] } } } }));

export function Today({ s, set, now, next, toRest, plan, addMeals, ask }: { ask: number; s: State; set: Set; now: Date; next: () => void; toRest: () => void; plan: () => void; addMeals: () => void }) {
  const [meal, peek] = useState<Look | null>(null), [back, look] = useState<string | null>(null), c = useTheme(), inset = useSafeAreaInsets(), p = s.plan!, t = iso(now), sg = stage(p, t), i = diff(p.start, t), m = momentAt(s, now), daily = everyday(p), food = isFood(p), w = windowOf(p), ate = ateOn(s, t), log = s.log[t] || {}, light = food && tooLight(p.body, s.weights), fin = m.phase === 'done', more = faithLines(s).filter(k => !p.habits.includes(k));
  const big = m.end ? span(m.end - now.getTime()) : m.phase === 'prep' ? String(-i) : m.phase === 'done' ? 'Done' : daily ? m.big : m.phase === 'rest' ? String(i + 1) : m.big;
  const label = { none: '', prep: -i === 1 ? 'day until day 1' : 'days until day 1', fast: 'until you eat', eat: 'left to eat', paused: tooLight(p.body, s.weights) ? 'Eat regular meals' : 'Fasting resumes tomorrow', done: `${p.days} days complete`, rest: `of ${p.days} days` }[m.phase];
  const week = Array.from({ length: 7 }, (_, k) => add(t, k - dayDate(t).getDay())), run = daily ? streak(s, t) : 0, week7 = daily ? Array.from({ length: 7 }, (_, k) => doneCount(s, add(t, -k))).reduce((a, b) => a + b, 0) : 0, due7 = daily ? Array.from({ length: 7 }, (_, k) => habitsOf(p, add(t, -k)).length).reduce((a, b) => a + b, 0) : 0;
  // The sections follow the day: the focus first, dinner once the window is near, and the reflection in the evening.
  const hour = now.getHours() * 60 + now.getMinutes(), fed = ate.ended || !!log.h?.ate, night = food && sg === 'on' && w.meals === 1 ? fed || hour >= ate.to : hour >= 1140, soon = food && sg === 'on' && w.meals === 1 && !night && hour >= w.open - 180;
  const parts = {
    focus: sg === 'done' ? null : <Focus key={p.start} s={s} set={set} now={now} />,
    goals: sg === 'done' ? <View style={{ marginTop: 14 }}>{faithLines(s).map(k => <FaithLine key={k} k={k} s={s} set={set} now={now} />)}</View> : <><H2>Today</H2>{habitsOf(p, t).filter(h => sg === 'on' || h.k !== 'give').map(h => h.k === 'verse' ? <VerseLine key={h.k} s={s} set={set} now={now} /> : h.k === 'pray' || h.k === 'read' ? <FaithLine key={h.k} k={h.k} s={s} set={set} now={now} /> : <Row key={h.k} on={!!log.h?.[h.k]} label={h.n} onPress={() => setTick(set, t, h.k)} />)}{more.map(k => <FaithLine key={k} k={k} s={s} set={set} now={now} />)}</>,
    meal: food && !eats(p) && sg !== 'done' ? <View style={{ marginTop: 24 }}><Note><T v="b">Want your meals planned too?</T><T style={{ fontSize: 15, marginTop: 2 }}>Answer a few food questions and get what to cook, how much, and a grocery list.</T><Btn label="Plan my meals" onPress={addMeals} style={{ marginTop: 12, alignSelf: 'flex-start' }} /></Note></View> : food && sg !== 'done' ? <>{sg === 'on' ? <><H2>{w.meals > 1 ? "Today's meals" : night || fed ? "Today's meal" : "Tonight's meal"}</H2>{weekOf(s, t, 1).map(x => <MealCard key={x.id} m={x} set={set} s={s} open={peek} />)}</> : null}{p.body && !light ? <>{sg === 'prep' ? <H2>Your daily targets</H2> : null}<Targets s={s} /></> : null}</> : null,
    tips: sg === 'done' ? null : <><Guidelines s={s} now={now} />{daily ? <Btn quiet label="Plan a fast" onPress={plan} style={{ marginTop: 20, alignSelf: 'flex-start' }} /> : null}</>,
    words: <><H2>Reflection</H2><Reflection key={t} s={s} set={set} d={t} /></>,
  }, order: (keyof typeof parts)[] = night ? ['goals', 'words', 'focus', 'meal', 'tips'] : soon ? ['meal', 'goals', 'focus', 'tips', 'words'] : ['focus', 'goals', 'tips', 'meal', 'words'];
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={{ backgroundColor: m.phase === 'eat' ? c.eat : c.main, paddingTop: inset.top + 14, paddingBottom: 26, paddingHorizontal: 20 }}>
        {/* the same color above the page when it is pulled down */}
        <View style={{ position: 'absolute', left: 0, right: 0, top: -600, height: 600, backgroundColor: m.phase === 'eat' ? c.eat : c.main }} />
        <View style={st.between}><T v="h2" color="#FFF">{daily ? 'Everyday' : sg === 'prep' ? 'Lead-in' : sg === 'on' ? `Day ${i + 1} of ${p.days}` : 'Plan finished'}</T><T color="#FFF">{fmt(t, { weekday: 'long', month: 'short', day: 'numeric' })}</T></View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, marginBottom: 12 }}>{week.map(d => { const lv = level(s, d), full = lv === 3, past = d < t; return (
          <Pressable key={d} disabled={!past} accessibilityRole={past ? 'button' : undefined} accessibilityLabel={past ? 'Look back at ' + fmt(d, { weekday: 'long', month: 'long', day: 'numeric' }) : undefined} hitSlop={6} onPress={() => look(d)} style={{ alignItems: 'center', gap: 4, opacity: d > t ? 0.55 : 1 }}><T v="s" color="#FFF">{fmt(d, { weekday: 'narrow' })}</T><View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: full ? '#FFF' : '#FFFFFF24', borderWidth: d === t || (lv > 0 && !full) ? 2 : 0, borderColor: d === t ? '#FFF' : '#FFFFFFB0' }}><T v="s" color={full ? '#11131A' : '#FFF'} style={{ fontWeight: '800' }}>{dayDate(d).getDate()}</T></View></Pressable>); })}</View>
        <Ring part={m.part} big={big} label={daily ? m.big === 'Day off' ? 'nothing on the list' : 'done today' : label} />
        {(food && !fin) || daily ? <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 40, marginTop: 14 }}>{(daily ? [['Streak', run === 1 ? '1 day' : run + ' days'], ['Last 7 days', `${Math.round((week7 / Math.max(1, due7)) * 100)}%`]] : [[ate.began ? 'Started' : 'Eat from', clock(ate.from)], [ate.ended ? 'Finished' : 'Until', clock(ate.to)]]).map(([a, b]) => <View key={a} style={{ alignItems: 'center' }}><T v="s" color="#FFF">{a}</T><T v="b" color="#FFF">{b}</T></View>)}</View> : null}
      </View>
      <View style={{ paddingHorizontal: 20 }}>
        {fin ? <><H2>{`You finished ${p.days} days`}</H2>{p.aim ? <T style={{ fontSize: 19, lineHeight: 26, fontWeight: '600', marginBottom: 8 }}>{p.aim}</T> : null}<LookBack s={s} from={p.start} to={add(p.start, p.days - 1)} words />
          <H2>What’s next</H2><T>{food && p.sched === 'omad' ? 'A good next step is two meals a day, which makes it easier to eat enough. If you plan to stay on this way of eating, ask your doctor about routine blood work, including cholesterol.' : 'Keep the disciplines that helped, or plan another fast.'}</T>
          {food ? <T style={{ marginTop: 10 }}>Bring back other foods gradually over a few days.</T> : null}{sg === 'done' ? <><Btn label="Keep my disciplines going" onPress={() => set(o => ({ ...o, plan: toEveryday(o.plan!, t) }))} style={{ marginTop: 16 }} /><Btn quiet label="Plan another fast" onPress={next} style={{ marginTop: 10 }} /></> : null}</> : null}
        {light && sg !== 'done' ? <Note><T v="b">Your fast is on hold.</T><T style={{ fontSize: 15 }}>Your weight is below the healthy range for your height. Eat regular meals and talk with a doctor. You can keep going with a fast that isn't about food.</T><Btn label="Switch to a non-food fast" onPress={toRest} style={{ marginTop: 8 }} /></Note> : null}
        {sg === 'on' && !light && urgeOn(s, now) ? <Urge key={t} s={s} set={set} now={now} ask={ask} /> : null}
        {food && sg === 'on' && !light ? <Eating s={s} set={set} now={now} /> : null}
        {order.map(k => <View key={k}>{parts[k]}</View>)}
        <Btn quiet label="Look back at past days" onPress={() => look(add(t, -1))} style={{ marginTop: 12, alignSelf: 'flex-start' }} />{back ? <DaySheet day={back} open={look} s={s} set={set} /> : null}{meal ? <MealSheet look={meal} open={peek} s={s} set={set} now={now} /> : null}
      </View>
    </ScrollView>
  );
}

export function Progress({ s, set, now, onEdit }: { s: State; set: Set; now: Date; onEdit: () => void }) {
  const c = useTheme(), p = s.plan!, daily = everyday(p), t = iso(now), { all: ds, past } = progressDays(s, t), n = past.length, H = habitsOf(p), [meal, peek] = useState<Look | null>(null), [back, look] = useState<string | null>(null);
  const cells: (string | null)[] = [...Array(dayDate(ds[0]).getDay()).fill(null), ...ds];
  while (cells.length % 7) cells.push(null);
  const [span7, pick] = useState(true), first = past.find(d => doneCount(s, d) > 0) || past[0], weekFrom = first && first > add(t, -6) ? first : add(t, -6), end = past.at(-1) || t;
  return (
    <Page title="Progress">
{n ? <><View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 14, backgroundColor: c.card, marginTop: 16, marginBottom: 6 }}>{([['Last 7 days', true], [daily ? 'Last five weeks' : 'Whole fast', false]] as [string, boolean][]).map(([l, v]) => <Pressable key={l} accessibilityRole="tab" accessibilityState={{ selected: span7 === v }} onPress={() => pick(v)} style={{ flex: 1, minHeight: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: span7 === v ? c.main : undefined }}><T v="b" color={span7 === v ? '#FFF' : c.ink}>{l}</T></Pressable>)}</View><LookBack s={s} from={span7 ? (!daily && weekFrom < p.start ? p.start : weekFrom) : past[0]} to={span7 ? (t > end ? end : t) : end} /></> : null}
      {eats(p) ? <WeightCard s={s} set={set} now={now} onEdit={onEdit} /> : null}
      <H2>{daily ? 'Last five weeks' : 'Calendar'}</H2>{Array.from({ length: cells.length / 7 }, (_, r) => <View key={r} style={{ flexDirection: 'row', gap: 7, marginBottom: 7 }}>{cells.slice(r * 7, r * 7 + 7).map((d, k) => { if (!d) return <View key={k} style={{ flex: 1 }} />; const on = past.includes(d), l = on ? level(s, d) : 0; return (
        <Pressable key={k} disabled={!on} accessibilityRole="button" accessibilityLabel={`${fmt(d, { month: 'long', day: 'numeric' })}, ${doneCount(s, d)} of ${habitsOf(p, d).length} done`} onPress={() => look(d)} style={{ flex: 1, aspectRatio: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center', opacity: on ? 1 : 0.55, backgroundColor: [c.card, c.l1, c.l2, c.main][l], borderWidth: d === t ? 3 : 0, borderColor: c.ink }}><T v="b" color={l === 3 ? '#FFF' : l === 2 ? c.l2ink : c.ink}>{dayDate(d).getDate()}</T></Pressable>); })}</View>)}
      <T v="s" dim>The deeper the color, the more you ticked. Tap a day to open it.</T>
      {eats(p) ? <MealsProgress s={s} now={now} open={name => peek({ name })} /> : null}<Journal s={s} now={now} set={set} />{back ? <DaySheet day={back} open={look} s={s} set={set} /> : null}{meal ? <MealSheet look={meal} open={peek} s={s} set={set} now={now} /> : null}
      {n ? <><H2>By discipline</H2><T v="s" dim style={{ marginBottom: 12 }}>The dots are your last 7 days, ending today.</T>{H.map(h => { const of = past.filter(d => dueOn(p, h.k, d)), k = of.filter(d => s.log[d]?.h?.[h.k]).length; return <View key={h.k} style={{ marginBottom: 14, gap: 5 }}><View style={st.between}><T v="b" style={{ flex: 1, fontWeight: '600' }}>{h.n}</T><Week s={s} now={now} k={h.k} /><T dim>{`${k}/${of.length}`}</T></View><View style={{ height: 12, borderRadius: 9, backgroundColor: c.card, overflow: 'hidden' }}><View style={{ height: 12, width: `${(k / Math.max(1, of.length)) * 100}%`, backgroundColor: c.on }} /></View></View>; })}</>
      : <><H2>Nothing to show yet</H2><T dim>Your calendar fills in from {fmt(p.start, { month: 'long', day: 'numeric' })}.</T></>}
    </Page>
  );
}

export function Summary({ p }: { p: Plan }) {
  const c = useTheme(), short = { month: 'short', day: 'numeric' } as const, w = windowOf(p);
  const r: [string, string][] = [['Disciplines', habitsOf(p).filter(h => !['caf', 'ate', 'give'].includes(h.k)).map(h => h.short).join(', ')], ...(everyday(p) || !presetName(p) ? [] : [['Fast', presetName(p)] as [string, string]]), ...(everyday(p) ? [] : [['Dates', `${fmt(p.start, short)} to ${fmt(add(p.start, p.days - 1), short)}, ${p.days} days`] as [string, string]])];
  if (eats(p) && p.body) r.push(['Weight goal', p.body.goal === 'lose' ? (p.body.aim ? `Down to ${showKg(p.body.aim, p.body.unit)}` : 'Lose slowly') : 'Hold steady']);
  if (isFood(p)) r.push(['Schedule', SCHED[p.sched || 'twelve'].n], ['Eating window', `${clock(w.open)} to ${clock(w.close)}`], ...(!eats(p) ? [['Meals', 'Not planned']] : [['Food', STYLE[p.style || 'any'].n], ['Leaving out', p.avoid.map(a => ALLERGY[a]).join(', ') || 'Nothing'], ['Cooking', `For ${p.people || 1}, ${p.cook === 0 ? 'any time' : `up to ${p.cook ?? 30} min`}`], ['Caffeine', p.caf === 'keep' ? 'Done by ' + clock(mins(p.cut)) : p.caf === 'taper' ? 'Tapering off' : 'None']]) as [string, string][]);
  else if (everyday(p)) { if (eats(p)) r.push(['Food', STYLE[p.style || 'any'].n]); }
  else r.push(['Setting aside', p.give.join(', ')]);
  return <View>{r.map(([a, b]) => <View key={a} style={[st.between, { paddingVertical: 12, borderBottomWidth: 1, borderColor: c.line }]}><T dim>{a}</T><T style={{ flex: 1, textAlign: 'right', fontWeight: '600' }}>{b}</T></View>)}</View>;
}

export function PlanTab({ s, set, now, alerts, onAlerts, onEdit, onFast, onWipe, onRestore }: { s: State; set: Set; now: Date; alerts: boolean; onAlerts: (on: boolean) => void; onEdit: () => void; onFast: () => void; onWipe: () => void; onRestore: (d: NonNullable<ReturnType<typeof readBackup>>['data']) => void }) {
  const c = useTheme(), p = s.plan!, on = s.rem.on && alerts, rem = (x: Partial<Reminders>) => set(o => ({ ...o, rem: { ...o.rem, ...x } }));
  const [helping, help] = useState(false), [said, say] = useState(''), [found, have] = useState<ReturnType<typeof readBackup>>(null);
  const bring = async () => { say(''); have(null); try { const x = await pickFile(); if (x === null) return; const b = readBackup(x); if (b) have(b); else say('That file isn’t a Take Up Daily backup.'); } catch { say('That file could not be opened.'); } };
  const wipe = () => { if (Platform.OS === 'web') return onWipe(); Alert.alert('Erase everything?', "This deletes your plan, ticks, journal, weights, meal ratings, prayer list, reading and verses from this iPhone. It can't be undone.", [{ text: 'Cancel', style: 'cancel' }, { text: 'Erase', style: 'destructive', onPress: onWipe }]); };
  const keep = () => set(o => ({ ...o, plan: toEveryday(o.plan!, iso(now)) }));
  const end = () => { if (Platform.OS === 'web') return keep(); Alert.alert('End this fast?', 'Your disciplines, prayer list, journal and history stay. You can plan another fast any time.', [{ text: 'Cancel', style: 'cancel' }, { text: 'End the fast', onPress: keep }]); };
  return (
    <Page title="Plan">
      <View style={{ height: 10 }} /><Summary p={p} />
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}><Btn label="Edit plan" onPress={onEdit} /><Btn quiet label="Help" onPress={() => help(true)} /></View>
      {everyday(p) ? <><H2>Ready to fast?</H2><T>Your disciplines carry over into the fast, and come back out of it.</T><Btn label="Plan a fast" onPress={onFast} style={{ marginTop: 12, alignSelf: 'flex-start' }} /></> : <><H2>Not fasting?</H2><T>Everyday mode keeps your disciplines, reading, prayer list and journal, without the fast.</T><Btn quiet label="Switch to everyday" onPress={end} style={{ marginTop: 12, alignSelf: 'flex-start' }} /></>}
      <H2>Appearance</H2><View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>{COLORS.map(([k, n, main]) => { const on = s.look.color === k; return <Pressable key={k} accessibilityRole="radio" accessibilityLabel={n} accessibilityState={{ checked: on }} onPress={() => { tap(); set(o => ({ ...o, look: { ...o.look, color: k } })); }} style={{ width: '25%', alignItems: 'center', gap: 4 }}><View style={{ width: 56, height: 56, borderRadius: 28, borderWidth: 3, borderColor: on ? c.ink : 'transparent', alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: main, alignItems: 'center', justifyContent: 'center' }}>{on ? <T v="b" color="#FFF">✓</T> : null}</View></View><T v="s" style={{ fontWeight: on ? '700' : '400' }}>{n}</T></Pressable>; })}</View>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 14, backgroundColor: c.card, marginTop: 18 }}>{MODES.map(([k, n]) => { const on = s.look.mode === k; return <Pressable key={k} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => { tap(); set(o => ({ ...o, look: { ...o.look, mode: k } })); }} style={{ flex: 1, minHeight: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.main : undefined }}><T v="b" color={on ? '#FFF' : c.ink}>{n}</T></Pressable>; })}</View>
      {stage(p, iso(now)) === 'done' ? null : <><H2>Reminders</H2>
        <View style={[st.between, { minHeight: 52 }]}><T v="b" style={{ flex: 1 }}>Send me reminders</T><Switch accessibilityLabel="Send me reminders" value={on} onValueChange={onAlerts} trackColor={{ true: c.main }} /></View>
        {on ? remKinds(p).map(r => <View key={r.k} style={[st.between, { minHeight: 56, borderTopWidth: 1, borderColor: c.line }]}><View style={{ flex: 1 }}><T>{r.n}</T>{r.t ? null : <T v="s" dim>{clock(r.at!)}</T>}</View>{r.t && s.rem[r.k] ? <Pick mode="time" label={r.n + ' time'} value={s.rem[r.t]!} onChange={v => rem({ [r.t!]: v })} /> : null}<Switch accessibilityLabel={r.n} value={!!s.rem[r.k]} onValueChange={v => rem({ [r.k]: v })} trackColor={{ true: c.main }} /></View>) : null}</>}
      {hasLive && isFood(p) && stage(p, iso(now)) !== 'done' ? <><H2>Live countdown</H2><View style={[st.between, { minHeight: 52 }]}><T v="b" style={{ flex: 1 }}>Show it on my Lock Screen</T><Switch accessibilityLabel="Show the live countdown on my Lock Screen" value={s.rem.live !== false} onValueChange={v => rem({ live: v })} trackColor={{ true: c.main }} /></View><T v="s" dim>It also shows in the Dynamic Island. iPhone runs these for up to 8 hours, so open the app in the last 8 hours before you eat, and it starts by itself. The Countdown widget runs all day.</T></> : null}
      <H2>Don’t do it alone</H2><T>Ask someone to pray for you or to join you. The message holds your dates, never what you’re praying for.</T><Btn quiet label="Ask someone" onPress={() => { Share.share({ message: inviteText(p, iso(now)) }).catch(() => {}); }} style={{ marginTop: 12, alignSelf: 'flex-start' }} />
      <H2>Your data</H2><T>Everything is on this iPhone only. Save a copy now and then, and use it to get everything back on a new phone. The file holds your journal, prayers and weight, so keep it somewhere private.</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }}><Btn label="Save a backup" onPress={() => { shareFile(backupName(iso(now)), backupText(s, iso(now))).catch(() => say('The backup could not be saved. Try again.')); }} /><Btn quiet label="Restore a backup" onPress={() => { void bring(); }} /></View>
      {said ? <T v="s" dim style={{ marginTop: 10 }} accessibilityLiveRegion="polite">{said}</T> : null}{found ? <Note><T style={{ fontSize: 15 }}>{`This replaces everything in the app with your backup${found.saved ? ' from ' + fmt(found.saved, { month: 'long', day: 'numeric', year: 'numeric' }) : ''}.`}</T><View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}><Btn label="Replace" onPress={() => { onRestore(found.data); have(null); }} /><Btn quiet label="Cancel" onPress={() => have(null)} /></View></Note> : null}
      <H2>Start over</H2><T>Erases your plan, journal, prayers, reading, verses, weights and ratings.</T><Btn quiet label="Erase everything" onPress={wipe} style={{ marginTop: 12, alignSelf: 'flex-start' }} />
      {helping ? <Help s={s} close={() => help(false)} /> : null}
    </Page>
  );
}
