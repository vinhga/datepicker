import { addDays, today, weekday } from '../src/index.js';

export const now = today();
export const later = (offset: number) => addDays(now, offset);
export const week = { from: now, to: later(6) };
export const weekend = (date: string) => [0, 6].includes(weekday(date));
export const ranges = [
  { label: 'Last 7 days', value: { from: later(-6), to: now } },
  { label: 'Last 30 days', value: { from: later(-29), to: now } },
  { label: 'Next 7 days', value: week },
];
