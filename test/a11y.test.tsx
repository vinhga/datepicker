import axe from 'axe-core';
import { expect, test } from 'vitest';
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
