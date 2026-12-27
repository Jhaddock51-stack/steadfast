// The prayer list and the reading log. They live in the "Pray" and "Read" lines of the checklist, with a full sheet behind each.
import { useEffect, useState, type ReactNode } from 'react';
import { Linking, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { dayTitle } from './DayUI';
import { answered, book, BOOKS, change, chaptersRead, lastPrayed, linkOf, logRead, newPrayer, nextUp, often, passageCount, pickChapter, prayedOn, prayFor, praying, timesText, whoNext, readCounts, readList, readOn, refOf, unread, VERSIONS, type Passage } from './faith';
import { tap } from './phone';
import { HABITS, hm, isFood, iso, urgeName, whenText, type State } from './plan';
import { Btn, Chip, Note, st, T, Tick, useTheme } from './ui';

type Set = (f: (s: State) => State) => void;
const tick = (s: State, d: string, k: string): State => s.plan?.habits.includes(k) ? { ...s, log: { ...s.log, [d]: { ...s.log[d], h: { ...s.log[d]?.h, [k]: true } } } } : s;
export const H3 = ({ children }: { children: string }) => <T v="h2" style={{ fontSize: 18, marginTop: 28, marginBottom: 6 }}>{children}</T>;
export const Quiet = ({ label, said, onPress }: { label: string; said?: string; onPress: () => void }) => { const c = useTheme(); return <Pressable accessibilityRole="button" accessibilityLabel={said || label} hitSlop={6} onPress={onPress} style={{ minHeight: 44, justifyContent: 'center' }}><T v="b" color={c.on}>{label}</T></Pressable>; };
export function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const c = useTheme();
  return <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={close}><View style={{ flex: 1, backgroundColor: c.bg }}>
    <View style={[st.between, { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 10 }]}><T v="h1" style={{ flex: 1, fontSize: 26, lineHeight: 32 }}>{title}</T><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card }}><T v="b">✕</T></Pressable></View>
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 48 }}>{children}</ScrollView></View></Modal>;
}
export function Entry({ label, hint, add, onAdd, card }: { card?: boolean; label: string; hint: string; add: string; onAdd: (v: string) => void }) {
  const c = useTheme(), [v, say] = useState(''), go = () => { if (v.trim()) { tap(); onAdd(v); say(''); } };
  return <View style={{ flexDirection: 'row', gap: 10 }}><TextInput accessibilityLabel={label} placeholder={hint} placeholderTextColor={c.dim} maxLength={200} value={v} onChangeText={say} onSubmitEditing={go} submitBehavior="submit" returnKeyType="done" style={{ flex: 1, minWidth: 0, minHeight: 52, borderRadius: 14, paddingHorizontal: 14, fontSize: 16, backgroundColor: card ? c.bg : c.card, color: c.ink }} /><Btn label={add} disabled={!v.trim()} onPress={go} /></View>;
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
    <Goal s={s} set={set} k="pray" label="Add prayer to my disciplines" />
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
    {total > 1 ? <><T v="s" dim>Tap a chapter. Tap a later one to read through to it. Green ones you’ve read, with how many times.</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>{Array.from({ length: total }, (_, i) => i + 1).map(n => { const on = n >= p.c && n <= p.to, times = count[p.b + '.' + n] || 0; return <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${name} ${n}${times ? ', ' + often(times).toLowerCase() : ''}`} accessibilityState={{ selected: on }} onPress={() => { tap(); pick(tapped ? pickChapter(p, n) : { ...p, c: n, to: n }); touch(true); }} style={{ width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.main : times ? c.done : c.card }}><T v="b" style={{ lineHeight: 19 }} color={on ? '#FFF' : times ? c.doneInk : c.ink}>{n}</T>{times ? <T v="s" style={{ fontSize: 12, lineHeight: 14, fontWeight: '700' }} color={on ? '#FFF' : c.doneInk}>{times + '×'}</T> : null}</Pressable>; })}</View></> : null}
    <H3>Read something else?</H3><Entry label="What you read" hint="A plan, a devotional, a book" add="Log" onAdd={done} />
    <H3>Open in</H3><View style={[st.chips, { marginBottom: 0 }]}>{VERSIONS.map(([v, n]) => <Chip key={v} on={s.bible === v} label={n} onPress={() => set(o => ({ ...o, bible: v }))} />)}</View>
    {log.length ? <><H3>What you've read</H3>{log.slice(0, 60).map(x => <View key={x.id} style={[st.between, { minHeight: 54, borderBottomWidth: 1, borderColor: c.line }]}><View style={{ flex: 1 }}><T v="b">{x.ref}</T><T v="s" dim>{dayTitle(x.d, t)}</T></View><Quiet label="Remove" said={'Remove ' + x.ref} onPress={() => set(o => ({ ...o, reads: unread(o.reads, x.id) }))} /></View>)}</> : null}
    <Goal s={s} set={set} k="read" label="Add reading to my disciplines" />
  </Sheet>;
}

// Which of the two lines this person gets: their goals, and both for anyone here for prayer and faith
export const faithLines = (s: State): ('pray' | 'read')[] => (['pray', 'read'] as const).filter(k => s.plan!.why !== 'health' || s.plan!.habits.includes(k));
// "Pray" and "Read" in the checklist. The circle ticks the goal, the line opens its tools in place. With no such goal yet, the circle adds it.
export function FaithLine({ k, s, set, now }: { k: 'pray' | 'read'; s: State; set: Set; now: Date }) {
  const c = useTheme(), t = iso(now), [wide, widen] = useState(false), [sheet, see] = useState(false), pray = k === 'pray', goal = s.plan!.habits.includes(k), on = !!s.log[t]?.h?.[k], r = s.reading, p = nextUp(s.reads);
  const all = praying(s.prayers, t), n = all.filter(x => x.on.includes(t)).length, today = readOn(s.reads, t).map(x => x.ref).join(', '), name = pray ? 'Pray' : goal ? HABITS.read : 'Bible reading';
  const sub = pray ? all.length ? n === all.length ? `Prayed for all ${n}` : `Prayed for ${n} of ${all.length}` : 'Start your prayer list' : r ? `Finished ${refOf(r)}?` : today ? 'Read ' + today : 'Next: ' + refOf(p), open = wide || (!pray && !!r);
  const circle = () => { tap(); set(o => goal ? { ...o, log: { ...o.log, [t]: { ...o.log[t], h: { ...o.log[t]?.h, [k]: !on } } } } : { ...o, plan: { ...o.plan!, habits: [...o.plan!.habits, k] } }); };
  const log = () => set(o => ({ ...tick(o, t, 'read'), reads: logRead(o.reads, t, nextUp(o.reads)), reading: null }));
  return <View style={{ borderBottomWidth: 1, borderColor: c.line }}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Pressable accessibilityRole={goal ? 'checkbox' : 'button'} accessibilityLabel={goal ? name : `Add ${pray ? 'prayer' : 'reading'} to my disciplines`} accessibilityState={goal ? { checked: on } : undefined} onPress={circle} style={{ minHeight: 60, paddingRight: 14, justifyContent: 'center' }}>{goal ? <Tick on={on} /> : <View style={{ width: 26, height: 26, margin: 1, borderRadius: 13, borderWidth: 2, borderStyle: 'dashed', borderColor: c.dim, alignItems: 'center', justifyContent: 'center' }}><T v="b" dim style={{ fontSize: 17, lineHeight: 20 }}>+</T></View>}</Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${name}. ${sub}`} accessibilityState={{ expanded: open }} onPress={() => { tap(); widen(!wide); }} style={{ flex: 1, minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ flex: 1 }}><T v="b" dim={on} style={{ fontWeight: '600' }}>{name}</T><T v="s" color={r && !pray ? c.on : c.dim} numberOfLines={1}>{sub}</T></View>
        <Svg width={22} height={22} viewBox="0 0 24 24" style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}><Path d="M6 9l6 6 6-6" fill="none" stroke={c.on} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg></Pressable></View>
    {open ? <View style={{ paddingLeft: 42, paddingBottom: 14, gap: 10 }}>{pray ? <>
      {all.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{all.slice(0, 8).map(x => { const yes = x.on.includes(t); return <Pressable key={x.id} accessibilityRole="checkbox" accessibilityLabel={'Prayed for ' + x.n} accessibilityState={{ checked: yes }} onPress={() => { tap(); set(o => { const y = { ...o, prayers: prayFor(o.prayers, x.id, t) }; return yes ? y : tick(y, t, 'pray'); }); }} style={[st.chip, { maxWidth: '100%', backgroundColor: yes ? c.done : c.card }]}><T numberOfLines={1} style={{ fontWeight: '600' }} color={yes ? c.doneInk : c.ink}>{(yes ? '✓ ' : '') + x.n}</T></Pressable>; })}</View> : null}
      <Entry label="Who or what to pray for" hint="Add a person or a need" add="Add" onAdd={v => set(o => ({ ...o, prayers: newPrayer(o.prayers, v, t) }))} />
      {all.length || answered(s.prayers).length ? <Quiet label={all.length > 8 ? `See all ${all.length}, edit or mark answered` : 'Edit or mark answered'} onPress={() => see(true)} /> : null}</>
      : r ? <><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}><Btn label="Yes, log it" onPress={() => set(o => o.reading ? { ...tick(o, o.reading.d, 'read'), reads: logRead(o.reads, o.reading.d, o.reading), reading: null } : o)} /><Btn quiet label="Not yet" onPress={() => set(o => ({ ...o, reading: null }))} /></View></>
      : <><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}><Btn label={`Open ${refOf(p)}`} onPress={() => { set(o => ({ ...o, reading: { ...p, d: t } })); Linking.openURL(linkOf(p, s.bible)).catch(() => {}); }} /><Btn quiet label="I read this" onPress={log} /></View><Quiet label="Choose another passage" onPress={() => see(true)} /></>}</View> : null}
    {sheet ? pray ? <PrayerSheet s={s} set={set} t={t} close={() => see(false)} /> : <ReadSheet s={s} set={set} t={t} close={() => see(false)} /> : null}</View>;
}
// "I'm hungry": one person to pray for, right now. The one who has waited longest comes first.
export function Urge({ s, set, now, ask }: { s: State; set: Set; now: Date; ask: number }) {
  const c = useTheme(), p = s.plan!, t = iso(now), food = isFood(p), [open, show] = useState(ask > 0), [skip, pass] = useState(0), [last, keep] = useState<{ id?: string; was: boolean; ticked: boolean } | null>(null), pangs = s.log[t]?.u || [], n = pangs.length, who = whoNext(s.prayers, pangs, t, skip), many = praying(s.prayers, t).length;
  useEffect(() => { if (ask) { show(true); pass(0); } }, [ask]);
  const done = () => { const id = who?.id, at = new Date(); keep({ id, was: !!who?.on.includes(t), ticked: !!s.log[t]?.h?.pray }); show(false); pass(0); set(o => { const y = tick(o, t, 'pray'); return { ...y, prayers: id && !y.prayers[id].on.includes(t) ? prayFor(y.prayers, id, t) : y.prayers, log: { ...y.log, [t]: { ...y.log[t], u: [...(y.log[t]?.u || []), { t: hm(at.getHours() * 60 + at.getMinutes()), ...(id ? { id } : {}) }] } } }; }); };
  const undo = () => { const x = last; keep(null); if (x) set(o => ({ ...o, prayers: x.id && !x.was && o.prayers[x.id]?.on.includes(t) ? prayFor(o.prayers, x.id, t) : o.prayers, log: { ...o.log, [t]: { ...o.log[t], ...(x.ticked || !o.log[t]?.h ? {} : { h: { ...o.log[t].h, pray: false } }), u: (o.log[t]?.u || []).slice(0, -1) } } })); };
  if (!open) return <View style={{ marginTop: 20 }}><Btn label={urgeName(p)} onPress={() => { keep(null); show(true); }} />{n ? <View style={[st.between, { minHeight: 44 }]}><T dim>{`Prayed ${timesText(n)} today ${whenText(p)}`}</T>{last ? <Quiet label="Undo" onPress={undo} /> : null}</View> : null}</View>;
  return <View style={[st.card, { backgroundColor: c.card, marginTop: 20, marginBottom: 0 }]}>
    {who || p.aim ? <><T dim>Pray for</T><T v="h2" style={{ fontSize: 26, lineHeight: 32 }}>{who ? who.n : p.aim!}</T>{who?.note ? <T style={{ marginTop: 4 }}>{who.note}</T> : null}{who ? <T v="s" dim style={{ marginTop: 4 }}>{lastPrayed(who, t)}</T> : null}</> : <T v="h2">Who can you pray for right now?</T>}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>{who || p.aim ? <Btn label="I prayed" onPress={done} /> : null}{many > 1 ? <Btn quiet label="Someone else" style={{ backgroundColor: c.bg }} onPress={() => pass(skip + 1)} /> : null}</View>
    {many ? null : <View style={{ marginTop: 14, gap: 8 }}>{p.aim ? <T v="s" dim>Or add someone to your prayer list</T> : null}<Entry card label="Who to pray for" hint="A person or a need" add="Add" onAdd={v => set(o => ({ ...o, prayers: newPrayer(o.prayers, v, t) }))} /></View>}
    <View style={[st.between, { marginTop: 6 }]}><T v="s" dim style={{ flex: 1 }}>{food ? 'Faint or shaky? Don’t push through. Eat.' : ''}</T><Quiet label="Close" onPress={() => show(false)} /></View></View>;
}
// What a past day held
export function FaithDay({ s, d }: { s: State; d: string }) {
  const r = readOn(s.reads, d), p = prayedOn(s.prayers, d);
  const u = s.log[d]?.u?.length || 0;
  return <>{u ? <><H3>{'Prayed ' + whenText(s.plan!)}</H3><T>{timesText(u).replace(/^./, x => x.toUpperCase())}</T></> : null}{r.length ? <><H3>Read</H3><T>{r.map(x => x.ref).join(', ')}</T></> : null}{p.length ? <><H3>Prayed for</H3><T>{p.map(x => x.n).join(', ')}</T></> : null}</>;
}
