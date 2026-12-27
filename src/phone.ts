import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { notesFor, type ChecklistProps, type State } from './plan';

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

// The Home Screen widgets are on the `widgets` branch. They need their own Apple signing, so the first builds leave them out.
export const widgetEntries = async (): Promise<{ props: Partial<ChecklistProps> }[]> => [];
export const drawWidgets = (_: State) => {};
export const hasLive = false;
export const drawLive = (_: State) => {};
export const onWidgetTap = (_: () => void) => () => {};
