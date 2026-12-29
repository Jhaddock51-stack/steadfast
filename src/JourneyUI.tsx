// Today's focus, the buttons for eating, the look back and the Help page. journey.ts holds the rules.
import { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hasBible } from './scripture';
import { showKg } from './body';
import { timesText } from './faith';
import { clearAte, lookBack, lookRows, passageFor, passageLink, setAte } from './journey';
import { tap } from './phone';
import { Pick } from './Pick';
import { clock, diff, eats, everyday, habitsOf, hm, isFood, iso, mins, rules, stage, whenText, windowOf, type DayLog, type State } from './plan';
import { dayTitle } from './DayUI';
import { Btn, Note, st, T, useTheme } from './ui';

type Set = (f: (s: State) => State) => void;
export const putLog = (set: Set, d: string, f: (l: DayLog) => DayLog) => set(o => ({ ...o, log: { ...o.log, [d]: f(o.log[d] || {}) } }));
const Text = ({ label, onPress, said }: { label: string; onPress: () => void; said?: string }) => { const c = useTheme(); return <Pressable accessibilityRole="button" accessibilityLabel={said || label} hitSlop={8} onPress={onPress} style={{ minHeight: 44, justifyContent: 'center' }}><T v="b" color={c.on}>{label}</T></Pressable>; };

// What this fast is for, and the day's passage
export function Focus({ s, set, now }: { s: State; set: Set; now: Date }) {
  const c = useTheme(), p = s.plan!, t = iso(now), faith = p.why !== 'health', on = stage(p, t) === 'on', [edit, go] = useState(false), [v, say] = useState(p.aim || ''), day = diff(p.start, t) + 1, x = passageFor(day, p.days), read = !!s.log[t]?.f;
  const save = () => { set(o => ({ ...o, plan: { ...o.plan!, aim: v.trim() } })); go(false); };
  const done = () => { tap(); putLog(set, t, l => ({ ...l, f: !l.f, h: !l.f && p.habits.includes('read') ? { ...l.h, read: true } : l.h })); };
  if (everyday(p)) return null;
  return <View><T v="h2" style={{ marginTop: 28, marginBottom: 8 }}>{faith ? 'Your focus' : 'Your why'}</T>
    {edit || !p.aim ? <><T style={{ marginBottom: 10 }}>{faith ? 'What are you praying for in this fast?' : 'What do you hope to get out of this?'}</T><View style={{ flexDirection: 'row', gap: 10 }}><TextInput accessibilityLabel={faith ? 'What are you praying for in this fast?' : 'What do you hope to get out of this?'} placeholder="A few words is enough" placeholderTextColor={c.dim} maxLength={160} value={v} onChangeText={say} onSubmitEditing={save} returnKeyType="done" style={{ flex: 1, minWidth: 0, minHeight: 52, borderRadius: 14, paddingHorizontal: 14, fontSize: 16, backgroundColor: c.card, color: c.ink }} /><Btn label="Save" disabled={!v.trim() && !p.aim} onPress={save} /></View></>
      : <View style={[st.between, { gap: 14 }]}><T style={{ flex: 1, fontSize: 19, lineHeight: 26, fontWeight: '600' }}>{p.aim!}</T><Text label="Edit" said="Edit what this fast is for" onPress={() => { say(p.aim || ''); go(true); }} /></View>}
    {faith && on ? <View style={[st.card, { backgroundColor: c.card, marginTop: 14, marginBottom: 0 }]}><T v="s" dim>{`Day ${day} passage`}</T><T v="h2" style={{ fontSize: 19 }}>{x.ref}</T><T style={{ marginTop: 4 }}>{x.say}</T><T style={{ marginTop: 8 }}><T v="b">Pray: </T>{x.pray}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>{read ? null : <Btn label="Open in the Bible app" onPress={() => { Linking.openURL(passageLink(x, s.bible)).catch(() => {}); }} />}<Btn quiet label={read ? '✓ Read' : 'I read it'} onPress={done} style={{ backgroundColor: read ? c.done : c.bg }} /></View></View> : null}</View>;
}

