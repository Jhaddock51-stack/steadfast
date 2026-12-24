// The Reflection section: a prayer journal, a Bible journal and a day recap. No UI. The web version embeds this same file.
// The three texts live in the day's log. note is the day recap, because earlier versions kept plain notes there.
export type Kind = 'pj' | 'bj' | 'note';
export type Written = { pj?: string; bj?: string; note?: string; feel?: number };
export const KINDS: [Kind, string, string][] = [['pj', 'Prayer', 'Prayer journal'], ['bj', 'Bible', 'Bible journal'], ['note', 'Day', 'Day recap']];
export const FEEL = ['Hard', 'Okay', 'Good', 'Great']; // feel: 1 to 4, 0 when not chosen
export const has = (l: Written | undefined, k: Kind) => !!l?.[k]?.trim();
export const anyWords = (l: Written | undefined) => KINDS.some(([k]) => has(l, k));
export const kindsFor = (pray: boolean, read: boolean) => KINDS.filter(([k]) => k === 'note' || (k === 'pj' ? pray : read));
// Opens on the first one that is still empty
export const firstOpen = (l: Written | undefined, kinds: typeof KINDS): Kind => (kinds.find(([k]) => !has(l, k)) || kinds[kinds.length - 1])[0];
// One question a day. Before the plan starts n is negative.
export function promptFor(k: Kind, n: number, read: string, past = false): string {
  if (past && !(k === 'bj' && read)) return k === 'pj' ? 'What did you pray about?' : k === 'bj' ? 'What did you read, and what stood out?' : 'How did the day go?';
  const turn = (l: string[]) => l[((n % l.length) + l.length) % l.length];
  if (k === 'pj') return turn(['What did you pray about today?', 'What are you thankful for?', 'What are you still waiting on?', 'What came to mind while you prayed?']);
  if (k === 'bj') return read ? turn([`What stood out in ${read}?`, `What does ${read} change about how you’ll live this week?`, `What question did ${read} leave you with?`]) : 'What did you read, and what stood out?';
  return turn(['How did today go?', 'What was hardest today, and what helped?', 'What was the best part of today?', 'What would you do differently tomorrow?']);
}
// What the app already knows about the day, so nobody has to write it down
export const recap = (x: { done: number; of: number; read: string; prayed: number; made: string[] }) => [`${x.done} of ${x.of} goals`, x.read ? 'read ' + x.read : '', x.prayed ? `prayed for ${x.prayed}` : '', x.made.length ? 'made ' + x.made.join(' and ') : ''].filter(Boolean).join(', ');
// Everything written, newest day first
export const entries = (log: Record<string, Written>, today: string, only: Kind | '' = '') => Object.keys(log).filter(d => d <= today).sort().reverse().flatMap(d => KINDS.filter(([k]) => (!only || k === only) && has(log[d], k)).map(([k, , name]) => ({ d, k, name, text: log[d][k]!.trim() })));
