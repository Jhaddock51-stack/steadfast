// The prayer list and the reading log: two lines on Today, each opening its own sheet.
import { useState, type ReactNode } from 'react';
import { Linking, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { dayTitle } from './DayUI';
import { answered, book, BOOKS, change, chaptersRead, lastPrayed, linkOf, logRead, newPrayer, nextUp, often, passageCount, pickChapter, prayedOn, prayFor, praying, readCounts, readList, readOn, refOf, unread, VERSIONS, type Passage } from './faith';
import { tap } from './phone';
import { iso, type State } from './plan';
import { BLUE, Btn, Chip, Note, st, T, Tick, useTheme } from './ui';

type Set = (f: (s: State) => State) => void;
const tick = (s: State, d: string, k: string): State => s.plan?.habits.includes(k) ? { ...s, log: { ...s.log, [d]: { ...s.log[d], h: { ...s.log[d]?.h, [k]: true } } } } : s;
const H3 = ({ children }: { children: string }) => <T v="h2" style={{ fontSize: 18, marginTop: 28, marginBottom: 6 }}>{children}</T>;
const Quiet = ({ label, said, onPress }: { label: string; said?: string; onPress: () => void }) => { const c = useTheme(); return <Pressable accessibilityRole="button" accessibilityLabel={said || label} hitSlop={6} onPress={onPress} style={{ minHeight: 44, justifyContent: 'center' }}><T v="b" color={c.on}>{label}</T></Pressable>; };
function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const c = useTheme();
  return <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={close}><View style={{ flex: 1, backgroundColor: c.bg }}>
    <View style={[st.between, { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 10 }]}><T v="h1" style={{ flex: 1, fontSize: 26, lineHeight: 32 }}>{title}</T><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card }}><T v="b">✕</T></Pressable></View>
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 48 }}>{children}</ScrollView></View></Modal>;
}
function Entry({ label, hint, add, onAdd }: { label: string; hint: string; add: string; onAdd: (v: string) => void }) {
  const c = useTheme(), [v, say] = useState(''), go = () => { if (v.trim()) { tap(); onAdd(v); say(''); } };
  return <View style={{ flexDirection: 'row', gap: 10 }}><TextInput accessibilityLabel={label} placeholder={hint} placeholderTextColor={c.dim} maxLength={200} value={v} onChangeText={say} onSubmitEditing={go} submitBehavior="submit" returnKeyType="done" style={{ flex: 1, minWidth: 0, minHeight: 52, borderRadius: 14, paddingHorizontal: 14, fontSize: 16, backgroundColor: c.card, color: c.ink }} /><Btn label={add} disabled={!v.trim()} onPress={go} /></View>;
}

