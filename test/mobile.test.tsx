import { StrictMode } from 'react';
import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { DatePicker, DateRangePicker } from '../src/index.js';
import { button, day, feb } from './helpers.js';

function expectMobileFooter() {
  const footer = document.querySelector('.vdate-footer')!;
  expect(footer.querySelector('span')).toBeNull();
  const buttons = Array.from(footer.querySelectorAll('button'));
  expect(buttons.map((b) => b.textContent)).toEqual(['Clear', 'Apply']);
  const [clear, apply] = buttons.map((b) => b.getBoundingClientRect());
  expect(clear!.width).toBeCloseTo(apply!.width, 1);
  expect(clear!.left).toBeCloseTo(footer.getBoundingClientRect().left, 1);
  expect(apply!.right).toBeCloseTo(footer.getBoundingClientRect().right, 1);
}

test('a mobile dialog centers the date picker and restores focus on cancellation', async () => {
  await page.viewport(390, 664);
  const change = vi.fn();
  await render(
    <StrictMode>
      <DatePicker aria-label="Delivery" today={feb} defaultValue={feb} onChange={change} />
    </StrictMode>,
  );
  await button('Delivery').click();
  await expect.element(day(12)).toHaveFocus();
  const dialog = document.querySelector('dialog:modal')!;
  const rect = dialog.getBoundingClientRect();
  expect(Math.abs(rect.top * 2 + rect.height - innerHeight)).toBeLessThan(2);
  expect(Math.abs(rect.left * 2 + rect.width - innerWidth)).toBeLessThan(2);
  await day(18).click();
  expectMobileFooter();
  await button('Close').click();
  await expect.element(button('Delivery')).toHaveFocus();
  expect(change).not.toHaveBeenCalled();
  await expect.element(button('Delivery')).toHaveTextContent('12/02/2024');
  expect(document.querySelector('dialog:modal')).toBeNull();
});

test('the month overlay closes before the modal and a range can still be applied', async () => {
  await page.viewport(375, 700);
  const change = vi.fn();
  await render(<DateRangePicker aria-label="Trip" today={feb} onChange={change} />);
  await button('Trip').click();
  const february = page.getByRole('grid', { name: 'February 2024' }).element().getBoundingClientRect();
  const march = page.getByRole('grid', { name: 'March 2024' }).element().getBoundingClientRect();
  expect(march.top).toBeGreaterThan(february.bottom);
  expect(february.width).toBeGreaterThan(300);
  expect(march.left).toBe(february.left);
  await day(12).click();
  await button('Month February').click();
  await userEvent.keyboard('{Escape}');
  await expect.element(day(12)).toHaveAttribute('data-start', 'true');
  await day(18).click();
  await button('Apply').click();
  expect(change).toHaveBeenCalledExactlyOnceWith({ from: '12/02/2024', to: '18/02/2024' });
  await expect.element(button('Trip')).toHaveFocus();
  expect(document.querySelector('dialog:modal')).toBeNull();
});

test('autoApply omits the footer, and switching to desktop keeps the draft', async () => {
  await page.viewport(390, 700);
  const change = vi.fn();
  await render(<DateRangePicker aria-label="Trip" today={feb} autoApply onChange={change} />);
  await button('Trip').click();
  await day(12).click();
  expect(document.querySelector('dialog:modal')).not.toBeNull();
  expect(document.querySelector('.vdate-footer')).toBeNull();
  await page.viewport(940, 760);
  await expect.poll(() => document.querySelector(':popover-open')).not.toBeNull();
  expect(document.querySelector('dialog:modal')).toBeNull();
  await day(16).click();
  expect(change).toHaveBeenCalledExactlyOnceWith({ from: '12/02/2024', to: '16/02/2024' });
  await button('Trip').click();
  await page.viewport(390, 700);
  await expect.poll(() => document.querySelector('dialog:modal')).not.toBeNull();
  await button('Today').click();
  expect(document.querySelector('dialog:modal')).toBeNull();
  expect(change).toHaveBeenLastCalledWith({ from: '12/02/2024', to: '12/02/2024' });
});

test('inline calendars do not block the mobile page', async () => {
  await page.viewport(360, 640);
  await render(<DatePicker today={feb} isInline />);
  await expect.element(day(12)).toBeVisible();
  expectMobileFooter();
  expect(document.querySelector('dialog, [popover]')).toBeNull();
});

