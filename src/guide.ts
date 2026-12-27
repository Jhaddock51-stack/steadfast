// Guidelines for one day, in two parts: practical tips for this point in the fast, and one tip for the discipline that needs it most.
// The day of the plan leads. The ticks of the last 7 days only choose the discipline, and raise a flag when someone eats too little. The web version embeds this same file.
// everyday: no fast, just habits. walks: fine to suggest an easy walk.
export type GuideIn = {
  last7: string[]; today: string; day: number; days: number; stage: 'prep' | 'on' | 'done'; start: string; // day: 1 on the first day, 0 the day before
  everyday: boolean; walks: boolean; food: boolean; hold: boolean; keto: boolean; meals: number; widest: boolean; healthy: boolean; caf: string; cut: string; open: string; metric: boolean; // healthy: no condition was named in setup
  habits: { k: string; short: string }[]; log: Record<string, { h?: Record<string, boolean>; stop?: boolean }>; waiting?: { n: string; days: number } | null; nextRead?: string; due?: (k: string, d: string) => boolean; daniel?: boolean }; // due: does it fall on that day
export type Guide = { when: string; care: string; fast: string[]; discipline: { title: string; text: string } | null };

export function guide(g: GuideIn): Guide {
  const until = 1 - g.day, left = g.days - g.day, food = g.food && !g.hold, one = g.meals === 1, turn = (l: string[], n = 0) => l[(((g.day + n) % l.length) + l.length) % l.length];
  const carbs = 'Keep net carbs near 20 to 30 g.', broth = g.healthy ? 'Headache or tiredness is common this week. Fluids and some salted broth often help.' : 'Headache or tiredness is common this week. Drink fluids, and ask your clinician before adding extra salt.';
  const water = 'Drink water all day, more if you train or work hard.', plate = 'Protein first, then vegetables, then fats.';
  let fast: string[] = [];

  if (g.everyday) { const l = ['Do the one you’re most likely to skip first.', 'Missed yesterday? Just pick it up today.', 'Attach a new habit to one you already have.', 'If one keeps slipping, make it smaller.', 'Do them in the same order each day, so there’s less to decide.', 'Set out what you need the night before.', 'Three or four you’ll really do beat eight you won’t.']; fast = [turn(l), turn(l, 3)]; }
  else if (g.hold) fast = ['Eat regular meals. Your fast is on hold.'];
  else if (!food) fast = g.stage === 'prep' ? ['Make what you’re setting aside harder to reach, like taking it off your Home Screen.', 'Tell one person what you’re doing, so they can ask how it’s going.', 'Decide what you’ll do with the time instead.']
    : left <= 2 ? ['Decide what you’ll let back in, and how much.', 'Pick one habit to keep when this ends.']
    : g.day <= 3 ? ['When you reach for what you set aside, pause or pray instead.', 'The first few days are often the hardest. A missed day is only a missed day.']
    : [turn(['When you reach for what you set aside, pause or pray instead.', 'Notice what time of day pulls at you most, and plan something for it.', 'Tell someone how it’s going.']), turn(['A missed day is only a missed day. Pick it up tomorrow.', 'Use a little of the time for something you’ve put off.'])];
  else if (g.stage === 'prep') {
    if (until >= 10) fast = [g.keto ? 'Eat normally, but cut out sugary drinks.' : 'Eat normally for now.', 'Look through your first week on the Meals tab, and swap anything you won’t eat.', ...(g.caf === 'taper' ? ['Start cutting caffeine now, by about a quarter every two or three days, so the headache isn’t in week one.'] : g.caf === 'keep' ? [`Practice finishing your caffeine by ${g.cut}.`] : ['Check your calendar for dinners or events during the fast, and plan around them.'])];
    else if (until >= 6) fast = [g.keto ? 'Cut back on sweets and snacks, so the drop to low carb is smaller.' : 'Cut back on late snacks.', `Start having dinner around ${g.open}, when your eating window will open.`, one ? 'Decide what you’ll do with your lunch break during the fast.' : 'Plan your meal times around work and family.'];
    else if (until >= 3) fast = [g.keto ? 'Drop bread, pasta, rice, potatoes and sweets.' : 'Stop snacking after dinner.', 'Shop for your first week. The list is on the Meals tab.', 'Keep eating at least two full meals a day. The fast hasn’t started yet.'];
    else if (until === 2) fast = [g.keto ? carbs : 'Skip late snacks tonight.', g.healthy && g.keto ? 'Have broth and plenty of water in the house.' : 'Have what you need for the first two meals in the house.', 'Drink plenty of water today and tomorrow.'];
    else fast = ['Eat normal, full meals today. There’s no need to stuff yourself to get ahead.', 'Get tomorrow’s meal ready, so you aren’t deciding when you’re hungry.', 'Get to bed on time tonight.'];
  } else if (g.day === 1) fast = [one ? 'Stretch your meal over about 2 hours. Start small, then eat a full plate.' : 'Eat real meals in your window, not just snacks.', plate, ...(g.caf === 'keep' ? ['Have water before your caffeine. It hits harder on an empty stomach.'] : []), 'Hunger comes in waves and usually passes. Have some water when it does.'];
  else if (left === 0) fast = ['Eat your normal plate tonight, not a feast. Your stomach will thank you.', one ? 'Two meals a day is a gentle step down from here.' : 'Widen your eating window a little at a time.', 'Bring other foods back gradually over a few days.'];
  else if (left <= 2) fast = [`${left === 1 ? 'One day' : 'Two days'} left. Decide what comes next: ${one ? 'two meals a day is a gentle step down' : 'a wider window, or keeping what works'}.`, g.keto ? 'If you’ll stay keto, ask your doctor about routine blood work, including cholesterol.' : 'Plan your first few days after the fast, so you don’t drift.', turn([plate, water])];
  else if (g.day <= 5) fast = [g.keto ? broth : turn(['Hunger comes in waves and usually passes. Have some water when it does.', 'If you feel faint or shaky, eat. That’s not failing.']), turn(['Go easy on hard workouts this week.', 'Stand up slowly. If you feel lightheaded and it doesn’t pass, eat.', 'Keep busy in the hour before you eat. It’s often the longest one.']), g.keto ? carbs : plate, ...(g.caf === 'taper' ? ['Cut caffeine by about a quarter every two or three days.'] : [])];
  else fast = [g.day <= 14 ? turn(['Finish your whole portion. Eating too little catches up with you around now.', 'Swap in a meal you haven’t had yet.', 'Cook double tonight, so tomorrow is easy.']) : turn(['Swap in a meal or a vegetable you haven’t had this week.', `After the first week, losing more than about ${g.metric ? '1 kg' : '2 pounds'} a week is a sign to eat more.`, 'Finish your whole portion. Your body still needs a full day of food.']),
    turn([g.keto ? carbs : plate, water, g.keto ? 'If you’re constipated, more water, greens and an easy walk often help.' : 'Add an extra vegetable tonight.', 'Short sleep makes hunger worse. Protect your bedtime.']), turn(['If everyone else is eating, join them with water or tea. You don’t have to explain.', 'Eat slowly. It takes a while to feel full.', 'If you feel faint or shaky, eat. That’s not failing.'])];

  if (g.daniel && food && g.stage === 'on' && left > 0) fast = [turn(['Fill half your plate with vegetables, then beans or whole grains.', 'Read labels. Sugar, honey and white flour turn up in sauces and canned foods.', 'Cook a pot of beans and one of brown rice, and build meals from them.', 'Keep nuts and fruit where you can reach them.']), ...fast.slice(1).filter(x => !/protein first/i.test(x))];

  // The ticks. An empty day may be a forgotten tick, so nothing here scolds.
  const used = (d: string) => Object.values(g.log[d]?.h || {}).some(Boolean) || !!g.log[d]?.stop, first = Object.keys(g.log).filter(d => d < g.today && used(d)).sort()[0], seen = first ? g.last7.filter(d => d >= first) : [];
  const inPlan = seen.filter(d => d >= g.start), early = inPlan.filter(d => g.log[d]?.stop).length, noMeal = inPlan.filter(d => !g.log[d]?.h?.ate).length;
  let care = '';
  if (food && g.stage === 'on') {
    if (early >= 2) care = `You’ve needed to eat early ${early} times this week, and that was the right call. ${g.widest ? 'Talk with a doctor before you go on.' : 'A wider eating window may suit you better. You can change it on the Plan tab.'}${g.healthy || g.widest ? '' : ' Tell your clinician too.'}`;
    else if (noMeal >= 2 && !g.log[g.today]?.h?.ate) care = `${one ? 'Your one meal has to cover the whole day' : 'Full meals matter more than usual right now'}, and it hasn’t been ticked on ${noMeal} days this week. Eat a full plate today.${one && noMeal >= 4 ? ' If that’s too much at once, switch to two meals on the Plan tab.' : ''}`;
  }

  const eat = food, tips: Record<string, string[]> = {
    pray: [...(eat && one ? ['Pray during the time you’d normally eat lunch.', 'Let each hunger pang be a cue for a short prayer.'] : []), 'Pray before you open your phone in the morning.', 'Pick one person from your list and pray just for them.', 'Pray on your drive. You already have the time.'],
    read: ['One chapter is enough. Read it slowly.', ...(eat ? ['Read while you wait for your eating window to open.'] : []), 'Read before you turn on a screen tonight.', 'Write down one line that stands out.'],
    water: ['Fill a bottle when you get up and keep it in sight.', 'Have a glass at each time you’d normally take a break.', 'Drink one full glass before you leave the house.'],
    walk: ['Ten easy minutes counts.', 'Go right after work, before you sit down.', 'Walk while you make a phone call.'],
    journal: ['One sentence under Reflection is enough.', 'Write down what was hardest today, and what helped.', 'Write down one thing you’re thankful for.'],
    sleep: ['Pick a time to put the phone down, and set an alarm for it.', 'Get tomorrow’s things ready early, so bedtime isn’t rushed.'],
    caf: g.caf === 'taper' ? ['Follow today’s smaller amount. If it feels rough, hold steady for a few more days.'] : [`Have your last one early enough to finish by ${g.cut}.`, 'Switch to water once your caffeine is done.'],
    verse: ['Say it out loud. It sticks faster than reading.', 'Go over it while you brush your teeth or drive.', 'Learn one phrase at a time, then join them up.'],
    quiet: ['Set a timer for five minutes, so you don’t watch the clock.', 'Leave your phone in another room.', 'Start by breathing slowly. You don’t have to fill the silence.'],
    thanks: ['Name one from today that you’d usually miss.', 'Say them out loud at dinner.', 'Thank one of the people on your list.'],
    worship: ['Set out what you need the night before.', 'Go in asking who you could encourage.'],
    group: ['Send a message now, so it’s on the calendar.', 'Ask one real question, and listen to the answer.'],
    serve: ['Small counts. Ask one person what would help today.', 'Do one thing nobody will notice.'],
    offer: ['Decide the amount before the moment comes.', 'Time and attention count too.'],
    sabbath: ['Finish what you can the day before.', 'Pick one thing you won’t do today, and one you’ll enjoy.', 'Leave work messages for tomorrow.'],
    give: ['Decide now what you’ll do when the urge comes.', 'Put your phone in another room for an hour.'] };
  // Food fasts that are on hold, and fasts without food, never push exercise. Eating has its own line above.
  const rows = g.habits.map((h, i) => { const ds = (h.k === 'give' ? inPlan : seen).filter(d => !g.due || g.due(h.k, d)), n = ds.filter(d => g.log[d]?.h?.[h.k]).length; return { ...h, i, n, of: ds.length, rate: ds.length >= 3 ? n / ds.length : 1, now: !!g.log[g.today]?.h?.[h.k] }; }).filter(h => h.k !== 'ate' && (g.walks || h.k !== 'walk'));
  const open = rows.filter(r => !r.now), low = Math.min(...open.map(r => r.rate)), tied = open.filter(r => r.rate === low), r = tied.length ? tied[((g.day % tied.length) + tied.length) % tied.length] : null;
  let discipline: Guide['discipline'] = null;
  if (r) {
    const slipped = r.of >= 3 && r.rate < 0.6, own = r.k === 'pray' && g.waiting ? `It’s been ${g.waiting.days} days since you prayed for ${g.waiting.n}.` : r.k === 'read' && g.nextRead && g.day % 2 ? `${g.nextRead} is next.` : '';
    discipline = { title: r.short, text: `${slipped ? 'This one has slipped a bit this week. ' : ''}${own || turn(tips[r.k] || ['Give it a set time today.', 'Make it small enough that you can’t skip it.', 'Do it right after something you already do every day.'])}` };
  } else if (rows.length) discipline = { title: 'All done for today', text: turn(['Everything is ticked. Same again tomorrow.', 'Everything is ticked. Add a line under Reflection about how today went.']) };

  return { when: g.everyday ? 'Everyday' : g.stage === 'prep' ? `${until} ${until === 1 ? 'day' : 'days'} to go` : left === 0 ? 'Last day' : `Day ${g.day} of ${g.days}`, care, fast, discipline };
}
