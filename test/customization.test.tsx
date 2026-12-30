import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { DatePicker, DateRangePicker } from '../src/index.js';
import { presetRange } from '../src/presets.js';
import { button, day, feb, grid } from './helpers.js';

test('the footer shows a draft in the display format and the field and form keep the applied value', async () => {
  const change = vi.fn();
  await render(
    <form>
      <DateRangePicker
        aria-label="Report"
        name={['from', 'to']}
        defaultValue={{ from: feb, to: feb }}
        today={feb}
        locale="vi-VN"
        weekStartsOn={1}
        onChange={change}
        dateFormat="DD/MM/YYYY"
        outputDateFormat="YYYY-MM-DD"
        messages={{ separator: ' đến ', apply: 'Xác nhận' }}
      />
    </form>,
  );
  const field = button('Report');
  const form = document.querySelector('form')!;
  await field.click();
  await button('Tuần trước').click();
  expect(document.querySelector('.vdate-footer > span')!.textContent).toBe('05/02/2024 đến 11/02/2024');
  await expect.element(field).toHaveTextContent('12/02/2024 đến 12/02/2024');
  expect(new FormData(form).get('from')).toBe(feb);
  await userEvent.keyboard('{Escape}');
  expect(change).not.toHaveBeenCalled();
  await field.click();
  await expect.element(button('Hôm nay')).toHaveAttribute('aria-pressed', 'true');
  await button('Tuần trước').click();
  await button('Xác nhận').click();
  expect(change).toHaveBeenCalledExactlyOnceWith({ from: '2024-02-05', to: '2024-02-11' });
  await expect.element(field).toHaveTextContent('05/02/2024 đến 11/02/2024');
  expect(new FormData(form).get('to')).toBe('2024-02-11');
  await field.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Xoá' }).click();
  expect(change).toHaveBeenLastCalledWith(null);
  await expect.element(field).toHaveTextContent('Chọn khoảng ngày');
});

test('custom single-date labels and formatters support independent visible and spoken text', async () => {
  await render(
    <DatePicker
      aria-label="Event"
      defaultValue={feb}
      formatDate={(d) => 'Input ' + d}
      formatWeekday={(d) => 'W' + d.slice(-1)}
      formatMonth={(d) => 'M' + d.slice(5, 7)}
      formatYear={(d) => 'Y' + d.slice(0, 4)}
      formatDayLabel={(d) => 'Day ' + d}
      renderDay={(d) => '#' + d.slice(-2)}
    />,
  );
  await button('Event').click();
  await expect.element(button('Month M02')).toBeVisible();
  await expect.element(button('Year Y2024')).toBeVisible();
  expect(document.querySelector('th')!.textContent).toBe('W1');
  await expect.element(button('Day ' + feb)).toHaveTextContent('#12');
  await button('Day 2024-02-14').click();
  await expect.element(button('Event')).toHaveTextContent('Input ' + feb);
  expect(document.querySelector('.vdate-footer > span')!.textContent).toBe('Input 2024-02-14');
  await button('Apply').click();
  await expect.element(button('Event')).toHaveTextContent('Input 2024-02-14');
});

test('preset periods respect leap years, week starts and calendar limits', () => {
  const period = (from: string, to = from) => ({ from, to });
  expect(presetRange('today', feb, 1)).toEqual(period(feb));
  expect(presetRange('yesterday', '2024-03-01', 1)).toEqual(period('2024-02-29'));
  expect(presetRange('thisWeek', feb, 1)).toEqual(period(feb, '2024-02-18'));
  expect(presetRange('lastWeek', '2024-01-02', 0)).toEqual(period('2023-12-24', '2023-12-30'));
  expect(presetRange('thisMonth', feb, 0)).toEqual(period('2024-02-01', '2024-02-29'));
  expect(presetRange('lastMonth', '2024-01-31', 1)).toEqual(period('2023-12-01', '2023-12-31'));
  expect(presetRange('thisYear', feb, 0)).toEqual(period('2024-01-01', '2024-12-31'));
  expect(presetRange('thisMonth', '9999-12-31', 1)).toEqual(period('9999-12-01', '9999-12-31'));
  expect(presetRange('lastMonth', '0001-01-01', 0)).toBeNull();
});

