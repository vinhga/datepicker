import { StrictMode } from 'react';
import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { DatePicker, DateRangePicker } from '../src/index.js';
import { button, day, feb } from './helpers.js';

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
  expect(document.querySelectorAll('dialog:modal table')).toHaveLength(2);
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
  expect(document.querySelector('dialog, [popover]')).toBeNull();
});