test('scrolls through months both ways without moving actions or losing the start date', async () => {
  await page.viewport(390, 664);
  const change = vi.fn();
  const monthChange = vi.fn();
  await render(
    <StrictMode>
      <DateRangePicker aria-label="Trip" today={feb} onChange={change} onMonthChange={monthChange} />
    </StrictMode>,
  );
  await button('Trip').click();
  await day(12).click();
  const list = document.querySelector<HTMLElement>('dialog .vdate-months')!;
  const top = () => list.getBoundingClientRect().top;
  const month = (date: string) => list.querySelector<HTMLElement>('[data-month="' + date + '"]')!;
  const apply = button('Apply').element();
  const bottom = apply.getBoundingClientRect().bottom;
  expect(Math.abs(month('2024-02-01').getBoundingClientRect().top - top())).toBeLessThan(2);
  for (const date of ['2024-01-01', '2024-03-01', '2024-05-01', '2024-07-01']) {
    list.scrollTop += month(date).getBoundingClientRect().top - top() + 55;
    await expect.poll(() => monthChange.mock.lastCall?.[0]).toBe(date);
    expect(Math.abs(month(date).getBoundingClientRect().top - top() + 55)).toBeLessThan(2);
    expect(apply.getBoundingClientRect().bottom).toBe(bottom);
    expect(list.querySelector('[data-preview]')).toBeNull();
  }
  expect(change).not.toHaveBeenCalled();
  await page.getByRole('button', { name: /July 17, 2024$/ }).click();
  await button('Apply').click();
  expect(change).toHaveBeenCalledExactlyOnceWith({ from: '12/02/2024', to: '17/07/2024' });
});

test('the mobile scroll list respects date limits, blocked days, and autoApply', async () => {
  await page.viewport(320, 568);
  const change = vi.fn();
  await render(
    <DateRangePicker
      aria-label="Trip"
      today={feb}
      min={feb}
      max="2024-03-22"
      isDateDisabled={(d) => d === '2024-03-08'}
      autoApply
      onChange={change}
    />,
  );
  await button('Trip').click();
  expect(Array.from(document.querySelectorAll('dialog table'), (table) => table.ariaLabel)).toEqual([
    'February 2024',
    'March 2024',
  ]);
  await day(27).click();
  const marchDay = (n: number) => page.getByRole('button', { name: new RegExp('March ' + n + ', 2024$') });
  await expect.element(marchDay(9)).toHaveAttribute('aria-disabled', 'true');
  await marchDay(6).click();
  expect(change).toHaveBeenCalledExactlyOnceWith({ from: '27/02/2024', to: '06/03/2024' });
  expect(document.querySelector('dialog:modal')).toBeNull();
});

test('inline ranges use the same vertical list on a phone without a modal', async () => {
  await page.viewport(360, 640);
  await render(<DateRangePicker isInline today={feb} />);
  const list = document.querySelector<HTMLElement>('.vdate-months')!;
  expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
  expect(list.scrollWidth).toBe(list.clientWidth);
  expect(document.querySelector('dialog')).toBeNull();
  await day(12).click();
  await userEvent.keyboard('{PageDown}');
  await expect.element(page.getByRole('button', { name: /March 12, 2024$/ })).toHaveFocus();
});

test('mobile dates fill automatically and each endpoint can be edited independently', async () => {
  await page.viewport(390, 664);
  const change = vi.fn();
  await render(
    <DateRangePicker
      today={feb}
      aria-label="Stay"
      dateFormat="DD.MM.YYYY"
      outputDateFormat="YYYY-MM-DD"
      onChange={change}
    />,
  );
  await button('Stay').click();
  const from = page.getByRole('button', { name: /^From / });
  const to = page.getByRole('button', { name: /^To / });
  await expect.element(from).toHaveAttribute('aria-pressed', 'true');
  await day(12).click();
  await expect.element(from).toHaveAccessibleName('From 12.02.2024');
  await expect.element(to).toHaveAttribute('aria-pressed', 'true');
  await expect.element(button('Apply')).toBeDisabled();
  await day(18).click();
  await expect.element(to).toHaveAccessibleName('To 18.02.2024');
  await from.click();
  await expect.element(day(12)).toHaveFocus();
  await expect.element(day(19)).toHaveAttribute('aria-disabled', 'true');
  await day(14).click();
  await expect.element(from).toHaveAccessibleName('From 14.02.2024');
  await expect.element(to).toHaveAccessibleName('To 18.02.2024');
  await to.click();
  await expect.element(day(18)).toHaveFocus();
  await expect.element(day(13)).toHaveAttribute('aria-disabled', 'true');
  await day(21).click();
  expect(change).not.toHaveBeenCalled();
  expectMobileFooter();
  await button('Apply').click();
  expect(change).toHaveBeenCalledExactlyOnceWith({ from: '2024-02-14', to: '2024-02-21' });
});

