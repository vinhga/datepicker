import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { DatePicker, DateRangePicker, type DateRange } from '../src/index.js';
import { dateParser, datePattern } from '../src/dates.js';
import { button, day, grid } from './helpers.js';

test('the range returned to a parent can be used as its next value with either date order', async () => {
  const change = vi.fn();
  const draft = vi.fn();
  function Parent() {
    const [range, setRange] = useState<DateRange | null>({ from: '02.03.2024', to: '02.07.2024' });
    return (
      <DateRangePicker
        aria-label="Trip"
        dateFormat="DD/MM/YYYY"
        outputDateFormat="MM.DD.YYYY"
        value={range}
        onStartChange={draft}
        onChange={(next) => {
          change(next);
          setRange(next);
        }}
      />
    );
  }
  await render(<Parent />);
  const field = button('Trip');
  await expect.element(field).toHaveTextContent('03/02/2024 – 07/02/2024');
  await field.click();
  await day(29).click();
  expect(draft).toHaveBeenCalledWith('02.29.2024');
  await day(4).click();
  expect(change).not.toHaveBeenCalled();
  expect(document.querySelector('.vdate-footer > span')!.textContent).toBe('04/02/2024 – 29/02/2024');
  await button('Apply').click();
  expect(change).toHaveBeenCalledExactlyOnceWith({ from: '02.04.2024', to: '02.29.2024' });
  await expect.element(field).toHaveTextContent('04/02/2024 – 29/02/2024');
  await field.click();
  await expect.element(day(4)).toHaveAttribute('data-start', 'true');
  await expect.element(day(29)).toHaveAttribute('data-end', 'true');
  await button('Trip').click();
  await button('Clear').click();
  expect(change).toHaveBeenLastCalledWith(null);
  await expect.element(field).toHaveTextContent('Choose a range');
});

test('a single date uses the display format for the callback and form by default', async () => {
  const change = vi.fn();
  await render(
    <form>
      <DatePicker
        aria-label="Date"
        name="date"
        dateFormat="D.M.YYYY"
        defaultValue="5.2.2024"
        onChange={change}
      />
      <button type="reset">Reset</button>
    </form>,
  );
  const field = button('Date');
  const form = document.querySelector('form')!;
  await field.click();
  await expect.element(grid).toHaveAttribute('aria-label', 'February 2024');
  await day(9).click();
  expect(document.querySelector('.vdate-footer > span')!.textContent).toBe('9.2.2024');
  expect(new FormData(form).get('date')).toBe('5.2.2024');
  await button('Apply').click();
  expect(change).toHaveBeenCalledExactlyOnceWith('9.2.2024');
  expect(new FormData(form).get('date')).toBe('9.2.2024');
  await button('Reset').click();
  await expect.element(field).toHaveTextContent('5.2.2024');
  expect(new FormData(form).get('date')).toBe('5.2.2024');
});

test('numeric formats read their own output and reject impossible dates', () => {
  for (const pattern of ['DD/MM/YYYY', 'YYYY-MM-DD', 'D.M.YY', 'MMDDYYYY', 'yyyy.MM.dd', 'M/d/yyyy']) {
    for (const iso of ['2024-02-29', '2026-12-01', '2026-01-12']) {
      expect(dateParser(pattern)(datePattern(pattern)(iso))).toBe(iso);
    }
  }
  expect(dateParser('DD/MM/YYYY')('2026-12-01')).toBe('2026-12-01');
  for (const text of ['31/04/2024', '29/02/2023', '00/05/2024', '12/13/2024']) {
    expect(() => dateParser('DD/MM/YYYY')(text)).toThrow(RangeError);
  }
  expect(() => dateParser('D.M.YYYY')('3/2/2024')).toThrow(RangeError);
});
