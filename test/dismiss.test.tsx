import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { DatePicker, DateRangePicker } from '../src/index.js';
import { button, day, feb } from './helpers.js';

test('an associated label toggles the picker exactly once, including clicks on label children', async () => {
  const opened = vi.fn();
  await render(
    <>
      <label htmlFor="trip">
        <span>Travel dates</span>
      </label>
      <DateRangePicker id="trip" today={feb} onOpenChange={opened} />
    </>,
  );
  const label = page.getByText('Travel dates', { exact: true });
  await button('Travel dates').click();
  await day(12).click();
  await label.click();
  await expect.element(button('Travel dates')).toHaveAttribute('aria-expanded', 'false');
  expect(opened.mock.calls).toEqual([[true], [false]]);
  await label.click();
  await expect.element(button('Apply')).toBeDisabled();
  await button('Travel dates').click();
  expect(opened.mock.calls).toEqual([[true], [false], [true], [false]]);
});

test('a controlled picker dismisses when a non-focusable outside element stops pointer bubbling', async () => {
  const opened = vi.fn();
  function Example() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <div onPointerDown={(event) => event.stopPropagation()}>Outside</div>
        <DatePicker
          aria-label="Delivery"
          today={feb}
          isOpen={open}
          onOpenChange={(next) => {
            opened(next);
            setOpen(next);
          }}
        />
      </>
    );
  }
  await render(<Example />);
  await button('Delivery').click();
  await page.getByText('Outside').click();
  await expect.element(button('Delivery')).toHaveAttribute('aria-expanded', 'false');
  expect(opened.mock.calls).toEqual([[true], [false]]);
});

test('switching to another picker through its label leaves only the new picker open', async () => {
  const opened = vi.fn();
  await render(
    <>
      <label htmlFor="next">Next period</label>
      <DateRangePicker id="next" today={feb} />
      <DatePicker aria-label="First date" today={feb} onOpenChange={opened} />
    </>,
  );
  await button('First date').click();
  await page.getByText('Next period', { exact: true }).click();
  expect(opened.mock.calls).toEqual([[true], [false]]);
  await expect.element(button('First date')).toHaveAttribute('aria-expanded', 'false');
  await expect.element(button('Next period')).toHaveAttribute('aria-expanded', 'true');
});
