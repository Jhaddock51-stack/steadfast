import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Appearance, AppState, Linking, Pressable, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { lookOf } from './src/colors';
import { currentKg } from './src/body';
import { allowed, askToNotify, drawLive, drawWidgets, onWidgetTap, planAlerts, tap, widgetEntries } from './src/phone';
import { freshSides, add, blank, eats, harvest, iso, newPlan, stage, toFast, type Plan, type State } from './src/plan';
import { PlanTab, Progress, Today } from './src/screens';
import type { readBackup } from './src/journey';
import { MealsTab } from './src/MealsUI';
import { Setup } from './src/Setup';
import { LookContext, T, useTheme } from './src/ui';

const KEY = 'steadfast.v1';
type Tab = 'today' | 'meals' | 'progress' | 'plan';
const TABS: [Tab, string, string][] = [['today', 'Today', 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2'], ['meals', 'Meals', 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 5-4 9h4'], ['progress', 'Progress', 'M5 20v-7M12 20V5M19 20v-10'], ['plan', 'Plan', 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4a3 3 0 1 0 0 6a3 3 0 1 0 0-6M8 14a3 3 0 1 0 0 6a3 3 0 1 0 0-6']];

function Main() {
  const [s, setS] = useState<State | null>(null), c = useTheme(s?.look), inset = useSafeAreaInsets(), [tab, setTab] = useState<Tab>('today'), [edit, setEdit] = useState<'' | 'edit' | 'rest' | 'fast' | 'meals'>(''), [now, setNow] = useState(new Date()), [alerts, setAlerts] = useState(false), [ask, setAsk] = useState(0);
  const live = useRef<State>(blank()), busy = useRef(Promise.resolve()), later = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Keeps, draws and plans one state. Runs one at a time, and always takes in the widget's ticks before it draws over them.
  const settle = useCallback(() => (busy.current = busy.current.then(async () => {
    const entries = await widgetEntries();
    // From here to the draw nothing waits, so no tap on either side can fall in between.
    if (live.current.plan) { const merged = harvest(live.current, entries); if (merged !== live.current) { live.current = merged; setS(merged); } }
    drawWidgets(live.current); drawLive(live.current);
    await AsyncStorage.setItem(KEY, JSON.stringify(live.current));
    void planAlerts(live.current);
  }).catch(e => { console.warn('Could not save', e); })), []);
  const set = useCallback((f: (x: State) => State) => { live.current = f(live.current); setS(live.current); clearTimeout(later.current); later.current = setTimeout(settle, 400); }, [settle]);

  useEffect(() => {
    let on = true;
    (async () => {
      let start = blank();
      try { const raw = await AsyncStorage.getItem(KEY), old = raw ? JSON.parse(raw) : null; if (old?.v === 1) start = { ...start, ...old, ...freshSides(old), rem: { ...start.rem, ...old.rem }, look: lookOf(old.look) }; } catch (e) { console.warn('Could not load', e); }
      if (!on) return;
      live.current = start; setS(start); setAlerts(await allowed().catch(() => false)); void settle();
    })();
    const app = AppState.addEventListener('change', x => {
      if (x === 'active') { setNow(new Date()); allowed().then(setAlerts, () => {}); void settle(); }
      else { clearTimeout(later.current); void settle(); }
    });
    const stop = onWidgetTap(() => { void settle(); });
    const clock = setInterval(() => setNow(new Date()), 10000);
    return () => { on = false; app.remove(); stop(); clearInterval(clock); };
  }, [settle]);

  // The "I'm hungry" widget opens the app on one person to pray for
  useEffect(() => {
    const go = (u?: string | null) => { if (u?.includes('://hungry')) { setNow(new Date()); setTab('today'); setAsk(n => n + 1); } };
    Linking.getInitialURL().then(go, () => {}); const sub = Linking.addEventListener('url', e => go(e.url)); return () => sub.remove();
  }, []);

  // Keyboards, pickers and the status bar belong to the system, so they are told too
  const mode = s?.look.mode || 'auto';
  useEffect(() => { Appearance.setColorScheme?.(mode === 'auto' ? 'unspecified' : mode); }, [mode]);

  if (!s) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  const p = s.plan;
  const turnOn = async (want: boolean) => {
    if (!want) return set(o => ({ ...o, rem: { ...o.rem, on: false } }));
    const ok = await askToNotify().catch(() => false);
    setAlerts(ok); set(o => ({ ...o, rem: { ...o.rem, on: true } }));
    if (!ok) Alert.alert('Reminders are off', 'Turn on notifications for Take Up Daily in Settings.', [{ text: 'Not now', style: 'cancel' }, { text: 'Open Settings', onPress: () => { Linking.openSettings().catch(() => {}); } }]);
  };
  const saved = async (plan: Plan) => {
    const first = !p; setEdit(''); setTab('today');
    set(o => { const kg = plan.body?.kg, t = iso(new Date()), known = o.plan?.body ? currentKg(o.weights, o.plan.body.kg) : 0; return { ...o, plan, weights: kg && Math.abs(kg - known) > 0.05 ? { ...o.weights, [t]: { k: kg, t: Date.now() } } : o.weights }; });
    if (first) { const ok = await askToNotify().catch(() => false); setAlerts(ok); set(o => ({ ...o, rem: { ...o.rem, on: ok } })); }
  };
  // The file replaces everything on this phone. PlanTab asks first.
  const restore = (data: NonNullable<ReturnType<typeof readBackup>>['data']) => { const b = blank(), d = data as Partial<State>; setTab('today'); set(() => ({ ...b, ...d, ...freshSides(d), v: 1, rem: { ...b.rem, ...d.rem }, look: lookOf(d.look) })); };
  if (!p || edit) {
    const base = p?.body ? { ...p, body: { ...p.body, kg: currentKg(s.weights, p.body.kg) } } : p;
    const from = !base || !p ? newPlan(now) : stage(p, iso(now)) === 'done' ? { ...base, start: add(iso(now), 1), aim: '' } : edit === 'fast' ? toFast(base, now) : edit === 'meals' ? { ...base, meals: 'yes' as const } : edit === 'rest' ? { ...base, flags: ['under'], body: null, preset: '' as const } : base;
    return <LookContext.Provider value={s.look}><StatusBar style="auto" /><Setup from={from} at={edit === 'meals' ? 'body' : edit === 'rest' ? 'type' : edit === 'fast' ? 'safe' : undefined} canCancel={!!p} onCancel={() => setEdit('')} onSave={saved} /></LookContext.Provider>;
  }
  const shown = tab === 'meals' && !eats(p) ? 'today' : tab;
  return (
    <LookContext.Provider value={s.look}><View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={shown === 'today' ? 'light' : 'auto'} />
      <View style={{ flex: 1 }}>
        {shown === 'today' ? <Today ask={ask} s={s} set={set} now={now} next={() => setEdit('edit')} toRest={() => setEdit('rest')} plan={() => setEdit('fast')} addMeals={() => setEdit('meals')} /> : shown === 'meals' ? <MealsTab s={s} set={set} now={now} /> : shown === 'progress' ? <Progress s={s} set={set} now={now} onEdit={() => setEdit('edit')} />
          : <PlanTab s={s} set={set} now={now} alerts={alerts} onAlerts={v => { void turnOn(v); }} onEdit={() => setEdit('edit')} onFast={() => setEdit('fast')} onWipe={() => { setTab('today'); set(() => blank()); }} onRestore={restore} />}
      </View>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: c.line, paddingBottom: inset.bottom, backgroundColor: c.bg }}>
        {TABS.filter(t => t[0] !== 'meals' || eats(p)).map(([k, n, d]) => <Pressable key={k} accessibilityRole="tab" accessibilityLabel={n} accessibilityState={{ selected: shown === k }} onPress={() => { tap(); setTab(k); }} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, gap: 2 }}>
          <Svg width={25} height={25} viewBox="0 0 24 24"><Path d={d} fill="none" stroke={shown === k ? c.on : c.dim} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></Svg><T v="s" color={shown === k ? c.on : c.dim} style={{ fontSize: 13, fontWeight: '600' }}>{n}</T></Pressable>)}
      </View>
    </View></LookContext.Provider>
  );
}
export default function App() { return <SafeAreaProvider><Main /></SafeAreaProvider>; }
