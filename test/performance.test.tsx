import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { DatePicker, DateRangePicker } from '../src/index.js';
import { button, day, feb } from './helpers.js';

test('closed calendars do not build any days and stable pickers skip parent renders', async () => {
  const renderDay = vi.fn((d: string) => d);
  const renderValue = vi.fn((d: string) => d);
  function List() {
    const [n, set] = useState(0);
    return (
      <>
        <button onClick={() => set(n + 1)}>Update {n}</button>
        {Array.from({ length: 100 }, (_, i) => (
          <DatePicker key={i} defaultValue={feb} renderDay={renderDay} renderValue={renderValue} />
        ))}
      </>
    );
  }
  await render(<List />);
  expect(renderDay).not.toHaveBeenCalled();
  renderValue.mockClear();
  await button('Update 0').click();
  await expect.element(button('Update 1')).toBeVisible();
  expect(renderValue).not.toHaveBeenCalled();
  expect(renderDay).not.toHaveBeenCalled();
});
test('extending the preview by one day only renders the two affected cells', async () => {
  const renderDay = vi.fn((date: string) => date);
  await render(<DateRangePicker isInline today={feb} renderDay={renderDay} />);
  await day(12).click();
  await day(16).hover();
  await expect.element(day(16)).toHaveAttribute('data-end', 'true');
  renderDay.mockClear();
  await day(17).hover();
  await expect.element(day(17)).toHaveAttribute('data-end', 'true');
  expect(renderDay.mock.calls.map(([date]) => date)).toEqual(['2024-02-16', '2024-02-17']);
});
test('previewing a new range leaves the committed value renderer alone', async () => {
  const renderValue = vi.fn(() => 'Original range');
  await render(<DateRangePicker defaultValue={{ from: feb, to: '2024-02-14' }} renderValue={renderValue} />);
  await button('Original range').click();
  await day(12).click();
  await day(17).hover();
  await expect.element(day(17)).toHaveAttribute('data-end', 'true');
  expect(renderValue).toHaveBeenCalledTimes(1);
});

test('hovering does not rescan disabled dates for presets or a distant today', async () => {
  const isDateDisabled = vi.fn(() => false);
  await render(
    <DateRangePicker
      isInline
      defaultMonth={feb}
      today="2025-01-01"
      isDateDisabled={isDateDisabled}
      presets={[{ label: 'Quarter', value: { from: feb, to: '2024-05-12' } }]}
    />,
  );
  await day(12).click();
  await day(16).hover();
  await expect.element(day(16)).toHaveAttribute('data-end', 'true');
  isDateDisabled.mockClear();
  await day(17).hover();
  await expect.element(day(17)).toHaveAttribute('data-end', 'true');
  expect(isDateDisabled).not.toHaveBeenCalled();
});

test('reopening after navigation only builds the requested month', async () => {
  const renderDay = vi.fn((date: string) => date);
  await render(
    <>
      <button>Outside</button>
      <DatePicker aria-label="Trip" today={feb} renderDay={renderDay} />
    </>,
  );
  await button('Trip').click();
  await button('Next month').click();
  await button('Outside').click();
  renderDay.mockClear();
  await button('Trip').click();
  await expect.element(day(12)).toHaveFocus();
  expect(renderDay).toHaveBeenCalledTimes(29);
  expect(renderDay.mock.calls.every(([date]) => date.startsWith('2024-02'))).toBe(true);
});
