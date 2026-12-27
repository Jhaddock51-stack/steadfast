import { AppState } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { addUserInteractionListener } from 'expo-widgets';
import { checklistEntries, countdownEntries, liveNow, notesFor, passageEntries, urgeEntries, type ChecklistProps, type State } from './plan';
import { Checklist, Countdown, LiveFast, Passage, Urge } from './widgets';

// Everything that touches the iPhone itself: alerts, widgets, the tap feel.

Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });

export const tap = () => { Haptics.selectionAsync().catch(() => {}); };

export async function allowed(): Promise<boolean> { return (await Notifications.getPermissionsAsync()).granted; }
// Asks once. After a no, iOS never shows the question again, and only Settings can turn alerts on.
export async function askToNotify(): Promise<boolean> {
  if (await allowed()) return true;
  return (await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } })).granted;
}

let turn = Promise.resolve(), newest = 0;
// Replaces all pending alerts with those that the state calls for. Only the newest state counts when several come at once.
export function planAlerts(s: State) {
  const mine = ++newest;
  turn = turn.then(async () => {
    if (mine !== newest) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!(await allowed())) return;
    for (const n of notesFor(s)) {
      if (mine !== newest) return;
      await Notifications.scheduleNotificationAsync({ content: { title: n.title, body: n.body, sound: true }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.at } });
    }
  }).catch(e => { console.warn('Could not plan alerts', e); });
  return turn;
}

// What the checklist widget holds now, with the ticks made on it. Read it before drawing the widgets anew, or those ticks are lost.
export async function widgetEntries(): Promise<{ props: Partial<ChecklistProps> }[]> {
  try { return await Checklist.getTimeline(); } catch (e) { console.warn('Could not read the widget', e); return []; }
}
export function drawWidgets(s: State) {
  try { Countdown.updateTimeline(countdownEntries(s)); Checklist.updateTimeline(checklistEntries(s)); Passage.updateTimeline(passageEntries(s)); Urge.updateTimeline(urgeEntries(s)); } catch (e) { console.warn('Could not draw the widgets', e); }
}
// The live countdown. An app may only start one while it is open, so each time it comes to the front the running one is brought up to date.
export const hasLive = true;
export function drawLive(s: State) {
  try {
    const p = liveNow(s), [now, ...more] = LiveFast.getInstances(), off = (x: { end: (d: 'immediate') => Promise<void> }) => { x.end('immediate').catch(() => {}); };
    more.forEach(off);
    if (!p) { if (now) off(now); return; }
    if (now) now.update(p, new Date(p.end)).catch(() => {}); else if (AppState.currentState === 'active') LiveFast.start(p, 'steadfast://today', new Date(p.end));
  } catch (e) { console.warn('No live countdown', e); } // turned off in Settings, or not supported on this iPhone
}
export const onWidgetTap = (f: () => void) => { const sub = addUserInteractionListener(e => { if (e.source === 'Checklist') f(); }); return () => sub.remove(); };
