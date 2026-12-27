// Scripture memory: the "Memorize" line of the checklist, and the full sheet behind it. verses.ts holds the rules.
import { useState } from 'react';
import { Linking, Pressable, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { VERSIONS } from './faith';
import { H3, Quiet, Sheet } from './FaithUI';
import { tap } from './phone';
import { HABITS, iso, type State } from './plan';
import { hasBible, useVerse } from './scripture';
import { Btn, Chip, st, T, Tick, useTheme } from './ui';
import { againText, dropVerse, known, learn, learning, mask, progressText, readRef, saidIt, setWords, STEPS, verseFor, verseLink, VERSES } from './verses';

type Set = (f: (s: State) => State) => void;
const said = (set: Set, ref: string, t: string) => set(o => { const verses = saidIt(o.verses, ref, t), yes = verses[ref].ok.includes(t); return { ...o, verses, log: yes ? { ...o.log, [t]: { ...o.log[t], h: { ...o.log[t]?.h, verse: true } } } : o.log }; });

// The verse with its words hidden step by step
function Practice({ s, set, r, t }: { s: State; set: Set; r: string; t: string }) {
  const c = useTheme(), [step, go] = useState(0), x = s.verses[r], mine = x?.x || '', v = useVerse(r, s.bible, !!mine), text = mine || v.text, done = !!x && !x.off && x.ok.includes(t), short = (VERSIONS.find(y => y[0] === s.bible) || VERSIONS[0])[1];
  return <View style={{ gap: 10 }}>
    {text ? <T accessibilityLabel={step ? `${r}, with words hidden` : undefined} style={{ fontSize: 18, lineHeight: 28 }}>{mask(text, step)}</T> : v.state === 'wait' ? <T dim>Loading…</T> : v.state === 'fail' ? <T>{v.why}</T> : null}
    {v.by && !mine ? <T style={{ fontSize: 12, lineHeight: 16 }} dim>{v.by}</T> : null}
    <T v="s" dim>{progressText(x)}</T>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{text ? <Btn quiet={done || step === 4} label={STEPS[step]} onPress={() => go((step + 1) % 5)} /> : v.state === 'wait' ? null : <Btn quiet={done} label={`Read it in the ${short}`} onPress={() => { Linking.openURL(verseLink(r, s.bible, short)).catch(() => {}); }} />}{v.state === 'fail' ? <Btn quiet label="Try again" onPress={v.again} /> : null}<Btn quiet={done || step < 4} label={done ? '✓ Said it' : 'I said it from memory'} onPress={() => { said(set, r, t); go(0); }} style={done ? { backgroundColor: c.done } : undefined} /></View></View>;
}
function VerseSheet({ s, set, t, close }: { s: State; set: Set; t: string; close: () => void }) {
  const c = useTheme(), r = verseFor(s.verses, t), [open, see] = useState(''), [name, call] = useState(''), [words, say] = useState(''), [all, more] = useState(false), [edit, change] = useState(false), [mine, write] = useState(''), [wrong, note] = useState(false), own = s.verses[r]?.x || '';
  const box = { minHeight: 48, borderRadius: 14, padding: 12, fontSize: 16, backgroundColor: c.card, color: c.ink } as const, now = learning(s.verses).filter(x => x.ref !== r), old = known(s.verses).filter(x => x.ref !== r), taken = new Set([r, ...now.map(x => x.ref), ...old.map(x => x.ref)]), rest = VERSES.filter(x => !taken.has(x.ref));
  const pick = (ref: string) => { tap(); set(o => ({ ...o, verses: learn(o.verses, ref, t) })); see(''); };
  const row = (x: { ref: string; ok: string[]; d: string; t: number }) => <View key={x.ref} style={{ borderBottomWidth: 1, borderColor: c.line, paddingVertical: 8 }}><Pressable accessibilityRole="button" accessibilityState={{ expanded: open === x.ref }} onPress={() => { tap(); see(open === x.ref ? '' : x.ref); }} style={[st.between, { minHeight: 48 }]}><View style={{ flex: 1 }}><T v="b">{x.ref}</T><T v="s" dim>{`${progressText(x)}. ${againText(x, t)}`}</T></View><T v="b" color={c.on}>{open === x.ref ? 'Close' : 'Practice'}</T></Pressable>
    {open === x.ref ? <View style={{ gap: 6, paddingVertical: 8 }}><Practice s={s} set={set} r={x.ref} t={t} /><Quiet label="Remove" said={'Remove ' + x.ref} onPress={() => set(o => ({ ...o, verses: dropVerse(o.verses, x.ref) }))} /></View> : null}</View>;
  return <Sheet title="Scripture memory" close={close}>
    <T v="h2" style={{ fontSize: 22, marginTop: 6, marginBottom: 8 }}>{r}</T><Practice key={r} s={s} set={set} r={r} t={t} />
    {edit ? <View style={{ gap: 10, marginTop: 12 }}><T v="s" dim>Type it the way your own Bible has it.</T><TextInput accessibilityLabel={`The words of ${r}`} multiline maxLength={1200} value={mine} onChangeText={write} style={[box, { minHeight: 110, textAlignVertical: 'top' }]} /><View style={{ flexDirection: 'row', gap: 10 }}><Btn label="Save" onPress={() => { set(o => ({ ...o, verses: setWords(o.verses, r, t, mine) })); change(false); }} /><Btn quiet label="Cancel" onPress={() => change(false)} /></View></View> : <Quiet label={own ? 'Change the words' : 'Type the words myself'} onPress={() => { write(own); change(true); }} />}
    {now.length ? <><H3>Learning</H3>{now.map(row)}</> : null}
    {old.length ? <><H3>You know these</H3>{old.map(row)}</> : null}
    <H3>Add a verse</H3><View style={{ gap: 10 }}><TextInput accessibilityLabel="Where the verse is" placeholder="Where it is, like Romans 5:8" placeholderTextColor={c.dim} maxLength={60} value={name} onChangeText={call} style={box} />{hasBible ? null : <TextInput accessibilityLabel="The words of the verse" placeholder="The words, if you want to practice them here" placeholderTextColor={c.dim} multiline maxLength={1200} value={words} onChangeText={say} style={[box, { minHeight: 90, textAlignVertical: 'top' }]} />}{wrong ? <T>Try it like this: Romans 5:8</T> : null}<Btn label="Learn this verse" disabled={!name.trim()} style={{ alignSelf: 'flex-start' }} onPress={() => { const y = readRef(name); note(!y); if (!y) return; set(o => ({ ...o, verses: learn(o.verses, y.ref, t, words) })); call(''); say(''); }} /></View>
    <H3>Or choose one</H3>{(all ? rest : rest.slice(0, 5)).map(x => <Pressable key={x.ref} accessibilityRole="button" accessibilityLabel={`Learn ${x.ref}. ${x.about}`} onPress={() => pick(x.ref)} style={{ paddingVertical: 10, minHeight: 56, borderBottomWidth: 1, borderColor: c.line }}><T v="b">{x.ref}</T><T v="s" dim>{x.about}</T></Pressable>)}
    {!all && rest.length > 5 ? <Quiet label={`Show all ${rest.length}`} onPress={() => more(true)} /> : null}
    <H3>Bible version</H3><View style={[st.chips, { marginBottom: 0 }]}>{VERSIONS.map(([k, n]) => <Chip key={k} on={s.bible === k} label={n} onPress={() => set(o => ({ ...o, bible: k }))} />)}</View>{hasBible ? <T v="s" dim style={{ marginTop: 8 }}>The words come from YouVersion.</T> : null}
  </Sheet>;
}
// "Memorize Scripture" in the checklist. The circle ticks it, the line opens the verse in place.
export function VerseLine({ s, set, now }: { s: State; set: Set; now: Date }) {
  const c = useTheme(), t = iso(now), [open, widen] = useState(false), [sheet, see] = useState(false), on = !!s.log[t]?.h?.verse, r = verseFor(s.verses, t);
  return <View style={{ borderBottomWidth: 1, borderColor: c.line }}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Pressable accessibilityRole="checkbox" accessibilityLabel={HABITS.verse} accessibilityState={{ checked: on }} onPress={() => { tap(); set(o => ({ ...o, log: { ...o.log, [t]: { ...o.log[t], h: { ...o.log[t]?.h, verse: !on } } } })); }} style={{ minHeight: 60, paddingRight: 14, justifyContent: 'center' }}><Tick on={on} /></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${HABITS.verse}. ${r}`} accessibilityState={{ expanded: open }} onPress={() => { tap(); widen(!open); }} style={{ flex: 1, minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ flex: 1 }}><T v="b" dim={on} style={{ fontWeight: '600' }}>{HABITS.verse}</T><T v="s" dim numberOfLines={1}>{r}</T></View>
        <Svg width={22} height={22} viewBox="0 0 24 24" style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}><Path d="M6 9l6 6 6-6" fill="none" stroke={c.on} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg></Pressable></View>
    {open ? <View style={{ paddingLeft: 42, paddingBottom: 14, gap: 4 }}><Practice key={r} s={s} set={set} r={r} t={t} /><Quiet label="Choose or add a verse" onPress={() => see(true)} /></View> : null}
    {sheet ? <VerseSheet s={s} set={set} t={t} close={() => see(false)} /> : null}</View>;
}
