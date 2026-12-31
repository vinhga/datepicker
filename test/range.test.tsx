import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { DateRangePicker } from '../src/index.js';
import { button, day, feb, grid } from './helpers.js';

test('keyboard navigation skips duplicate days in adjacent grids', async () => {
  await render(<DateRangePicker isInline today={feb} />);
  const outside = (row: string) =>
    Array.from(document.querySelectorAll(row + ' [data-outside]'), (d) => d.textContent);
  expect(outside('table:first-child tbody tr:last-child')).toEqual(['1', '2']);
  expect(outside('table:last-child tbody tr:first-child')).toEqual(['25', '26', '27', '28', '29']);
  await day(29).click();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(page.getByRole('button', { name: /March 1, 2024$/ })).toHaveFocus();
});

test('previews, reverses and commits both endpoints exactly once', async () => {
  const changed = vi.fn();
  await render(<DateRangePicker today={feb} onChange={changed} aria-label="Trip" />);
  await button('Trip').click();
  await day(17).click();
  await day(12).hover();
  await expect.element(day(14)).toHaveAttribute('data-preview', 'true');
  expect(changed).not.toHaveBeenCalled();
  await day(12).click();
  expect(changed).not.toHaveBeenCalled();
  await button('Apply').click();
  expect(changed).toHaveBeenCalledExactlyOnceWith({ from: '12/02/2024', to: '17/02/2024' });
  await expect.element(grid).not.toBeInTheDocument();
});
test('Escape discards a draft without changing the form', async () => {
  const changed = vi.fn();
  await render(
    <form>
      <DateRangePicker
        aria-label="Trip"
        name={['in', 'out']}
        defaultValue={{ from: feb, to: '2024-02-16' }}
        onChange={changed}
      />
    </form>,
  );
  await button('Trip').click();
  await day(25).click();
  await userEvent.keyboard('{Escape}');
  expect(changed).not.toHaveBeenCalled();
  expect(Object.fromEntries(new FormData(document.querySelector('form')!))).toEqual({
    in: '12/02/2024',
    out: '16/02/2024',
  });
  await expect.element(button('Trip')).toHaveFocus();
});
test('ranges count both ends and cannot cross a blocked day', async () => {
  const changed = vi.fn();
  await render(
    <DateRangePicker
      isInline
      minDays={2}
      maxDays={5}
      today={feb}
      isDateDisabled={(d) => d === '2024-02-14'}
      onChange={changed}
    />,
  );
  await day(12).click();
  for (const n of [7, 12, 14, 15]) await expect.element(day(n)).toHaveAttribute('aria-disabled', 'true');
  await day(8).click();
  await button('Apply').click();
  expect(changed).toHaveBeenCalledWith({ from: '08/02/2024', to: '12/02/2024' });
});
test('accepts a one-day period', async () => {
  const onChange = vi.fn();
  await render(<DateRangePicker autoApply isInline today={feb} onChange={onChange} />);
  await day(12).click();
  await day(12).click();
  expect(onChange).toHaveBeenCalledWith({ from: '12/02/2024', to: '12/02/2024' });
});
test('validates presets against the same rules', async () => {
  const changed = vi.fn();
  const value = { from: feb, to: '2024-02-14' };
  await render(
    <DateRangePicker
      today={feb}
      isInline
      minDays={2}
      presets={[
        { label: 'Short', value: { from: feb, to: feb } },
        { label: 'Three days', value },
      ]}
      onChange={changed}
    />,
  );
  await expect.element(button('Short')).toBeDisabled();
  await button('Three days').click();
  expect(changed).not.toHaveBeenCalled();
  await button('Apply').click();
  expect(changed).toHaveBeenCalledExactlyOnceWith({ from: '12/02/2024', to: '14/02/2024' });
});
test('selects across a month boundary using only the keyboard', async () => {
  const changed = vi.fn();
  await render(<DateRangePicker aria-label="Period" defaultMonth="2024-02-29" onChange={changed} />);
  await button('Period').click();
  await userEvent.keyboard('{Enter}{ArrowRight}{Enter}{Tab}{Tab}{Enter}');
  expect(changed).toHaveBeenCalledExactlyOnceWith({ from: '29/02/2024', to: '01/03/2024' });
});

test('desktop ranges keep both months side by side with right-hand presets', async () => {
  await page.viewport(1000, 800);
  await render(
    <DateRangePicker
      aria-label="Period"
      defaultValue={{ from: '2026-12-09', to: '2026-12-18' }}
      presetPosition="right"
    />,
  );
  await button('Period').click();
  for (const width of [1000, 640]) {
    await page.viewport(width, 800);
    const panel = document.querySelector('.vdate-panel')!;
    const tables = Array.from(panel.querySelectorAll('table'));
    expect(tables.map((t) => t.ariaLabel)).toEqual(['December 2026', 'January 2027']);
    const [left, right] = tables.map((t) => t.getBoundingClientRect());
    expect(left!.right).toBeLessThan(right!.left);
    expect(left!.top).toBe(right!.top);
    expect(panel.scrollWidth).toBe(panel.clientWidth);
  }
});

test('restricting all picks to one month keeps an adjacent disabled grid', async () => {
  await render(<DateRangePicker isInline min={feb} max="2024-02-20" today={feb} />);
  expect(Array.from(document.querySelectorAll('table'), (t) => t.ariaLabel)).toEqual([
    'February 2024',
    'March 2024',
  ]);
  await expect.element(button('Next month')).toBeDisabled();
  await expect.element(button('Previous month')).toBeDisabled();
  await expect
    .element(page.getByRole('button', { name: /March 1, 2024$/ }))
    .toHaveAttribute('aria-disabled', 'true');
});

test('autoApply hides the footer and closes on the second valid day or a preset', async () => {
  const changed = vi.fn();
  const field = button('Trip');
  await render(<DateRangePicker autoApply aria-label="Trip" today={feb} minDays={2} onChange={changed} />);
  await field.click();
  await day(12).click();
  expect(document.querySelector('.vdate-footer')).toBeNull();
  await expect.element(day(12)).toHaveAttribute('aria-disabled', 'true');
  await expect.element(field).toHaveAttribute('aria-expanded', 'true');
  expect(changed).not.toHaveBeenCalled();
  await day(9).click();
  expect(changed).toHaveBeenCalledExactlyOnceWith({ from: '09/02/2024', to: '12/02/2024' });
  await expect.element(field).toHaveAttribute('aria-expanded', 'false');
  await field.click();
  expect(document.querySelector('.vdate-footer')).toBeNull();
  await button('This month').click();
  expect(changed).toHaveBeenCalledTimes(2);
  expect(changed).toHaveBeenLastCalledWith({ from: '01/02/2024', to: '29/02/2024' });
  await expect.element(field).toHaveAttribute('aria-expanded', 'false');
});