// Offered when praying or reading is not a daily goal yet
const Goal = ({ s, set, k, label }: { s: State; set: Set; k: string; label: string }) => s.plan!.habits.includes(k) ? null : <Btn quiet label={label} style={{ marginTop: 28, alignSelf: 'flex-start' }} onPress={() => set(o => ({ ...o, plan: { ...o.plan!, habits: [...o.plan!.habits, k] } }))} />;
function PrayerSheet({ s, set, t, close }: { s: State; set: Set; t: string; close: () => void }) {
  const c = useTheme(), [open, see] = useState(''), [sure, ask] = useState(''), now = praying(s.prayers, t), old = answered(s.prayers), up = (id: string, y: Parameters<typeof change>[2]) => set(o => ({ ...o, prayers: change(o.prayers, id, y) }));
  const box = { minHeight: 48, borderRadius: 14, padding: 12, fontSize: 16, backgroundColor: c.card, color: c.ink } as const;
  const drop = (id: string, n: string) => sure === id ? <Btn quiet label="Delete for good" onPress={() => { up(id, { off: true }); ask(''); }} /> : <Quiet label="Delete" said={'Delete ' + n} onPress={() => ask(id)} />;
  return <Sheet title="Prayer list" close={close}>
    <Entry label="Who or what to pray for" hint="A person or a need" add="Add" onAdd={v => set(o => ({ ...o, prayers: newPrayer(o.prayers, v, t) }))} />
    {now.length ? <T v="s" dim style={{ marginTop: 12 }}>Tap each one as you pray. Whoever has waited longest is first.</T> : <T dim style={{ marginTop: 16 }}>Add the people and needs you want to pray for.</T>}
    {now.map(p => { const on = p.on.includes(t); return <View key={p.id} style={{ borderBottomWidth: 1, borderColor: c.line, paddingVertical: 8 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Pressable accessibilityRole="checkbox" accessibilityLabel={`${p.n}. ${lastPrayed(p, t)}`} accessibilityState={{ checked: on }} onPress={() => { tap(); set(o => { const n = { ...o, prayers: prayFor(o.prayers, p.id, t) }; return on ? n : tick(n, t, 'pray'); }); }} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 50 }}><Tick on={on} /><View style={{ flex: 1 }}><T v="b">{p.n}</T><T v="s" dim>{lastPrayed(p, t)}</T></View></Pressable>
      <Quiet label={open === p.id ? 'Done' : 'Edit'} said={(open === p.id ? 'Done editing ' : 'Edit ') + p.n} onPress={() => { see(open === p.id ? '' : p.id); ask(''); }} /></View>
      {open === p.id ? <View style={{ gap: 8, paddingBottom: 8 }}><TextInput accessibilityLabel="Name" maxLength={200} defaultValue={p.n} onEndEditing={e => { const n = e.nativeEvent.text.trim(); if (n) up(p.id, { n }); }} style={box} /><TextInput accessibilityLabel={'Details for ' + p.n} placeholder="Details, if you want them" placeholderTextColor={c.dim} multiline maxLength={1000} value={p.note || ''} onChangeText={note => up(p.id, { note })} style={[box, { minHeight: 76, textAlignVertical: 'top' }]} /><View style={st.between}><Btn quiet label="Mark as answered" onPress={() => { see(''); up(p.id, { done: t }); }} />{drop(p.id, p.n)}</View></View> : p.note ? <T v="s" dim style={{ marginLeft: 42 }}>{p.note}</T> : null}</View>; })}
    {old.length ? <><H3>Answered</H3>{old.map(p => <View key={p.id} style={{ borderBottomWidth: 1, borderColor: c.line, paddingVertical: 10, gap: 6 }}><T v="b">{p.n}</T><T v="s" dim>{`${dayTitle(p.done!, t)}${p.on.length ? `. Prayed for on ${p.on.length} ${p.on.length === 1 ? 'day' : 'days'}` : ''}`}</T>{p.note ? <T v="s">{p.note}</T> : null}<TextInput accessibilityLabel={'How it was answered: ' + p.n} placeholder="How was it answered?" placeholderTextColor={c.dim} multiline maxLength={1000} value={p.how || ''} onChangeText={how => up(p.id, { how })} style={box} /><View style={st.between}><Quiet label="Pray for this again" said={'Pray again for ' + p.n} onPress={() => up(p.id, { done: '' })} />{drop(p.id, p.n)}</View></View>)}</> : null}
    <Goal s={s} set={set} k="pray" label="Make prayer a daily goal" />
  </Sheet>;
}
// After the Bible app was opened: was it read?
function Finished({ s, set, after }: { s: State; set: Set; after?: () => void }) {
  const r = s.reading; if (!r) return null;
  return <Note><T v="b">{`Finished ${refOf(r)}?`}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 }}><Btn label="Yes, log it" onPress={() => { after?.(); set(o => o.reading ? { ...tick(o, o.reading.d, 'read'), reads: logRead(o.reads, o.reading.d, o.reading), reading: null } : o); }} /><Btn quiet label="Clear" onPress={() => set(o => ({ ...o, reading: null }))} /></View></Note>;
}
function ReadSheet({ s, set, t, close }: { s: State; set: Set; t: string; close: () => void }) {
  const c = useTheme(), [chosen, pick] = useState<Passage | null>(null), [books, list] = useState(false), [tapped, touch] = useState(false), p = chosen || nextUp(s.reads), [, name, total] = book(p.b), log = readList(s.reads), count = readCounts(s.reads), read = chaptersRead(count, p.b), before = passageCount(count, p), done = (what: Passage | string) => { set(o => ({ ...tick(o, t, 'read'), reads: logRead(o.reads, t, what), reading: null })); pick(null); touch(false); };
  const go = () => { set(o => ({ ...o, reading: { b: p.b, c: p.c, to: p.to, d: t } })); Linking.openURL(linkOf(p, s.bible)).catch(() => {}); };
  if (books) return <Sheet title="Choose a book" close={() => list(false)}>{[['Old Testament', 0, 39], ['New Testament', 39, 66]].map(([h, a, b]) => <View key={h as string}><H3>{h as string}</H3><View style={st.chips}>{BOOKS.slice(a as number, b as number).map(x => { const k = chaptersRead(count, x[0]), all = k === x[2]; return <Pressable key={x[0]} accessibilityRole="button" accessibilityLabel={`${x[1]}, ${k} of ${x[2]} chapters read`} onPress={() => { tap(); pick({ b: x[0], c: 1, to: 1 }); touch(false); list(false); }} style={[st.chip, { flexDirection: 'row', gap: 6, backgroundColor: all ? c.done : c.card }]}><T style={{ fontWeight: '600' }} color={all ? c.doneInk : c.ink}>{x[1]}</T>{k && !all ? <T v="s" dim>{`${k}/${x[2]}`}</T> : null}</Pressable>; })}</View></View>)}</Sheet>;
  return <Sheet title="Bible reading" close={close}>
    <Finished s={s} set={set} after={() => { pick(null); touch(false); }} />
    <T v="h2" style={{ fontSize: 24, lineHeight: 30, marginTop: 6 }}>{refOf(p)}</T>{chosen ? null : <T dim>{log.some(x => x.p) ? 'Next, from where you left off' : 'A good place to start'}</T>}{before ? <T dim>{often(before)}</T> : null}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }}><Btn label="Open in the Bible app" onPress={go} /><Btn quiet label="I read this" onPress={() => done(p)} /></View>
    <View style={[st.between, { marginTop: 24 }]}><T v="b" style={{ flex: 1 }}>{name}<T dim>{`  ${read} of ${total} read`}</T></T><Quiet label="Change book" onPress={() => list(true)} /></View>
    {total > 1 ? <><T v="s" dim>Tap a chapter. Tap a later one to read through to it. Green ones you’ve read, with how many times.</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>{Array.from({ length: total }, (_, i) => i + 1).map(n => { const on = n >= p.c && n <= p.to, times = count[p.b + '.' + n] || 0; return <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${name} ${n}${times ? ', ' + often(times).toLowerCase() : ''}`} accessibilityState={{ selected: on }} onPress={() => { tap(); pick(tapped ? pickChapter(p, n) : { ...p, c: n, to: n }); touch(true); }} style={{ width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? BLUE : times ? c.done : c.card }}><T v="b" style={{ lineHeight: 19 }} color={on ? '#FFF' : times ? c.doneInk : c.ink}>{n}</T>{times ? <T v="s" style={{ fontSize: 12, lineHeight: 14, fontWeight: '700' }} color={on ? '#FFF' : c.doneInk}>{times + '×'}</T> : null}</Pressable>; })}</View></> : null}
    <H3>Read something else?</H3><Entry label="What you read" hint="A plan, a devotional, a book" add="Log" onAdd={done} />
    <H3>Open in</H3><View style={[st.chips, { marginBottom: 0 }]}>{VERSIONS.map(([v, n]) => <Chip key={v} on={s.bible === v} label={n} onPress={() => set(o => ({ ...o, bible: v }))} />)}</View>
    {log.length ? <><H3>What you've read</H3>{log.slice(0, 60).map(x => <View key={x.id} style={[st.between, { minHeight: 54, borderBottomWidth: 1, borderColor: c.line }]}><View style={{ flex: 1 }}><T v="b">{x.ref}</T><T v="s" dim>{dayTitle(x.d, t)}</T></View><Quiet label="Remove" said={'Remove ' + x.ref} onPress={() => set(o => ({ ...o, reads: unread(o.reads, x.id) }))} /></View>)}</> : null}
    <Goal s={s} set={set} k="read" label="Make reading a daily goal" />
  </Sheet>;
}

export function FaithRows({ s, set, now }: { s: State; set: Set; now: Date }) {
  const c = useTheme(), [open, see] = useState(''), p = s.plan!, t = iso(now), faith = p.why !== 'health', all = praying(s.prayers, t), n = all.filter(x => x.on.includes(t)).length, today = readOn(s.reads, t).map(x => x.ref).join(', ');
  const line = (k: string, title: string, sub: string) => <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${sub}`} onPress={() => { tap(); see(k); }} style={[st.between, { minHeight: 62, borderBottomWidth: 1, borderColor: c.line }]}><View style={{ flex: 1 }}><T v="b">{title}</T><T v="s" dim numberOfLines={1}>{sub}</T></View><T v="h2" color={c.on}>›</T></Pressable>;
  const pray = faith || p.habits.includes('pray'), read = faith || p.habits.includes('read'); if (!pray && !read) return null;
  return <View style={{ marginTop: 14 }}>{read ? <Finished s={s} set={set} /> : null}
    {pray ? line('pray', 'Prayer list', all.length ? `Prayed for ${n} of ${all.length} today` : 'Add the people and needs you want to pray for') : null}
    {read ? line('read', 'Bible reading', today ? 'Read today: ' + today : `Next: ${refOf(nextUp(s.reads))}`) : null}
    {open === 'pray' ? <PrayerSheet s={s} set={set} t={t} close={() => see('')} /> : open === 'read' ? <ReadSheet s={s} set={set} t={t} close={() => see('')} /> : null}</View>;
}
// What a past day held
export function FaithDay({ s, d }: { s: State; d: string }) {
  const r = readOn(s.reads, d), p = prayedOn(s.prayers, d);
  return <>{r.length ? <><H3>Read</H3><T>{r.map(x => x.ref).join(', ')}</T></> : null}{p.length ? <><H3>Prayed for</H3><T>{p.map(x => x.n).join(', ')}</T></> : null}</>;
}
