import DateTimePicker from '@react-native-community/datetimepicker';
import { View } from 'react-native';
import { dayDate, hm, iso, mins } from './plan';

type Props = { mode: 'time' | 'date'; value: string; onChange: (v: string) => void; min?: string; label: string };
export function Pick({ mode, value, onChange, min, label }: Props) {
  const d = mode === 'time' ? new Date(2000, 0, 1, 0, mins(value)) : dayDate(value, 720);
  return (
    <View accessibilityLabel={label}>
      <DateTimePicker mode={mode} display="compact" value={d} minimumDate={min ? dayDate(min) : undefined} minuteInterval={mode === 'time' ? 5 : undefined}
        onChange={(_, v) => { if (v) onChange(mode === 'time' ? hm(v.getHours() * 60 + v.getMinutes()) : iso(v)); }} />
    </View>
  );
}