test('mixes built-in and custom presets on the right and lets users switch back to manual selection', async () => {
  await page.viewport(1000, 780);
  await render(
    <DateRangePicker
      isInline
      today={feb}
      minDays={2}
      presetPosition="right"
      messages={{ thisMonth: 'Current' }}
      presets={['thisMonth', 'today', { label: 'Pay cycle', value: { from: feb, to: '2024-02-20' } }]}
    />,
  );
  const presets = document.querySelector('.vdate-presets')!;
  expect(Array.from(presets.children, (el) => el.textContent)).toEqual([
    'Custom',
    'Current',
    'Today',
    'Pay cycle',
  ]);
  expect(presets.getBoundingClientRect().left).toBeGreaterThan(
    document.querySelector('table')!.getBoundingClientRect().left,
  );
  await expect.element(button('Today')).toBeDisabled();
  await button('Current').click();
  await expect.element(day(29)).toHaveAttribute('data-end', 'true');
  await button('Custom').click();
  await expect.element(button('Apply')).toBeDisabled();
  await day(13).click();
  await expect.element(button('Apply')).toBeDisabled();
  await day(16).click();
  await expect.element(button('Apply')).toBeEnabled();
  await userEvent.keyboard('{Escape}');
  await expect.element(day(16)).not.toHaveAttribute('data-end');
});

test('month and year grids preserve a partial range and honor navigation limits', async () => {
  const change = vi.fn();
  await render(
    <DateRangePicker
      today={feb}
      aria-label="Trip"
      min="2024-02-01"
      max="2025-04-30"
      showPresets={false}
      onChange={change}
    />,
  );
  await button('Trip').click();
  expect(document.querySelector('.vdate-presets')).toBeNull();
  await day(12).click();
  await button('Month February').click();
  await expect.element(button('January')).toBeDisabled();
  await expect.element(button('February')).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}{Enter}');
  await expect.element(grid.first()).toHaveAttribute('aria-label', 'March 2024');
  await expect.element(button('Month March')).toHaveFocus();
  await button('Year 2024').first().click();
  await expect.element(button('2026')).toBeDisabled();
  await userEvent.keyboard('{Escape}');
  await expect.element(button('Year 2024').first()).toHaveFocus();
  await button('Year 2024').first().click();
  await button('2025').click();
  await expect.element(grid.first()).toHaveAttribute('aria-label', 'March 2025');
  await page.getByRole('button', { name: /March 3, 2025$/ }).click();
  await button('Apply').click();
  expect(change).toHaveBeenCalledExactlyOnceWith({ from: '12/02/2024', to: '03/03/2025' });
});

test('the overlay covers both calendars and presets and navigates the second heading', async () => {
  await page.viewport(1000, 780);
  await render(<DateRangePicker isInline today={feb} />);
  await button('Month March').click();
  const overlay = document.querySelector('.vdate-overlay')!.getBoundingClientRect();
  const content = document.querySelector('.vdate-content')!.getBoundingClientRect();
  expect(overlay.width).toBe(content.width);
  expect(overlay.height).toBe(content.height);
  expect(getComputedStyle(document.querySelector('.vdate-presets')!).visibility).toBe('hidden');
  await button('January').click();
  expect(Array.from(document.querySelectorAll('table'), (table) => table.ariaLabel)).toEqual([
    'December 2023',
    'January 2024',
  ]);
  await button('Year 2024').first().click();
  await userEvent.keyboard('{PageDown}');
  await button('2035').click();
  expect(Array.from(document.querySelectorAll('table'), (table) => table.ariaLabel)).toEqual([
    'December 2034',
    'January 2035',
  ]);
});

test('single dates have no preset sidebar and the selected day stays round at different widths', async () => {
  await page.viewport(1000, 750);
  await render(<DatePicker isInline defaultValue={feb} style={{ '--vdate-width': '100%' }} />);
  expect(document.querySelector('.vdate-presets')).toBeNull();
  expect(Array.from(document.querySelectorAll('.vdate-footer button'), (b) => b.textContent)).toEqual([
    'Clear',
    'Apply',
  ]);
  const selected = document.querySelector('[data-start]')!;
  for (const width of ['250px', '540px']) {
    document.querySelector<HTMLElement>('.vdate')!.style.width = width;
    const circle = getComputedStyle(selected, '::before');
    expect(circle.width).toBe(circle.height);
    expect(circle.borderRadius).toBe('50%');
  }
});
