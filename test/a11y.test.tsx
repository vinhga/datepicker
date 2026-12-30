import axe from 'axe-core';
import { expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { DatePicker, DateRangePicker } from '../src/index.js';
import { button, day, feb } from './helpers.js';

async function violations() {
  const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } });
  return violations.map((v) => [v.id, v.nodes[0]?.html]);
}
test('a required date picker is accessible closed and open', async () => {
  await render(
    <>
      <label htmlFor="date">Event</label>
      <DatePicker id="date" today={feb} isRequired />
    </>,
  );
  expect(await violations()).toEqual([]);
  await button('Event').click();
  expect(await violations()).toEqual([]);
});
test('a range with a draft is accessible', async () => {
  await render(<DateRangePicker aria-label="Visit" isInline today={feb} min={feb} />);
  await day(14).click();
  expect(await violations()).toEqual([]);
});
test('month and year choices are accessible above a range with presets', async () => {
  await render(<DateRangePicker aria-label="Visit" isInline today={feb} />);
  await button('Month February').click();
  expect(await violations()).toEqual([]);
  await button('Close').click();
  await button('Year 2024').first().click();
  expect(await violations()).toEqual([]);
});

test('open fields keep a visible outline after focus moves into the calendar', async () => {
  await render(
    <>
      <button>Outside</button>
      <DatePicker aria-label="Delivery" today={feb} />
      <DateRangePicker aria-label="Trip" today={feb} />
    </>,
  );
  for (const name of ['Delivery', 'Trip']) {
    const field = button(name);
    await field.click();
    await expect.element(day(12)).toHaveFocus();
    const style = getComputedStyle(field.element());
    expect(style.outlineStyle).toBe('solid');
    expect(style.outlineWidth).toBe('2px');
    expect(style.outlineOffset).toBe('-1px');
    expect(style.outlineColor).toBe(getComputedStyle(day(12).element()).color);
    await button('Outside').click();
    expect(style.outlineStyle).toBe('none');
  }
});

test('the open outline supports custom width, accent and error colors', async () => {
  const style = { '--vdate-outline-width': '3px', '--vdate-accent': '#2468ab', '--vdate-danger': '#cd3456' };
  await render(
    <>
      <DatePicker aria-label="Delivery" style={style} />
      <DateRangePicker aria-label="Trip" aria-invalid style={style} />
    </>,
  );
  await button('Delivery').click();
  const ring = getComputedStyle(button('Delivery').element());
  expect(ring.outlineWidth).toBe('3px');
  expect(ring.outlineColor).toBe('rgb(36, 104, 171)');
  await button('Delivery').click();
  await button('Trip').click();
  expect(getComputedStyle(button('Trip').element()).outlineColor).toBe('rgb(205, 52, 86)');
});

test('the scrolling range dialog is accessible on a phone', async () => {
  await page.viewport(390, 664);
  await render(<DateRangePicker aria-label="Trip" today={feb} />);
  await button('Trip').click();
  await day(12).click();
  expect(await violations()).toEqual([]);
});
