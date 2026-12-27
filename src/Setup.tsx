import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { draftOf, readDraft } from './body';
import { BodyForm } from './BodyUI';
import { ashWednesday, DAYS, daysText, DISCIPLINES, flipDay, GROUPS, LENT, ownKey, PRESETS, startWhen, type Preset } from './disciplines';
import { tap } from './phone';
import { Pick } from './Pick';
import { add, ALLERGY, clock, COOK, everyday, FLAGS, fitOpen, fmt, GIVE, HABITS, isFood, iso, kind, limited, matching, maxDays, newPlan, PROT, SCHED, STYLE, windowOf, type Plan, type Sched, type Style } from './plan';
import { Btn, Chip, Note, Option, st, T, useTheme } from './ui';
import { Summary } from './screens';

type Step = 'habits' | 'mode' | 'safe' | 'clear' | 'type' | 'how' | 'body' | 'give' | 'sched' | 'length' | 'style' | 'foods' | 'cook' | 'caf' | 'review';
const stepsOf = (p: Plan): Step[] => {
  if (everyday(p)) return ['habits', 'mode', 'review'];
  const k = kind(p), base: Step[] = ['habits', 'mode', 'safe', ...(k === 'ask' ? ['clear' as const] : []), 'type'], daniel = p.preset === 'daniel';
  if (k === 'rest' || p.aside) return [...base, 'give', 'length', 'review'];
  if (p.meals === 'no') return [...base, 'how', ...(daniel ? [] : ['sched' as const]), 'length', 'review'];
  return [...base, 'how', 'body', ...(daniel ? [] : ['sched' as const]), 'length', ...(daniel ? [] : ['style' as const]), 'foods', 'cook', 'caf', 'review'];
};
const flip = (a: string[], v: string) => a.includes(v) ? a.filter(x => x !== v) : [...a, v];

