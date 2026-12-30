import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { renderToString } from 'react-dom/server';
import { DatePicker, useDateRangePicker } from '../src/index.js';
import { button, feb } from './helpers.js';

test('renders a custom range without the default components', async () => {
  function Custom() {
    const picker = useDateRangePicker({ today: feb, isInline: true });
    return (
      <>
        <button onClick={() => picker.pick(feb)}>Start</button>
        <button onClick={() => picker.pick('2024-02-14')}>{picker.value?.to ?? 'End'}</button>
      </>
    );
  }
  await render(<Custom />);
  await button('Start').click();
  await button('End').click();
  await expect.element(button('14/02/2024')).toBeVisible();
});
test('renders predictable server markup with a fixed today', () => {
  const html = renderToString(<DatePicker today={feb} isInline />);
  expect(html).toContain('February 2024');
  expect(html).toContain('data-date="2024-02-29"');
});