test('an empty range can start with To and still checks length and disabled dates', async () => {
  await page.viewport(320, 568);
  const change = vi.fn();
  await render(
    <DateRangePicker
      today={feb}
      aria-label="Trip"
      locale="vi-VN"
      messages={{ to: 'Tới ngày' }}
      formatDayLabel={(date) => date}
      showPresets={false}
      autoApply
      minDays={2}
      maxDays={5}
      isDateDisabled={(date) => date === '2024-02-15'}
      onChange={change}
    />,
  );
  await button('Trip').click();
  await page.getByRole('button', { name: /^Tới ngày/ }).click();
  await button('2024-02-18').click();
  await expect
    .element(page.getByRole('button', { name: /^Từ ngày/ }))
    .toHaveAttribute('aria-pressed', 'true');
  await expect.element(button('2024-02-14')).toHaveAttribute('aria-disabled', 'true');
  await expect.element(button('2024-02-18')).toHaveAttribute('aria-disabled', 'true');
  await expect.element(button('2024-02-19')).toHaveAttribute('aria-disabled', 'true');
  expect(change).not.toHaveBeenCalled();
  await button('2024-02-16').click();
  expect(change).toHaveBeenCalledExactlyOnceWith({ from: '16/02/2024', to: '18/02/2024' });
  expect(document.querySelector('dialog')).toBeNull();
});

test('presets, cancel and clear reset mobile endpoint editing', async () => {
  await page.viewport(375, 700);
  const change = vi.fn();
  await render(
    <DateRangePicker
      aria-label="Trip"
      today={feb}
      defaultValue={{ from: '2024-02-12', to: '2024-11-22' }}
      onChange={change}
    />,
  );
  await button('Trip').click();
  const from = page.getByRole('button', { name: /^From / });
  const to = page.getByRole('button', { name: /^To / });
  await to.click();
  await expect.element(page.getByRole('button', { name: /November 22, 2024$/ })).toHaveFocus();
  await button('Today').click();
  await expect.element(from).toHaveAccessibleName('From 12/02/2024');
  await expect.element(to).toHaveAccessibleName('To 12/02/2024');
  await button('Custom').click();
  await day(17).click();
  await from.click();
  await day(19).click();
  await expect.element(from).toHaveAccessibleName('From 19/02/2024');
  await expect.element(button('Apply')).toBeDisabled();
  await button('Close').click();
  expect(change).not.toHaveBeenCalled();
  await button('Trip').click();
  await expect.element(to).toHaveAccessibleName('To 22/11/2024');
  await page.getByRole('dialog').getByRole('button', { name: 'Clear' }).click();
  expect(change).toHaveBeenCalledExactlyOnceWith(null);
});

test('scrollbars follow hover independently and use the existing space around the calendar', async () => {
  await page.viewport(390, 664);
  await render(<DateRangePicker aria-label="Trip" today={feb} style={{ '--vdate-scrollbar': '#6084bc' }} />);
  await button('Trip').click();
  const list = document.querySelector<HTMLElement>('dialog .vdate-months')!;
  const presets = document.querySelector<HTMLElement>('dialog .vdate-presets')!;
  const fields = document.querySelector('dialog .vdate-range-fields')!;
  const color = (el: HTMLElement) => getComputedStyle(el, '::-webkit-scrollbar-thumb').backgroundColor;
  const transparent = 'rgba(0, 0, 0, 0)';
  expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
  expect(presets.scrollWidth).toBeGreaterThan(presets.clientWidth);
  expect(list.clientWidth).toBe(fields.clientWidth);
  expect(getComputedStyle(list, '::-webkit-scrollbar').width).toBe('6px');
  expect(getComputedStyle(presets, '::-webkit-scrollbar').height).toBe('6px');
  await button('Today').hover();
  expect(color(presets)).toBe('rgb(96, 132, 188)');
  expect(color(list)).toBe(transparent);
  await day(12).hover();
  expect(color(list)).toBe('rgb(96, 132, 188)');
  expect(color(presets)).toBe(transparent);
  await button('Close').hover();
  expect(color(list)).toBe(transparent);
  expect(list.clientWidth).toBe(fields.clientWidth);
});