export function Setup({ from, canCancel, onCancel, onSave, at }: { from: Plan; at?: 'body' | 'safe' | 'type';  canCancel: boolean; onCancel: () => void; onSave: (p: Plan) => void }) {
  const c = useTheme(), inset = useSafeAreaInsets(), [p, setP] = useState<Plan>(() => ({ ...from, habits: from.habits.filter(h => HABITS[h]) })), [base] = useState(() => (at ? Math.max(0, stepsOf(from).indexOf(at)) : 0)), [i, setI] = useState(base), [dayOf, setDayOf] = useState(''), [own, setOwn] = useState(''), [bd, setBd] = useState(draftOf(from.body)), [days, setDays] = useState(String(from.days)), scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const set = (x: Partial<Plan>) => setP(o => ({ ...o, ...x }));
  const steps = stepsOf(p), step = steps[Math.min(i, steps.length - 1)], n = matching({ ...p, cook: 0 }).length, today = iso(new Date()), read = readDraft(bd);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [i]);
  useEffect(() => { setDays(String(p.days)); setOwn(''); }, [p.days, i]);
  const k = kind(p), shape: Preset | '' = p.preset || (p.sched && !p.aside && k !== 'rest' ? 'own' : p.aside || (k === 'rest' && p.give.length) ? 'own' : '');
  // A ready-made fast fills in the answers. Every one of them can still be changed.
  const choose = (x: Preset) => {
    const lent = x === 'lent', aside = lent || x === 'screens', sched = (n: Sched) => ({ sched: n, open: SCHED[n].open }), mid = p.sched === 'omad' && (aside || k === 'rest') ? sched('two') : {};
    set({ preset: x, aside, ...mid, ...(lent ? { start: ashWednesday(today), days: LENT } : p.preset === 'lent' ? { start: newPlan().start, days: 21 } : {}),
      ...(x === 'dark' ? { ...sched('omad'), days: 21 } : x === 'first' ? { ...sched('two'), days: 7 } : x === 'daniel' ? { ...sched('twelve'), days: 21, style: 'plant' as const, likes: ['beans', 'tofu'] } : x === 'screens' ? { days: 21, give: [...new Set([...p.give, 'Social media', 'TV and streaming'])] } : {}) });
  };
  const field = { backgroundColor: c.card, borderColor: c.line, borderWidth: 2, borderRadius: 12, paddingHorizontal: 13, minHeight: 48, fontSize: 16, color: c.ink };
  const line = (label: string, right: ReactNode) => <View style={[st.between, { minHeight: 52, marginTop: 12 }]}><T v="b" style={{ flex: 1 }}>{label}</T>{right}</View>;

  const view: Record<Step, () => [string, string, ReactNode, boolean]> = {
    habits: () => ['Which disciplines do you want to keep?', 'Start with three or four. You can change them any time.', <View>
      {GROUPS.map((g, gi) => <View key={g}><T v="b">{g}</T><View style={st.chips}>{DISCIPLINES.filter(d => d[3] === gi).map(([k, t]) => <Chip key={k} on={p.habits.includes(k)} label={t} onPress={() => set(p.habits.includes(k) ? { habits: p.habits.filter(x => x !== k) } : { habits: [...p.habits, k], when: startWhen(p.when, k) })} />)}</View></View>)}
      <T v="b">Your own</T>{p.own.length ? <View style={[st.chips, { marginBottom: 12 }]}>{p.own.map((t, k) => <Chip key={'own' + k} on label={t} onPress={() => set({ own: p.own.filter((_, j) => j !== k) })} />)}</View> : null}
      {p.own.length < 4 ? <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}><TextInput accessibilityLabel="Add your own discipline" placeholder="Anything else" placeholderTextColor={c.dim} maxLength={40} value={own} onChangeText={setOwn} style={[field, { flex: 1, minWidth: 0 }]} /><Btn quiet label="Add" disabled={!own.trim() || p.own.includes(own.trim())} onPress={() => { set({ own: [...p.own, own.trim()] }); setOwn(''); }} /></View> : null}
      {p.habits.length + p.own.length ? <><T v="h2" style={{ marginTop: 30 }}>On which days?</T>{[...DISCIPLINES.filter(d => p.habits.includes(d[0])).map(d => [d[0], d[1]]), ...p.own.map(t => [ownKey(t), t])].map(([k, n]) => <View key={k} style={{ borderBottomWidth: 1, borderColor: c.line }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${n}, ${daysText(p.when?.[k])}. Change the days`} accessibilityState={{ expanded: dayOf === k }} onPress={() => { tap(); setDayOf(dayOf === k ? '' : k); }} style={[st.between, { minHeight: 54, gap: 12 }]}><T style={{ flex: 1 }}>{n}</T><T v="b" color={c.on}>{daysText(p.when?.[k])}</T></Pressable>
        {dayOf === k ? <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 14 }}>{DAYS.map((d, x) => { const l = p.when?.[k], on = !l?.length || l.includes(x); return <Pressable key={d} accessibilityRole="checkbox" accessibilityLabel={d} accessibilityState={{ checked: on }} hitSlop={3} onPress={() => { tap(); set({ when: flipDay(p.when, k, x) }); }} style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.main : c.card }}><T v="b" color={on ? '#FFF' : c.ink}>{d[0]}</T></Pressable>; })}</View> : null}</View>)}</> : null}</View>, p.habits.length + p.own.length > 0],
    mode: () => ['Do you want to plan a fast?', 'Your disciplines carry on through a fast and after it.', <View style={{ gap: 10 }}>
      <Option on={everyday(p)} title="Not right now" sub="Keep my disciplines day by day. I can plan a fast any time." onPress={() => set({ mode: 'habits', start: today })} />
      <Option on={p.mode === 'fast' || (!p.mode && !!p.sched)} title="Yes, plan a fast" sub="From food, or from something else like social media" onPress={() => { if (everyday(p)) { const n = newPlan(); set({ mode: 'fast', start: n.start, days: n.days }); } else set({ mode: 'fast' }); }} /></View>, !!p.mode || !!p.sched],
    safe: () => {
      const pick = (v: string) => { const flags = v === 'none' ? ['none'] : flip(p.flags.filter(x => x !== 'none'), v), next = { ...p, flags, cleared: false, asked: false }; set({ flags, cleared: false, asked: false, ...(kind(next) !== 'ok' ? { preset: '' as const, sched: '' as const, style: '' as const } : {}) }); };
      return ['Do any of these apply to you?', 'Fasting is risky for some people. Your answer changes the plan.', <View style={{ gap: 10 }}>{FLAGS.map(([k, t]) => <Option key={k} on={p.flags.includes(k)} title={t} onPress={() => pick(k)} />)}<Option on={p.flags.includes('none')} title="None of these" onPress={() => pick('none')} /></View>, p.flags.length > 0];
    },
    clear: () => ['Has your clinician cleared this?', 'Fasting and low-carb eating can change how some medicines work, so doses may need adjusting first.', <View style={{ gap: 10 }}>
      <Option on={p.cleared} title="Yes, they know about this plan" sub="All schedules and food styles are open" onPress={() => set({ cleared: true, asked: true })} />
      <Option on={p.asked && !p.cleared} title="Not yet" sub="You get a 12-hour overnight fast with regular food for now" onPress={() => set({ cleared: false, asked: true, preset: '', sched: '', style: p.style === 'keto' ? '' : p.style })} />
      <Note>Never skip or change a medicine to fit a fast. Ask your doctor or pharmacist: “Is it safe for me to go this long without food, and do any doses need to change?”</Note></View>, p.asked],
    type: () => ['Which fast?', 'You can adjust it in the next steps.', <View style={{ gap: 10 }}>
      {PRESETS.filter(x => x.food ? k !== 'rest' : true).map(x => { const shut = !!x.hard && limited(p); return <Option key={x.k} on={shape === x.k} disabled={shut} title={x.n} sub={shut ? 'Opens once your clinician clears it' : x.k === 'lent' ? `${x.d}. Starts ${fmt(ashWednesday(today), { month: 'long', day: 'numeric' })}.` : x.d} onPress={() => choose(x.k)} />; })}
      {k === 'rest' ? <><Option on={shape === 'own'} title="Make my own" sub="Choose the length and what to set aside" onPress={() => choose('own')} /><Note>Going without food isn’t a safe fit with what you told us, so these leave your meals alone. If eating feels hard right now, a doctor or someone you trust can help.</Note></> : null}
      {shape ? <View style={{ marginTop: 14 }}><T v="b">What are you praying for?</T><T v="s" dim style={{ marginBottom: 8 }}>Optional. You'll see it each day of the fast.</T><TextInput accessibilityLabel="What are you praying for?" placeholder="A few words is enough" placeholderTextColor={c.dim} maxLength={160} value={p.aim || ''} onChangeText={aim => set({ aim })} style={field} /></View> : null}</View>, !!shape],
    how: () => ['What should we plan?', 'You can add meals later from Today.', <View style={{ gap: 10 }}>
      <Option on={p.meals === 'no'} title="Just the fast" sub="Countdown, disciplines, passages and reminders. Two or three more questions." onPress={() => set({ meals: 'no', ...(p.sched ? {} : { start: today }) })} />
      <Option on={p.meals === 'yes' || (!p.meals && !!p.style)} title="The fast and my meals" sub="Also plans what to cook, how much, and your grocery list. About two more minutes." onPress={() => set({ meals: 'yes' })} /></View>, !!p.meals || !!p.style],
    body: () => ['Tell us about your body', 'Your food, protein and portions are worked out from this.', <BodyForm d={bd} health={p} onChange={x => setBd(o => ({ ...o, ...x }))} onSkip={() => { set({ body: null }); setI(i + 1); }} />, !!read.body || !!read.stop],
    give: () => ['What will you set aside?', 'Choose what takes the most from you. Your meals stay as they are.', <View><View style={st.chips}>{GIVE.map(g => <Chip key={g} on={p.give.includes(g)} label={g} onPress={() => set({ give: flip(p.give, g) })} />)}{p.give.filter(g => !GIVE.includes(g)).map(g => <Chip key={g} on label={g} onPress={() => set({ give: flip(p.give, g) })} />)}</View>
      <View style={{ flexDirection: 'row', gap: 10 }}><TextInput accessibilityLabel="Something else to set aside" placeholder="Something else" placeholderTextColor={c.dim} maxLength={40} value={own} onChangeText={setOwn} style={[field, { flex: 1, minWidth: 0 }]} /><Btn quiet label="Add" disabled={!own.trim() || p.give.includes(own.trim())} onPress={() => { set({ give: [...p.give, own.trim()] }); setOwn(''); }} /></View></View>, p.give.length > 0],
    sched: () => ['When do you want to eat?', 'Every option includes food every day.', <View style={{ gap: 10 }}>{(Object.keys(SCHED) as Sched[]).map(k => { const shut = limited(p) && k !== 'twelve'; return <Option key={k} on={p.sched === k} disabled={shut} title={SCHED[k].n} sub={shut ? 'Opens once your clinician clears it' : SCHED[k].d} onPress={() => { if (p.sched !== k) set({ sched: k, open: SCHED[k].open, days: k === 'omad' ? Math.min(p.days, 30) : p.days }); }} />; })}
      {p.sched ? <>{line('First bite at', <Pick mode="time" label="First bite at" value={p.open} onChange={v => set({ open: fitOpen({ ...p, open: v }) })} />)}<T dim>Your eating window closes at {clock(windowOf(p).close)}.</T></> : null}</View>, !!p.sched],
    length: () => ['How long will it last?', p.sched === 'omad' && isFood(p) ? 'One meal a day is capped at 30 days here. After that, move to two meals.' : 'You can change this later.', <View>
      <View style={st.chips}>{[7, 14, 21, isFood(p) ? 30 : 40].map(d => <Chip key={d} on={p.days === d} label={d + ' days'} onPress={() => set({ days: d })} />)}</View>
      {line(`Or choose (3 to ${maxDays(p)})`, <TextInput accessibilityLabel="Number of days" keyboardType="number-pad" maxLength={2} value={days} onChangeText={t => { const d = t.replace(/\D/g, ''); setDays(d); const v = Number(d); if (v >= 3 && v <= maxDays(p)) setP(o => ({ ...o, days: v })); }} style={[field, { width: 76, textAlign: 'center' }]} />)}
      <T v="b" style={{ marginTop: 14 }}>When do you start?</T><View style={[st.chips, { marginTop: 10 }]}>{([['Today', today], ['Tomorrow', add(today, 1)]] as const).map(([t, d]) => <Chip key={t} on={p.start === d} label={t} onPress={() => set({ start: d })} />)}</View>
      {line('Day 1', <Pick mode="date" label="Day 1" value={p.start} min={today} onChange={v => set({ start: v })} />)}
      {p.meals === 'no' || !isFood(p) || p.preset === 'daniel' ? null : <T dim style={{ marginTop: 12 }}>If you're going low-carb, about a week of lead-in makes the first days easier.</T>}</View>, Number(days) === p.days],
    style: () => ['How do you want to eat?', 'This decides which meals you see.', <View style={{ gap: 10 }}>{(Object.keys(STYLE) as Style[]).map(k => { const shut = limited(p) && k === 'keto', no = k === 'plant' ? ['beef', 'poultry', 'pork', 'fish', 'shell', 'eggs'] : k === 'keto' ? ['beans'] : []; return <Option key={k} on={p.style === k} disabled={shut} title={STYLE[k].n} sub={shut ? 'Opens once your clinician clears it' : STYLE[k].d} onPress={() => set({ style: k, likes: p.likes.filter(x => !no.includes(x)) })} />; })}</View>, !!p.style],
    foods: () => ['What do you like?', "Pick everything you'd happily eat.", <View>
      <View style={st.chips}>{Object.entries(PROT).filter(([k]) => (p.style !== 'plant' || ['beans', 'tofu'].includes(k)) && (p.style !== 'keto' || k !== 'beans')).map(([k, t]) => <Chip key={k} on={p.likes.includes(k)} label={t} onPress={() => set({ likes: flip(p.likes, k) })} />)}</View>
      <T v="b">Leave out</T><View style={st.chips}>{Object.entries(ALLERGY).map(([k, t]) => <Chip key={k} on={p.avoid.includes(k)} label={t} onPress={() => set({ avoid: flip(p.avoid, k) })} />)}</View>
      <Note>{`${n ? `${n} ${n === 1 ? 'recipe matches' : 'recipes match'}.${n < 4 ? ' Pick more foods for variety.' : ''}` : 'No recipes match yet.'} With an allergy, still check every label. Packaged foods can contain things a recipe doesn't list.`}</Note></View>, n > 0],
    cook: () => ['How do you cook at home?', 'Recipes and groceries are sized from this.', <View>
      <T v="b">How many people eat, you included?</T><View style={st.chips}>{[1, 2, 3, 4, 5, 6, 7, 8].map(k => <Chip key={k} on={p.people === k} label={k === 1 ? 'Just me' : String(k)} onPress={() => set({ people: k })} />)}</View>
      <T v="b">How long do you want to spend cooking?</T><T v="s" dim>Hands-on time. Oven and slow cooker time isn't counted.</T><View style={st.chips}>{COOK.map(([k, t]) => <Chip key={k} on={p.cook === k} label={t} onPress={() => set({ cook: k })} />)}</View>
      <Note>{(l => `${l} ${l === 1 ? 'recipe fits' : 'recipes fit'} your answers.${l < 7 ? ' More time or more foods gives you more variety.' : ''}`)(matching(p).length)}</Note></View>, !!p.people && p.cook !== undefined && matching(p).length > 0],
    caf: () => ['What about caffeine?', 'Stopping suddenly often brings headaches.', <View style={{ gap: 10 }}>
      <Option on={p.caf === 'keep'} title="Keep it, with a cutoff" sub="Coffee, tea or a sugar-free energy drink" onPress={() => set({ caf: 'keep' })} /><Option on={p.caf === 'taper'} title="Taper off" sub="Step down gradually" onPress={() => set({ caf: 'taper' })} /><Option on={p.caf === 'none'} title="I don't have any" onPress={() => set({ caf: 'none' })} />
      {p.caf === 'keep' ? line('Finish caffeine by', <Pick mode="time" label="Finish caffeine by" value={p.cut} onChange={v => set({ cut: v })} />) : null}
      <Note>{`The FDA's general guide is up to 400 mg a day for most healthy adults. Many energy drinks have 200 mg or more a can.${kind(p) === 'ask' ? ' Ask your clinician what suits you.' : ''}`}</Note></View>, !!p.caf],
    review: () => ['Your plan', 'Check it, then save. Next, your iPhone asks if Take Up Daily may send you reminders.', <View><Summary p={p} />{isFood(p) ? <Note><T v="b">Stop and eat if you feel faint, shaky or unwell.</T><T style={{ fontSize: 15 }}>Don't drive or run machinery until it passes. Get medical care for fainting, confusion, chest pain, a racing heartbeat or repeated vomiting.</T></Note> : null}</View>, true],
  };
  const [title, sub, body, ok] = view[step]();
  const next = () => {
    if (step === 'review') return onSave({ ...p, aim: p.aim?.trim() });
    if (step === 'body') {
      // A height, weight or age that rules out a food fast leads to the plan without one.
      if (read.stop) { const n = { ...p, flags: [read.stop], body: null, cleared: false, asked: false, preset: '' as const }; setP(n); return setI(stepsOf(n).indexOf('type')); }
      set({ body: read.body });
    }
    setI(i + 1);
  };
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingTop: inset.top + 14, paddingBottom: 30 }}>
        <View accessibilityLabel={`Step ${i + 1} of ${steps.length}`} style={{ height: 6, borderRadius: 9, backgroundColor: c.line, marginBottom: 26 }}><View style={{ height: 6, borderRadius: 9, backgroundColor: c.on, width: `${((i + 1) / steps.length) * 100}%` }} /></View>
        <T v="h1">{title}</T><T dim style={{ marginTop: 10, marginBottom: 20 }}>{sub}</T>{body}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10, padding: 16, paddingBottom: Math.max(16, inset.bottom), borderTopWidth: 1, borderColor: c.line }}>
        {i > base || canCancel || i ? <Btn quiet label={i > base || !canCancel ? 'Back' : 'Cancel'} onPress={() => (i > base || !canCancel ? setI(i - 1) : onCancel())} /> : null}
        <Btn label={step === 'review' ? 'Save plan' : 'Continue'} disabled={!ok} style={{ flex: 1 }} onPress={next} />
      </View>
    </KeyboardAvoidingView>
  );
}
