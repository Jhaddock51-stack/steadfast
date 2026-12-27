import type { State } from './plan';
// The browser preview has no widgets and no alerts. It is only for looking at the screens.
export const tap = () => {};
export const allowed = async () => true;
export const askToNotify = async () => true;
export const planAlerts = async (_: State) => {};
export const widgetEntries = async () => [];
export const drawWidgets = (_: State) => {};
export const onWidgetTap = (_: () => void) => () => {};
export const hasLive = true;
export const drawLive = (_: State) => {};
