import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { tap } from './phone';

export const useTheme = () => useColorScheme() === 'dark'
  ? { bg: '#101217', card: '#1B1E26', ink: '#F4F5F8', dim: '#A9AEBC', line: '#30343F', on: '#8FA6FF', note: '#1C2750', l1: '#26356F', l2: '#3450BD', l2ink: '#FFFFFF', done: '#1D5A36', doneInk: '#D5F7E1' }
  : { bg: '#FFFFFF', card: '#F3F4F7', ink: '#11131A', dim: '#565B69', line: '#DCDFE6', on: '#1D46E8', note: '#E8EDFF', l1: '#CBD5FF', l2: '#8EA4FF', l2ink: '#11131A', done: '#BFEBCD', doneInk: '#0B4A26' };
export const BLUE = '#1D46E8', CORAL = '#C9371C';

const SIZE = { h1: { fontSize: 30, lineHeight: 34, fontWeight: '800', letterSpacing: -0.5 }, h2: { fontSize: 21, lineHeight: 26, fontWeight: '800' }, b: { fontSize: 16, lineHeight: 22, fontWeight: '700' }, p: { fontSize: 16, lineHeight: 23 }, s: { fontSize: 14, lineHeight: 20 } } as const;
export function T({ v = 'p', dim, color, style, children, ...rest }: { v?: keyof typeof SIZE; dim?: boolean; color?: string; style?: StyleProp<TextStyle>; children: ReactNode; numberOfLines?: number; accessibilityLiveRegion?: 'polite' }) {
  const c = useTheme();
  return <Text accessibilityRole={v === 'h1' || v === 'h2' ? 'header' : undefined} maxFontSizeMultiplier={1.6} style={[SIZE[v], { color: color ?? (dim ? c.dim : c.ink) }, style]} {...rest}>{children}</Text>;
}
export function Btn({ label, onPress, quiet, disabled, style }: { label: string; onPress: () => void; quiet?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [st.btn, { backgroundColor: quiet ? c.card : BLUE, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 }, style]}>
      <Text maxFontSizeMultiplier={1.4} style={{ fontSize: 16, fontWeight: quiet ? '600' : '800', color: quiet ? c.ink : '#FFF' }}>{label}</Text>
    </Pressable>
  );
}
export function Tick({ on }: { on: boolean }) {
  const c = useTheme();
  return (
    <Svg width={28} height={28} viewBox="0 0 28 28">
      <Circle cx={14} cy={14} r={12} fill={on ? BLUE : 'none'} stroke={on ? BLUE : c.dim} strokeWidth={2} />
      {on ? <Path d="M8.5 14.5l4 4 7.5-8.5" stroke="#FFF" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
    </Svg>
  );
}
export function Option({ on, title, sub, disabled, onPress }: { on: boolean; title: string; sub?: string; disabled?: boolean; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on, disabled: !!disabled }} disabled={disabled} onPress={() => { tap(); onPress(); }} style={[st.opt, { backgroundColor: c.card, borderColor: on ? c.on : c.card, opacity: disabled ? 0.45 : 1 }]}>
      <View style={{ flex: 1 }}><T v="b">{title}</T>{sub ? <T v="s" dim>{sub}</T> : null}</View><Tick on={on} />
    </Pressable>
  );
}
export function Chip({ on, label, onPress }: { on: boolean; label: string; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { tap(); onPress(); }} style={[st.chip, { backgroundColor: on ? BLUE : c.card }]}>
      <Text maxFontSizeMultiplier={1.4} style={{ fontSize: 16, fontWeight: '600', color: on ? '#FFF' : c.ink }}>{label}</Text>
    </Pressable>
  );
}
export function Row({ on, label, onPress }: { on: boolean; label: string; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: on }} onPress={() => { tap(); onPress(); }} style={[st.row, { borderColor: c.line }]}>
      <Tick on={on} /><T v="b" dim={on} style={{ flex: 1, fontWeight: '600' }}>{label}</T>
    </Pressable>
  );
}
export function Note({ children }: { children: ReactNode }) { const c = useTheme(); return <View style={[st.note, { backgroundColor: c.note }]}>{typeof children === 'string' ? <T style={{ fontSize: 15 }}>{children}</T> : children}</View>; }
export function Ring({ part, big, label, size = 270 }: { part: number; big: string; label: string; size?: number }) {
  const r = 88, C = 2 * Math.PI * r;
  return (
    <View accessible accessibilityLabel={`${big} ${label}`} style={{ width: size, height: size, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 200 200" style={StyleSheet.absoluteFill}>
        <Circle cx={100} cy={100} r={r} stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={16} fill="none" />
        <Circle cx={100} cy={100} r={r} stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" fill="none" strokeDasharray={`${Math.min(1, Math.max(0.004, part)) * C} ${C}`} transform="rotate(-90 100 100)" />
      </Svg>
      <Text allowFontScaling={false} adjustsFontSizeToFit numberOfLines={1} style={{ width: size * 0.76, textAlign: 'center', color: '#FFF', fontSize: 46, fontWeight: '800', letterSpacing: -1, fontVariant: ['tabular-nums'] }}>{big}</Text>
      <Text allowFontScaling={false} style={{ width: size * 0.6, textAlign: 'center', color: '#FFF', fontSize: 16 }}>{label}</Text>
    </View>
  );
}
export const st = StyleSheet.create({
  btn: { minHeight: 52, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 2, paddingHorizontal: 16, paddingVertical: 13, minHeight: 60 },
  chip: { borderRadius: 99, paddingHorizontal: 17, paddingVertical: 11, minHeight: 44 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 },
  note: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, marginVertical: 14, gap: 6 },
  card: { borderRadius: 18, paddingHorizontal: 18, paddingVertical: 15, marginBottom: 12, gap: 5 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});
