// Guidelines that follow the person's own week. Reads the ticks of the 7 days before today, and what is ticked today. The web version embeds this same file.
// Ticks are all we know: an empty day can be a forgotten tick, so the words say "ticked", never "you failed".
export type Tip = { tone: 'care' | 'slip' | 'win' | 'tip'; title: string; text: string; dots?: boolean[] };
export type GuideIn = {
  last7: string[]; today: string; day: number; left: number; stage: 'prep' | 'on' | 'done'; start: string; // day: 1 on the first day. left: days after today
  food: boolean; hold: boolean; keto: boolean; meals: number; widest: boolean; healthy: boolean; caf: string; cutText: string; // healthy: no condition was named in setup
  habits: { k: string; short: string }[]; log: Record<string, { h?: Record<string, boolean>; stop?: boolean }> };
export type Guide = { sub: string; tips: Tip[] };

export function guide(g: GuideIn): Guide {
  const on = (d: string, k: string) => !!g.log[d]?.h?.[k], used = (d: string) => Object.values(g.log[d]?.h || {}).some(Boolean) || !!g.log[d]?.stop;
  const first = Object.keys(g.log).filter(d => d < g.today && used(d)).sort()[0], seen = first ? g.last7.filter(d => d >= first) : [];
  // Eating, and what was set aside, only count from day 1 of the plan.
  const rows = g.habits.filter(h => !g.hold || h.k !== 'ate').map(h => { const ds = seen.filter(d => (h.k !== 'ate' && h.k !== 'give') || d >= g.start), dots = ds.map(d => on(d, h.k)), n = dots.filter(Boolean).length; return { ...h, dots, n, of: ds.length, now: on(g.today, h.k), rate: ds.length ? n / ds.length : 1 }; });
  const span = (of: number) => of === 7 ? 'the last 7 days' : `the ${of} days so far`, tips: Tip[] = [], food = g.food && !g.hold;
  const fix: Record<string, string> = {
    pray: 'Tie it to something you already do, like getting up or going to bed.', water: 'Fill a bottle when you get up and keep it in sight.', read: 'Five minutes counts. Keep the book where you sit in the evening.', walk: 'Ten easy minutes counts. Right after work is a good slot.',
    journal: 'One sentence is enough.', sleep: 'Pick a time to put the phone down, and set an alarm for it.', give: 'Decide ahead of time what you will do instead, like praying or calling someone.',
    caf: g.caf === 'taper' ? 'Cut back by about a quarter every two or three days. If that feels rough, hold steady for a few more.' : `Have your last one earlier. Your cutoff is ${g.cutText}.` };

  // 1. Eating too little, or ending fasts early, comes before everything else.
  if (food && g.stage === 'on') {
    const early = seen.filter(d => d >= g.start && g.log[d]?.stop).length, ate = rows.find(r => r.k === 'ate');
    if (early >= 2) tips.push({ tone: 'care', title: 'Ease off a little', text: `You ate early on ${early} of ${span(rows.find(r => r.k === 'ate')?.of || seen.length)}. Eating when you feel unwell is the right call. ${g.widest ? 'Talk with a doctor before you go on.' : 'A wider eating window may suit you better, and you can change it on the Plan tab.'}${g.healthy || g.widest ? '' : ' Tell your clinician too.'}` });
    if (ate && ate.of - ate.n >= 2) tips.push({ tone: 'care', title: g.meals > 1 ? 'Eat full meals' : 'Eat a full meal', dots: ate.dots, text: ate.now ? `Ticked today. It was ${ate.n} of ${span(ate.of)}, so keep that going.` : `${ate.n ? `Ticked on ${ate.n} of` : 'Not ticked in'} ${span(ate.of)}. ${g.meals > 1 ? 'Too little food costs you energy and muscle.' : 'One meal has to cover the whole day, and too little costs you energy and muscle.'} Tap a meal to see what to add.${g.meals === 1 && ate.rate <= 0.5 ? ' If a full plate is too much at once, switch to two meals on the Plan tab.' : ''} If you only forgot to tick it, open that day and tick it.` });
  }
  // 2. The habits that slipped most, two at a time. A plan without food fasting never pushes exercise.
  const slips = rows.filter(r => r.k !== 'ate' && r.of >= 3 && (g.food || r.k !== 'walk') && !(g.hold && r.k === 'walk')).map(r => ({ ...r, two: !r.dots.at(-1) && !r.dots.at(-2) })).filter(r => r.rate < 0.6 || r.two).sort((a, b) => a.rate - b.rate).slice(0, 2);
  slips.forEach(r => tips.push({ tone: 'slip', title: r.short, dots: r.dots, text: r.now ? `Back on track today. It was ${r.n} of ${span(r.of)}.` : (!r.n ? `Not ticked in ${span(r.of)}. ` : r.rate < 0.6 ? `Ticked on ${r.n} of ${span(r.of)}. ` : 'Not ticked the last two days. ') + (fix[r.k] || 'Give it a set time, or make it smaller.') }));
  // 3. Where the person is in the plan.
  if (g.stage === 'on' && g.left <= 1) tips.push({ tone: 'tip', title: g.left ? 'One day left' : 'Last day', text: food ? `Decide what comes next. ${g.meals === 1 ? 'Two meals a day is a gentle step down. ' : ''}Bring other foods back gradually.` : 'Decide which habits you want to keep.' });
  else if (g.stage === 'on' && food) {
    if (g.day <= 3 && g.meals === 1) tips.push({ tone: 'tip', title: 'Your meal', text: 'Stretch it over about 2 hours. Start small, then eat a full plate.' });
    if (g.keto) tips.push(g.day <= 7 ? { tone: 'tip', title: 'First week of keto', text: `Headache or tiredness is common now. Drink plenty${g.healthy ? ', and have some salted broth' : ', and ask your clinician before adding extra salt'}. Keep net carbs near 20 to 30 g.` } : { tone: 'tip', title: g.day <= 14 ? 'Second week' : 'Settled in', text: `Keep net carbs near 20 to 30 g${g.day <= 14 ? '.' : ', and rotate your meals and vegetables so you get a mix of nutrients.'}` });
    else tips.push(g.day <= 3 ? { tone: 'tip', title: 'First days', text: 'Hunger tends to come in waves and pass. Water helps.' } : { tone: 'tip', title: 'Build your plate', text: 'Protein first, then vegetables, then fats.' });
    if (g.caf === 'keep' && g.day <= 3) tips.push({ tone: 'tip', title: 'Caffeine', text: 'Have water first. It hits harder on an empty stomach.' });
  } else if (g.stage === 'on' && !g.food && g.day <= 3) tips.push({ tone: 'tip', title: 'First days', text: 'Eat and drink as you normally do. When you reach for what you set aside, pause or pray instead.' });
  if (g.stage === 'prep') tips.push({ tone: 'tip', title: 'Practice now', text: `Start on your habits before day 1.${food ? ' Your first grocery list is on the Meals tab.' : ''}` });
  // 4. What is going well.
  const good = rows.filter(r => r.of >= 3 && r.rate >= 0.85 && !slips.some(x => x.k === r.k)).sort((a, b) => b.rate - a.rate), full = good.filter(r => r.rate === 1), best = full.length ? full : good.slice(0, 1);
  if (best.length) { const l = best.slice(0, 3).map((r, i) => i ? r.short[0].toLowerCase() + r.short.slice(1) : r.short); tips.push({ tone: 'win', title: l.length < 3 ? l.join(' and ') : `${l[0]}, ${l[1]} and ${l[2]}`, dots: best[0].dots, text: full.length ? `Ticked every one of ${span(best[0].of)}. Keep the same time and place.` : `Ticked on ${best[0].n} of ${span(best[0].of)}. That's a solid habit.` }); }

  const n = rows.reduce((a, r) => a + r.n, 0), of = rows.reduce((a, r) => a + r.of, 0);
  return { tips, sub: seen.length >= 3 ? `From ${span(seen.length)}: ${n} of ${of} goals ticked` : 'These change with what you tick, once you have three days behind you.' };
}