// One button for what comes next: eating, done eating, or eating early. Below it, the times, which can be changed.
export function Eating({ s, set, now }: { s: State; set: Set; now: Date }) {
  const p = s.plan!, t = iso(now), l = s.log[t] || {}, w = windowOf(p), m = now.getHours() * 60 + now.getMinutes(), at = hm(m), [edit, go] = useState(false), begun = !!l.e, over = !!l.x;
  return <View style={{ marginTop: 20 }}>
    {!begun && !l.stop ? m < w.open ? <Btn quiet label="I need to eat now" onPress={() => putLog(set, t, x => ({ ...x, stop: true, e: at }))} style={{ alignSelf: 'flex-start' }} /> : m >= w.close ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}><Btn quiet label="Add when I ate" onPress={() => { putLog(set, t, x => ({ ...x, e: hm(w.open), x: hm(w.close) })); go(true); }} /><Btn quiet label="I’m eating now" onPress={() => putLog(set, t, x => ({ ...x, e: at }))} /></View> : <Btn label="I’m eating" onPress={() => putLog(set, t, x => ({ ...x, e: at }))} /> : null}
    {begun && !over ? <Btn label={w.meals > 1 ? 'I’m done eating for today' : 'I’m done eating'} onPress={() => putLog(set, t, x => setAte(x, 'x', at < x.e! ? x.e! : at))} /> : null}
    {begun ? <View style={[st.between, { marginTop: over ? 0 : 6 }]}><T style={{ flex: 1 }}>{over ? `You ate from ${clock(mins(l.e!))} to ${clock(mins(l.x!))}.` : `You started at ${clock(mins(l.e!))}.`}</T><Text label={edit ? 'Close' : 'Change'} said="Change your eating times" onPress={() => go(!edit)} /></View> : null}
    {begun && edit ? <Times l={l} put={f => putLog(set, t, f)} early={w.open} /> : null}
    {l.stop ? <><Note><T v="b">Go ahead and eat.</T><T style={{ fontSize: 15 }}>Listening to your body is part of doing this well, and the plan carries on tomorrow. If you feel faint, sit down and don't drive. Get medical care if you fainted, feel confused, have chest pain or a racing heartbeat, or keep vomiting.</T></Note><Btn quiet label="Resume today's fast" onPress={() => putLog(set, t, x => ({ ...clearAte(x), stop: false }))} style={{ alignSelf: 'flex-start' }} /></> : null}</View>;
}
// Both times by hand, for today and for past days
export function Times({ l, put, early }: { l: DayLog; put: (f: (l: DayLog) => DayLog) => void; early: number }) {
  const row = (k: 'e' | 'x', name: string, from: string) => <View style={[st.between, { minHeight: 54 }]}><T style={{ flex: 1 }}>{name}</T>{l[k] ? <Pick mode="time" label={name} value={l[k]!} onChange={v => put(x => setAte(x, k, v))} /> : <Text label="Add" said={`Add ${name.toLowerCase()}`} onPress={() => put(x => setAte(x, k, from))} />}</View>;
  return <View>{row('e', 'First bite', hm(early))}{l.e ? row('x', 'Last bite', l.e) : null}{l.e ? <Text label="Clear these times" onPress={() => put(clearAte)} /> : null}</View>;
}

// Numbers and words from a stretch of days. The week on Progress and the end of a fast both use it.
export function LookBack({ s, from, to, words }: { s: State; from: string; to: string; words?: boolean }) {
  const c = useTheme(), p = s.plan!, x = lookBack({ log: s.log, habits: habitsOf(p), made: eats(p) ? s.made : {}, prayers: s.prayers, reads: s.reads, verses: s.verses, weights: eats(p) && p.body ? s.weights : {}, from, to }), kg = x.kg !== null && Math.abs(x.kg) >= 0.05 ? `${showKg(Math.abs(x.kg), p.body!.unit)} ${x.kg < 0 ? 'down' : 'up'}` : '';
  return <View>{words && x.urges ? <T v="h2" style={{ fontSize: 24, lineHeight: 31, marginBottom: 10 }}>{`You prayed ${timesText(x.urges)} ${isFood(p) ? 'when you were hungry' : 'when you were tempted'}.`}</T> : null}{lookRows(words ? { ...x, urges: 0, people: 0, answered: [] } : x, kg, whenText(p)).map(([a, b]) => <View key={a} accessible style={[st.between, { paddingVertical: 11, borderBottomWidth: 1, borderColor: c.line, gap: 14 }]}><T dim>{a}</T><T style={{ flex: 1, textAlign: 'right', fontWeight: '700' }}>{b}</T></View>)}
    {words && x.names.length ? <><T v="h2" style={{ fontSize: 18, marginTop: 24, marginBottom: 6 }}>Who you prayed for</T>{x.names.map((a, i) => <View key={i} style={[st.between, { paddingVertical: 6, gap: 14 }]}><T v="b" style={{ flex: 1 }}>{a.n}</T><T dim>{a.c === 1 ? '1 day' : a.c + ' days'}</T></View>)}</> : null}
    {words && x.answered.length ? <><T v="h2" style={{ fontSize: 18, marginTop: 24, marginBottom: 6 }}>Answered prayers</T>{x.answered.map((a, i) => <View key={i} style={{ paddingVertical: 6 }}><T v="b">{a.n}</T>{a.how ? <T>{a.how}</T> : null}</View>)}</> : null}
    {words && x.words.length ? <><T v="h2" style={{ fontSize: 18, marginTop: 24, marginBottom: 6 }}>In your own words</T>{x.words.map(e => <View key={e.d + e.k} style={{ paddingVertical: 8, gap: 2 }}><T v="s" dim>{`${dayTitle(e.d, iso(new Date()))}, ${e.name.toLowerCase()}`}</T><T numberOfLines={5}>{e.text}</T></View>)}</> : null}</View>;
}

