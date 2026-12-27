// Scripture memory: verses to learn, hiding words step by step, and when to say one again. No UI. The web version embeds this same file.
// reference | King James Version | World English Bible. Both texts are in the public domain. People can also type a verse from their own Bible.
const TEXTS = `Luke 9:23|And he said to them all, If any man will come after me, let him deny himself, and take up his cross daily, and follow me.|He said to all, “If anyone desires to come after me, let him deny himself, take up his cross, and follow me.”
Psalm 119:11|Thy word have I hid in mine heart, that I might not sin against thee.|I have hidden your word in my heart, that I might not sin against you.
Philippians 4:6-7|Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.|In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God. And the peace of God, which surpasses all understanding, will guard your hearts and your thoughts in Christ Jesus.
Matthew 6:33|But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.|But seek first God’s Kingdom, and his righteousness; and all these things will be given to you as well.
Joshua 1:9|Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.|Haven’t I commanded you? Be strong and courageous. Don’t be afraid. Don’t be dismayed, for Yahweh your God is with you wherever you go.
Proverbs 3:5-6|Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.|Trust in Yahweh with all your heart, and don’t lean on your own understanding. In all your ways acknowledge him, and he will make your paths straight.
2 Timothy 1:7|For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.|For God didn’t give us a spirit of fear, but of power, love, and self-control.
Matthew 4:4|But he answered and said, It is written, Man shall not live by bread alone, but by every word that proceedeth out of the mouth of God.|But he answered, “It is written, ‘Man shall not live by bread alone, but by every word that proceeds out of God’s mouth.’ ”
Isaiah 40:31|But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.|but those who wait for Yahweh will renew their strength. They will mount up with wings like eagles. They will run, and not be weary. They will walk, and not faint.
Psalm 46:10|Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.|“Be still, and know that I am God. I will be exalted among the nations. I will be exalted in the earth.”
John 15:5|I am the vine, ye are the branches: He that abideth in me, and I in him, the same bringeth forth much fruit: for without me ye can do nothing.|I am the vine. You are the branches. He who remains in me and I in him bears much fruit, for apart from me you can do nothing.
Romans 12:2|And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.|Don’t be conformed to this world, but be transformed by the renewing of your mind, so that you may prove what is the good, well-pleasing, and perfect will of God.
Lamentations 3:22-23|It is of the LORD’S mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.|It is because of Yahweh’s loving kindnesses that we are not consumed, because his compassion doesn’t fail. They are new every morning. Great is your faithfulness.
Romans 8:28|And we know that all things work together for good to them that love God, to them who are the called according to his purpose.|We know that all things work together for good for those who love God, for those who are called according to his purpose.
1 John 1:9|If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.|If we confess our sins, he is faithful and righteous to forgive us the sins, and to cleanse us from all unrighteousness.
Galatians 5:22-23|But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith, Meekness, temperance: against such there is no law.|But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faith, gentleness, and self-control. Against such things there is no law.
Micah 6:8|He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?|He has shown you, O man, what is good. What does Yahweh require of you, but to act justly, to love mercy, and to walk humbly with your God?
James 1:5|If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.|But if any of you lacks wisdom, let him ask of God, who gives to all liberally and without reproach, and it will be given to him.
Colossians 3:23|And whatsoever ye do, do it heartily, as to the Lord, and not unto men.|And whatever you do, work heartily, as for the Lord, and not for men.
Ephesians 2:8-9|For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.|for by grace you have been saved through faith, and that not of yourselves; it is the gift of God, not of works, that no one would boast.
Matthew 11:28-30|Come unto me, all ye that labour and are heavy laden, and I will give you rest. Take my yoke upon you, and learn of me; for I am meek and lowly in heart: and ye shall find rest unto your souls. For my yoke is easy, and my burden is light.|“Come to me, all you who labor and are heavily burdened, and I will give you rest. Take my yoke upon you, and learn from me, for I am gentle and humble in heart; and you will find rest for your souls. For my yoke is easy, and my burden is light.”
1 Corinthians 10:13|There hath no temptation taken you but such as is common to man: but God is faithful, who will not suffer you to be tempted above that ye are able; but will with the temptation also make a way to escape, that ye may be able to bear it.|No temptation has taken you except what is common to man. God is faithful, who will not allow you to be tempted above what you are able, but will with the temptation also make the way of escape, that you may be able to endure it.
Psalm 23:1-3|The LORD is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters. He restoreth my soul: he leadeth me in the paths of righteousness for his name’s sake.|Yahweh is my shepherd: I shall lack nothing. He makes me lie down in green pastures. He leads me beside still waters. He restores my soul. He guides me in the paths of righteousness for his name’s sake.
Joel 2:12|Therefore also now, saith the LORD, turn ye even to me with all your heart, and with fasting, and with weeping, and with mourning.|“Yet even now,” says Yahweh, “turn to me with all your heart, and with fasting, and with weeping, and with mourning.”
John 3:16|For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.|For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life.`;
export const VERSES = TEXTS.split('\n').map(l => { const [ref, kjv, web] = l.split('|'); return { ref, kjv, web }; });
export type Words = 'kjv' | 'web';
export const WORDS: [Words, string][] = [['kjv', 'King James'], ['web', 'Modern English']];
// Kept by reference. x: the words typed by the person, in place of ours. ok: the days it was said from memory. t: the last change, so that two devices can be merged.
export type Verse = { x?: string; ok: string[]; d: string; t: number; off?: boolean };
export type Verses = Record<string, Verse>;

