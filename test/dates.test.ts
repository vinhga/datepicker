import { expect, test } from 'vitest';
import { isDate, addDays, addMonths, daysBetween, weekday, today } from '../src/index.js';
import { weeksFor, monthNumber } from '../src/dates.js';

test('validates ISO calendar dates without Date normalization', () => {
  for (const date of ['2024-02-29', '2000-02-29', '0001-01-01', '9999-12-31']) expect(isDate(date)).toBe(true);
  for (const date of [
    '1900-02-29',
    '2023-02-29',
    '2024-02-30',
    '2024-2-2',
    '0000-01-01',
    '2023-00-01',
    '2023-13-05',
    '12/10/2025',
    null,
  ])
    expect(isDate(date)).toBe(false);
  expect(() => addDays('2024-02-30', 1)).toThrow(RangeError);
});
test('uses Gregorian months and clamps the day at the end of a month', () => {
  expect(addMonths('2024-01-31', 1)).toBe('2024-02-29');
  expect(addMonths('2024-02-29', 12)).toBe('2025-02-28');
  expect(addMonths('2025-01-31', -1)).toBe('2024-12-31');
  expect(() => addMonths('9999-12-01', 1)).toThrow();
});
test('counts calendar days across daylight saving boundaries', () => {
  expect(daysBetween('2025-03-08', '2025-03-10')).toBe(2);
  expect(addDays('2025-11-03', -2)).toBe('2025-11-01');
  expect(today(new Date(2026, 0, 1, 0, 15))).toBe('2026-01-01');
  expect(weekday('2024-02-29')).toBe(4);
});
test('places every date in its weekday column for every week start', () => {
  for (const date of ['0001-01-01', '2024-02-01', '2026-12-01', '9999-12-01']) {
    for (let offset = 0; offset < 7; offset++) {
      const days = weeksFor(monthNumber(date), offset).flat();
      expect(days.indexOf(date)).toBe((weekday(date) - offset + 7) % 7);
      expect(days.filter(Boolean)).toHaveLength(date === '2024-02-01' ? 29 : 31);
    }
  }
});