const SOURCES: [string, string][] = [['FDA: how much caffeine is too much', 'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much'], ['USDA: safe cooking temperatures', 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart'], ['Mifflin-St Jeor energy estimate (AJCN, 1990)', 'https://pubmed.ncbi.nlm.nih.gov/2305711/'], ['Protein and keeping muscle while losing weight', 'https://pubmed.ncbi.nlm.nih.gov/23446962/'], ['USDA food composition data', 'https://fdc.nal.usda.gov/'], ['NIH StatPearls: the ketogenic diet', 'https://www.ncbi.nlm.nih.gov/books/NBK499830/']];
const H2 = ({ children }: { children: string }) => <T v="h2" style={{ marginTop: 28, marginBottom: 8 }}>{children}</T>;
// The public pages for the App Store. They live on the gh-pages branch of the repository.
const SITE = 'https://jhaddock51-stack.github.io/steadfast/';
const WebLink = ({ name, to }: { name: string; to: string }) => { const c = useTheme(); return <Pressable accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center' }} onPress={() => { Linking.openURL(to).catch(() => {}); }}><T color={c.on}>{name}</T></Pressable>; };
const Dots = ({ items }: { items: string[] }) => <View style={{ gap: 9 }}>{items.map(r => <View key={r} style={{ flexDirection: 'row', gap: 10 }}><T dim>•</T><T style={{ flex: 1 }}>{r}</T></View>)}</View>;
export function Help({ s, close }: { s: State; close: () => void }) {
  const c = useTheme(), i = useSafeAreaInsets(), p = s.plan!;
  return <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={close}><View style={{ flex: 1, backgroundColor: c.bg }}><View style={[st.between, { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 6 }]}><T v="h1" style={{ fontSize: 26, lineHeight: 32 }}>Help</T><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card }}><T v="b">✕</T></Pressable></View>
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 + i.bottom }}>
      {isFood(p) ? <><H2>When to stop</H2><Dots items={["Eat if you feel faint, shaky or unwell. Don't drive or run machinery until it passes.", 'Get medical care for fainting, confusion, chest pain, a racing heartbeat or repeated vomiting.', "Check with a clinician if you start a new medicine, become pregnant or lose weight you didn't mean to."]} /></> : null}
      <H2>The basics</H2><Dots items={rules(p)} />
      <H2>Widgets</H2><T>Touch and hold your Home Screen, tap Edit, then Add Widget, and choose Take Up Daily. For the Lock Screen, touch and hold it, tap Customize, and tap the space under the clock. Countdown shows the time until you eat. Checklist shows your disciplines for the day, and on the Home Screen you can tick them off. Passage shows what to read and pray for today. I’m hungry opens the app on one person to pray for. Add as many as you like.</T>
      <H2>Your privacy</H2><T>Your plan, prayers, journal and weight stay on this iPhone. There is no account, and none of it is ever sent to us. It is also kept out of iCloud backups, so before you change phones, save a backup under Plan and restore it on the new one. {hasBible ? 'The words of a verse come from YouVersion, so the app tells YouVersion which verse and version to send. ' : ''}Opening a passage in the Bible app tells that app which passage to show. A backup file goes only where you send it.</T>
      <WebLink name="Read the privacy policy" to={SITE + 'privacy.html'} />
      <H2>Contact</H2><T>Something not working, or an idea for the app?</T><WebLink name="Get support" to={SITE} />
      {isFood(p) ? <><H2>Sources</H2>{SOURCES.map(([n, u]) => <WebLink key={u} name={n} to={u} />)}</> : null}
      <T v="s" dim style={{ marginTop: 14 }}>General guidance, not medical advice.</T></ScrollView></View></Modal>;
}