const days = (a: string, b: string) => { const u = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }; return u(b) - u(a); };
export const LEARNED = 3; // said from memory on this many days
const GAP = [0, 1, 2, 4, 7, 14, 30, 60]; // days until the next time, by how often it was said
export const textOf = (v: Verses, ref: string, w: Words) => v[ref]?.x || VERSES.find(x => x.ref === ref)?.[w] || '';
const live = (v: Verses) => Object.entries(v).filter(([, x]) => !x.off).map(([ref, x]) => ({ ref, ...x }));
// Days until it should be said again. 0 or less means today.
export const wait = (x: Verse, today: string) => x.ok.length ? GAP[Math.min(x.ok.length, GAP.length - 1)] - days(x.ok[x.ok.length - 1], today) : 0;
export const known = (v: Verses) => live(v).filter(x => x.ok.length >= LEARNED).sort((a, b) => a.ref.localeCompare(b.ref));
export const learning = (v: Verses) => live(v).filter(x => x.ok.length < LEARNED).sort((a, b) => a.d.localeCompare(b.d) || a.t - b.t);
// Today's verse: the one in progress, then a known one that is due, then the next on the list. One said today stays for the rest of the day.
export function verseFor(v: Verses, today: string): string {
  const said = live(v).filter(x => x.ok.includes(today)).sort((a, b) => b.t - a.t)[0], now = learning(v), due = known(v).filter(x => wait(x, today) <= 0).sort((a, b) => wait(a, today) - wait(b, today))[0];
  return said?.ref || now.find(x => wait(x, today) <= 0)?.ref || due?.ref || now[0]?.ref || VERSES.find(x => !v[x.ref] || v[x.ref].off)?.ref || known(v)[0]?.ref || VERSES[0].ref;
}
const put = (v: Verses, ref: string, today: string, y: Partial<Verse>, now: number): Verses => ({ ...v, [ref]: { ...(v[ref] || { ok: [], d: today }), off: false, ...y, t: now } });
export const saidIt = (v: Verses, ref: string, today: string, now = Date.now()) => { const ok = v[ref]?.off ? [] : v[ref]?.ok || []; return put(v, ref, today, { ok: ok.includes(today) ? ok.filter(d => d !== today) : [...ok, today].sort() }, now); };
// Puts a verse first in line
export const learn = (v: Verses, ref: string, today: string, x = '', now = Date.now()): Verses => { const r = ref.trim().slice(0, 60); return r ? put(v, r, today, { d: '0', ...(v[r]?.off ? { ok: [] } : {}), ...(x.trim() ? { x: x.trim().slice(0, 1200) } : {}) }, now) : v; };
export const setWords = (v: Verses, ref: string, today: string, x: string, now = Date.now()) => put(v, ref, today, { x: x.trim().slice(0, 1200) }, now);
export const dropVerse = (v: Verses, ref: string, now = Date.now()): Verses => v[ref] ? { ...v, [ref]: { ...v[ref], off: true, t: now } } : v;

/* ---- hiding ---- */
export const STEPS = ['Hide some words', 'Hide more', 'First letters only', 'Hide it all', 'Show the verse']; // the button at each step, 0 to 4
export function mask(text: string, step: number): string {
  if (!step) return text;
  return text.split(' ').map((w, i) => {
    const hide = step >= 3 || (step === 1 ? i % 3 === 1 : i % 3 !== 0); if (!hide) return w;
    let first = step !== 3; // step 3 keeps the first letter
    return w.replace(/[\p{L}\p{N}’]/gu, c => { if (first) return '_'; first = true; return c; });
  }).join(' ');
}
export const againText = (x: Verse, today: string) => { const n = wait(x, today); return x.ok.includes(today) ? 'Said today' : n <= 0 ? 'Say it today' : n === 1 ? 'Say it again tomorrow' : `Say it again in ${n} days`; };
export const progressText = (x: Verse | undefined) => { const n = x && !x.off ? x.ok.length : 0; return n >= LEARNED ? 'You know this one' : n ? `Said from memory on ${n} of ${LEARNED} days` : 'New'; };
