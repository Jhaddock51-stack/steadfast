import { createElement } from 'react';
type Props = { mode: 'time' | 'date'; value: string; onChange: (v: string) => void; min?: string; label: string };
export const Pick = ({ mode, value, onChange, min, label }: Props) => createElement('input', { type: mode, value, min, 'aria-label': label, onChange: (e: { target: { value: string } }) => e.target.value && onChange(e.target.value), style: { font: 'inherit', padding: 6 } });
