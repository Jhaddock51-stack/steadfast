import { AccessoryWidgetBackground, Button, Gauge, HStack, Image, ProgressView, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import { accessibilityLabel, activityBackgroundTint, buttonStyle, containerBackground, font, foregroundStyle, frame, gaugeStyle, labelsHidden, lineLimit, minimumScaleFactor, monospacedDigit, multilineTextAlignment, offset, padding, scaleEffect, strikethrough, tint, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity, createWidget, type LiveActivityEnvironment, type WidgetEnvironment } from 'expo-widgets';
import type { ChecklistProps, CountdownProps, LiveProps, PassageProps, UrgeProps } from './plan';

// A widget runs apart from the app: everything it needs stands inside its function or comes in as props.
// Inside a widget, Expo drops a Gauge's own labels without a word, so what belongs in a ring is laid over it in a ZStack.

const CountdownView = (p: CountdownProps, env: WidgetEnvironment) => {
  'widget';
  const f = env.widgetFamily, white = '#FFFFFF', soft = '#FFFFFFD9';
  const ground = p.phase === 'eat' ? p.warm || '#C9371C' : p.main || '#1D46E8';
  const live = p.end > 0;
  const time = (size: number) => live
    ? <Text timerInterval={{ lower: new Date(p.from), upper: new Date(p.end) }} countsDown modifiers={[font({ size, weight: 'heavy' }), monospacedDigit(), lineLimit(1), minimumScaleFactor(0.6), multilineTextAlignment('leading'), foregroundStyle(white)]} />
    : <Text modifiers={[font({ size, weight: 'heavy' }), lineLimit(1), minimumScaleFactor(0.6), foregroundStyle(white)]}>{p.big}</Text>;
  const inRing = p.phase === 'prep' || p.phase === 'none' ? '' : String(p.day);

  if (f === 'accessoryInline') return <Text modifiers={[containerBackground('#00000000', 'widget')]}>{p.phase === 'fast' || p.phase === 'eat' ? `Day ${p.day}: ${p.phase === 'eat' ? 'eat u' + p.line.slice(1) : 'eat at ' + p.line.split(' to ')[0]}` : p.label + ' ' + p.big}</Text>;
  // The countdown is an open dial with a marker that travels to the end. The checklist is a closed ring that fills up, so the two never look alike.
  if (f === 'accessoryCircular') return (
    <ZStack modifiers={[containerBackground('#00000000', 'widget'), widgetURL('steadfast://today'), accessibilityLabel(live ? `${p.label}. ${p.line}` : `${p.label} ${p.big}`)]}>
      <Gauge value={p.part} modifiers={[gaugeStyle('circular')]} />
      {live && !p.short
        ? <Text timerInterval={{ lower: new Date(p.from), upper: new Date(p.end) }} countsDown modifiers={[font({ size: 14, weight: 'bold' }), monospacedDigit(), lineLimit(1), minimumScaleFactor(0.6), multilineTextAlignment('center'), frame({ width: 44 })]} />
        : <Text modifiers={[font({ size: (p.short || '').length > 3 ? 15 : 20, weight: 'bold' }), lineLimit(1), minimumScaleFactor(0.6), frame({ width: 44 })]}>{p.short || ' '}</Text>}
      <Image systemName={(p.icon || 'calendar') as 'calendar'} size={12} modifiers={[offset({ y: 23 })]} />
    </ZStack>
  );
  if (f === 'accessoryRectangular') return (
    <VStack alignment="leading" spacing={1} modifiers={[containerBackground('#00000000', 'widget'), widgetURL('steadfast://today')]}>
      <Text modifiers={[font({ size: 14, weight: 'semibold' }), lineLimit(1)]}>{p.label}</Text>
      {live ? <Text timerInterval={{ lower: new Date(p.from), upper: new Date(p.end) }} countsDown modifiers={[font({ size: 20, weight: 'bold' }), monospacedDigit(), lineLimit(1)]} /> : <Text modifiers={[font({ size: 20, weight: 'bold' }), lineLimit(1)]}>{p.big}</Text>}
      <Text modifiers={[font({ size: 13 }), lineLimit(1), minimumScaleFactor(0.7)]}>{p.meal || p.line}</Text>
    </VStack>
  );
  const ring = (scale: number, size: number) => (
    <ZStack modifiers={[frame({ width: size, height: size }), accessibilityLabel(inRing ? `Day ${p.day} of ${p.total}` : p.label)]}>
      <Gauge value={p.part} modifiers={[gaugeStyle('circularCapacity'), tint(white), scaleEffect(scale)]} />
      {inRing ? <VStack spacing={0}>
        {p.total ? <Text modifiers={[font({ size: size / 6, weight: 'semibold' }), foregroundStyle(soft)]}>Day</Text> : null}
        <Text modifiers={[font({ size: size / 3, weight: 'heavy' }), foregroundStyle(white), lineLimit(1), minimumScaleFactor(0.6)]}>{inRing}</Text>
      </VStack> : null}
    </ZStack>
  );
  if (f === 'systemSmall') return (
    <VStack alignment="leading" spacing={2} modifiers={[containerBackground(ground, 'widget'), widgetURL('steadfast://today')]}>
      {ring(0.95, 56)}
      <Spacer />
      <Text modifiers={[font({ size: 14, weight: 'medium' }), foregroundStyle(soft), lineLimit(1)]}>{p.label}</Text>
      {time(27)}
    </VStack>
  );
  return (
    <HStack spacing={20} modifiers={[containerBackground(ground, 'widget'), widgetURL('steadfast://today')]}>
      {ring(1.75, 104)}
      <VStack alignment="leading" spacing={3}>
        <Text modifiers={[font({ size: 15, weight: 'medium' }), foregroundStyle(soft), lineLimit(1)]}>{p.label}</Text>
        {time(32)}
        <Text modifiers={[font({ size: 14 }), foregroundStyle(soft), lineLimit(1), minimumScaleFactor(0.8)]}>{p.line}</Text>
        {p.meal ? <Text modifiers={[font({ size: 15, weight: 'bold' }), foregroundStyle(white), lineLimit(2)]}>{p.meal}</Text> : null}
      </VStack>
      <Spacer />
    </HStack>
  );
};

const ChecklistView = (p: ChecklistProps, env: WidgetEnvironment) => {
  'widget';
  const large = env.widgetFamily === 'systemLarge', max = large ? 9 : 8, tight = !large && p.items.length > 6, dark = env.colorScheme === 'dark';
  const ink = dark ? '#F4F5F8' : '#11131A', dim = dark ? '#A9AEBC' : '#565B69', accent = dark ? p.dark || '#8FA6FF' : p.light || '#1D46E8';
  const items = p.items.slice(0, max), left = p.items.filter(x => !p.done[x.k]).length;
  // Lock Screen: the count, and what is left. Ticking stays on the Home Screen.
  const f = env.widgetFamily, all = p.items.length, done = all - left, count = all ? `${done} of ${all}` : '';
  if (f === 'accessoryInline') return <Text modifiers={[containerBackground('#00000000', 'widget')]}>{all ? `${count} done` : p.title}</Text>;
  if (f === 'accessoryCircular') return (
    <ZStack modifiers={[containerBackground('#00000000', 'widget'), widgetURL('steadfast://today'), accessibilityLabel(all ? `${count} done` : p.title)]}>
      <Gauge value={all ? done / all : 0} modifiers={[gaugeStyle('circularCapacity')]} />
      {all && !left ? <Image systemName="checkmark" size={24} /> : <VStack spacing={1}>
        <Image systemName="checkmark" size={11} />
        {all ? <Text modifiers={[font({ size: 17, weight: 'bold' }), lineLimit(1), minimumScaleFactor(0.6)]}>{`${done}/${all}`}</Text> : null}
      </VStack>}
    </ZStack>
  );
  if (f === 'accessoryRectangular') return (
    <VStack alignment="leading" spacing={1} modifiers={[containerBackground('#00000000', 'widget'), widgetURL('steadfast://today')]}>
      <Text modifiers={[font({ size: 14, weight: 'semibold' }), lineLimit(1), minimumScaleFactor(0.7)]}>{all ? 'Today' : 'Take Up Daily'}</Text>
      <Text modifiers={[font({ size: 20, weight: 'bold' }), lineLimit(1), minimumScaleFactor(0.6)]}>{all ? count : p.title}</Text>
      {all ? <Text modifiers={[font({ size: 13 }), lineLimit(1), minimumScaleFactor(0.8)]}>{left ? 'Next: ' + p.items.filter(x => !p.done[x.k])[0].n : 'All done'}</Text> : null}
    </VStack>
  );
  const row = (x: { k: string; n: string }) => (
    <Button key={x.k} target={x.k} onPress={() => ({ done: { ...p.done, [x.k]: !p.done[x.k] } })} modifiers={[buttonStyle('plain'), accessibilityLabel(x.n + (p.done[x.k] ? ', done' : ', not done'))]}>
      <HStack spacing={8} modifiers={[frame({ height: large ? 30 : tight ? 25 : 31 })]}>
        <Image systemName={p.done[x.k] ? 'checkmark.circle.fill' : 'circle'} size={tight ? 19 : 21} color={p.done[x.k] ? accent : dim} />
        <Text modifiers={[font({ size: tight ? 15 : 16, weight: 'semibold' }), foregroundStyle(p.done[x.k] ? dim : ink), strikethrough({ isActive: !!p.done[x.k], pattern: 'solid' }), lineLimit(1), minimumScaleFactor(0.75)]}>{x.n}</Text>
        <Spacer />
      </HStack>
    </Button>
  );
  const half = Math.ceil(items.length / 2);
  return (
    <VStack alignment="leading" spacing={large ? 6 : tight ? 2 : 4} modifiers={[containerBackground(dark ? '#101217' : '#FFFFFF', 'widget'), widgetURL('steadfast://today')]}>
      <HStack>
        <Text modifiers={[font({ size: 16, weight: 'heavy' }), foregroundStyle(accent), lineLimit(1)]}>{p.title}</Text>
        <Spacer />
        {p.items.length ? <Text modifiers={[font({ size: 14, weight: 'medium' }), foregroundStyle(dim)]}>{left ? left + ' left' : 'All done'}</Text> : null}
      </HStack>
      {large ? items.map(row) : (
        <HStack alignment="top" spacing={14}>
          <VStack alignment="leading" spacing={0}>{items.slice(0, half).map(row)}</VStack>
          <VStack alignment="leading" spacing={0}>{items.slice(half).map(row)}</VStack>
        </HStack>
      )}
      <Spacer />
    </VStack>
  );
};

const PassageView = (p: PassageProps, env: WidgetEnvironment) => {
  'widget';
  const f = env.widgetFamily, white = '#FFFFFF', soft = '#FFFFFFD9';
  if (f === 'accessoryInline') return <Text modifiers={[containerBackground('#00000000', 'widget')]}>{p.ref}</Text>;
  if (f === 'accessoryRectangular') return (
    <VStack alignment="leading" spacing={1} modifiers={[containerBackground('#00000000', 'widget'), widgetURL('steadfast://today')]}>
      {p.pray ? null : <Text modifiers={[font({ size: 14, weight: 'semibold' }), lineLimit(1)]}>{p.label}</Text>}
      <Text modifiers={[font({ size: p.pray ? 16 : 20, weight: 'bold' }), lineLimit(1), minimumScaleFactor(0.7)]}>{p.ref}</Text>
      {p.pray ? <Text modifiers={[font({ size: 13 }), lineLimit(2), minimumScaleFactor(0.75), multilineTextAlignment('leading')]}>{p.pray}</Text> : null}
    </VStack>
  );
  const small = f === 'systemSmall';
  return (
    <VStack alignment="leading" spacing={small ? 3 : 5} modifiers={[containerBackground(p.main || '#1D46E8', 'widget'), widgetURL('steadfast://today')]}>
      <Text modifiers={[font({ size: 14, weight: 'medium' }), foregroundStyle(soft), lineLimit(1)]}>{p.label}</Text>
      <Text modifiers={[font({ size: small ? 19 : 24, weight: 'heavy' }), foregroundStyle(white), lineLimit(small ? 2 : 1), minimumScaleFactor(0.7)]}>{p.ref}</Text>
      {!small && p.say ? <Text modifiers={[font({ size: 14 }), foregroundStyle(soft), lineLimit(2), minimumScaleFactor(0.85), multilineTextAlignment('leading')]}>{p.say}</Text> : null}
      <Spacer />
      {p.pray ? <Text modifiers={[font({ size: small ? 13 : 15, weight: 'semibold' }), foregroundStyle(white), lineLimit(small ? 4 : 2), minimumScaleFactor(0.75), multilineTextAlignment('leading')]}>{p.pray}</Text> : null}
    </VStack>
  );
};

// A button and nothing else: tapping it opens the app on one person to pray for. No name is shown here, because others can see a Home Screen.
const UrgeView = (p: UrgeProps, env: WidgetEnvironment) => {
  'widget';
  const f = env.widgetFamily, white = '#FFFFFF', link = widgetURL('steadfast://hungry');
  if (f === 'accessoryInline') return <Text modifiers={[containerBackground('#00000000', 'widget'), link]}>{p.big}</Text>;
  if (f === 'accessoryCircular') return <ZStack modifiers={[containerBackground('#00000000', 'widget'), link, accessibilityLabel(p.big)]}><AccessoryWidgetBackground /><Text modifiers={[font({ size: 15, weight: 'bold' }), lineLimit(1), minimumScaleFactor(0.7)]}>Pray</Text></ZStack>;
  if (f === 'accessoryRectangular') return (
    <VStack alignment="leading" spacing={1} modifiers={[containerBackground('#00000000', 'widget'), link]}>
      <Text modifiers={[font({ size: 20, weight: 'bold' }), lineLimit(1), minimumScaleFactor(0.7)]}>{p.big}</Text>
      <Text modifiers={[font({ size: 13 }), lineLimit(1), minimumScaleFactor(0.8)]}>{p.line}</Text>
    </VStack>
  );
  return (
    <VStack alignment="leading" spacing={4} modifiers={[containerBackground(p.main || '#1D46E8', 'widget'), link]}>
      <Spacer />
      <Text modifiers={[font({ size: 26, weight: 'heavy' }), foregroundStyle(white), lineLimit(2), minimumScaleFactor(0.7), multilineTextAlignment('leading')]}>{p.big}</Text>
      <Text modifiers={[font({ size: 14, weight: 'medium' }), foregroundStyle('#FFFFFFD9'), lineLimit(2), minimumScaleFactor(0.85), multilineTextAlignment('leading')]}>{p.line}</Text>
    </VStack>
  );
};
export const Urge = createWidget<UrgeProps>('Urge', UrgeView, { big: 'I’m hungry', line: 'Tap to pray for someone' });

// The running fast on the Lock Screen and in the Dynamic Island. iOS keeps the clock going by itself, and isStale says that the time is up.
const LiveView = (p: LiveProps, env: LiveActivityEnvironment) => {
  'widget';
  const white = '#FFFFFF', soft = '#FFFFFFD9', eat = p.phase === 'eat', over = !!env.isStale, hue = eat ? '#FF9A86' : '#8FA6FF', from = new Date(p.from), end = new Date(p.end);
  const time = (size: number, color: string, width?: number) => <Text timerInterval={{ lower: from, upper: end }} countsDown modifiers={[font({ size, weight: 'heavy' }), monospacedDigit(), lineLimit(1), minimumScaleFactor(0.6), foregroundStyle(color), ...(width ? [frame({ width })] : [])]} />;
  const bar = (color: string) => <ProgressView timerInterval={{ lower: from, upper: end }} countsDown={false} modifiers={[tint(color), labelsHidden()]} />;
  return {
    banner: (
      <VStack alignment="leading" spacing={5} modifiers={[padding({ all: 16 }), activityBackgroundTint(eat ? p.warm : p.main), widgetURL('steadfast://today')]}>
        <HStack>
          <Text modifiers={[font({ size: 15, weight: 'medium' }), foregroundStyle(soft), lineLimit(1)]}>{over ? p.over : p.label}</Text>
          <Spacer />
          <Text modifiers={[font({ size: 15, weight: 'medium' }), foregroundStyle(soft), lineLimit(1)]}>{p.day}</Text>
        </HStack>
        {over ? <Text modifiers={[font({ size: 30, weight: 'heavy' }), foregroundStyle(white), lineLimit(1), minimumScaleFactor(0.6)]}>{p.line}</Text> : time(36, white)}
        {over ? null : bar(white)}
        <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle(white), lineLimit(1), minimumScaleFactor(0.8)]}>{p.meal || p.line}</Text>
      </VStack>
    ),
    compactLeading: <Image systemName={eat ? 'fork.knife' : 'sunset.fill'} color={hue} size={15} />,
    compactTrailing: over ? <Text modifiers={[font({ size: 14, weight: 'bold' }), foregroundStyle(hue)]}>{eat ? 'Closed' : 'Eat'}</Text> : time(14, hue, 56),
    minimal: <Image systemName={eat ? 'fork.knife' : 'sunset.fill'} color={hue} size={14} />,
    expandedLeading: <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle(hue), lineLimit(1)]}>{over ? p.over : p.label}</Text>,
    expandedTrailing: <Text modifiers={[font({ size: 15, weight: 'medium' }), foregroundStyle(soft), lineLimit(1)]}>{p.day}</Text>,
    expandedBottom: (
      <VStack alignment="leading" spacing={5}>
        {over ? null : time(32, white)}
        {over ? null : bar(hue)}
        <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle(white), lineLimit(1), minimumScaleFactor(0.8)]}>{p.meal || p.line}</Text>
      </VStack>
    ),
  };
};

export const LiveFast = createLiveActivity<LiveProps>('LiveFast', LiveView);
export const Countdown = createWidget<CountdownProps>('Countdown', CountdownView, { phase: 'none', label: 'Take Up Daily', big: 'Set up', from: 0, end: 0, part: 0, line: 'Open the app to plan a fast', meal: '', day: 0, total: 0 });
export const Checklist = createWidget<ChecklistProps>('Checklist', ChecklistView, { day: '', title: 'Set up your plan in Take Up Daily', items: [], done: {}, base: {} });
export const Passage = createWidget<PassageProps>('Passage', PassageView, { label: 'Take Up Daily', ref: 'Open the app', say: '', pray: '' });
