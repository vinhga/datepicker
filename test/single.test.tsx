import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { DatePicker } from '../src/index.js';
import { button, day, feb, grid } from './helpers.js';

test('shows muted, disabled days across the year boundary by default', async () => {
  const onChange = vi.fn();
  await render(<DatePicker isInline today="2027-01-01" weekStartsOn={1} autoApply onChange={onChange} />);
  const outside = document.querySelectorAll<HTMLButtonElement>('[data-outside]');
  expect(Array.from(outside, (day) => day.textContent)).toEqual(['28', '29', '30', '31']);
  for (const day of outside) {
    expect(day.disabled).toBe(true);
    expect(Number(getComputedStyle(day).opacity)).toBeLessThan(1);
    day.click();
  }
  expect(onChange).not.toHaveBeenCalled();
});

test('showOutsideDays can leave both ends of the month blank', async () => {
  await render(<DatePicker isInline today={feb} showOutsideDays={false} />);
  const cells = document.querySelectorAll('tbody td');
  expect(cells[0]?.textContent).toBe('');
  expect(cells[cells.length - 1]?.textContent).toBe('');
  expect(document.querySelectorAll('td:empty')).toHaveLength(6);
});

test('leaves cells beyond the supported calendar years empty', async () => {
  await render(
    <>
      <DatePicker isInline today="0001-01-01" />
      <DatePicker isInline today="9999-12-31" />
    </>,
  );
  const cells = document.querySelectorAll('tbody td');
  expect(cells[0]?.textContent).toBe('');
  expect(cells[cells.length - 1]?.textContent).toBe('');
});

test('picks a leap day and clears the field', async () => {
  const changed = vi.fn();
  await render(<DatePicker aria-label="Trip" today={feb} onChange={changed} />);
  await button('Trip').click();
  await expect.element(day(12)).toHaveFocus();
  await day(29).click();
  expect(changed).not.toHaveBeenCalled();
  await button('Apply').click();
  expect(changed).toHaveBeenCalledExactlyOnceWith('29/02/2024');
  await expect.element(button('Trip')).toHaveTextContent('29/02/2024');
  await expect.element(button('Trip')).toHaveFocus();
  await button('Clear').click();
  await expect.element(button('Trip')).toHaveFocus();
  expect(changed).toHaveBeenLastCalledWith(null);
  await expect.element(button('Trip')).toHaveTextContent('Choose a date');
});
test('moves by day, week, month and year', async () => {
  await render(<DatePicker aria-label="Trip" today={feb} weekStartsOn={1} />);
  await button('Trip').click();
  await userEvent.keyboard('{ArrowRight}{ArrowDown}');
  await expect.element(day(20)).toHaveFocus();
  await userEvent.keyboard('{Home}');
  await expect.element(day(19)).toHaveFocus();
  await userEvent.keyboard('{End}');
  await expect.element(day(25)).toHaveFocus();
  await userEvent.keyboard('{PageDown}{Shift>}{PageUp}{/Shift}{Enter}');
  await userEvent.keyboard('{Tab}{Tab}{Enter}');
  await expect.element(button('Trip')).toHaveTextContent('25/03/2023');
});
test('ignores out-of-bounds and disabled days', async () => {
  const onChange = vi.fn();
  await render(
    <DatePicker
      isInline
      today={feb}
      min={feb}
      max="2024-02-15"
      isDateDisabled={(d) => d.endsWith('13')}
      onChange={onChange}
    />,
  );
  await expect.element(day(11)).toHaveAttribute('aria-disabled', 'true');
  await expect.element(day(16)).toHaveAttribute('aria-disabled', 'true');
  await expect.element(button('Previous month')).toBeDisabled();
  await expect.element(button('Next month')).toBeDisabled();
  await day(12).click();
  await userEvent.keyboard('{ArrowRight}{Enter}');
  await button('Apply').click();
  expect(onChange).toHaveBeenCalledTimes(1);
});
test('uses the parent value until it changes', async () => {
  const onChange = vi.fn();
  await render(<DatePicker value={feb} onChange={onChange} aria-label="Trip" formatDate={(date) => date} />);
  await button('Trip').click();
  await day(15).click();
  await button('Apply').click();
  expect(onChange).toHaveBeenCalledWith('2024-02-15');
  await expect.element(button('Trip')).toHaveTextContent(feb);
});
test('navigates the calendar and closes outside', async () => {
  await render(
    <>
      <button>Outside</button>
      <DatePicker today={feb} aria-label="Trip" />
    </>,
  );
  await button('Trip').click();
  await button('Next month').click();
  await expect.element(grid).toHaveAttribute('aria-label', 'March 2024');
  await button('Previous month').click();
  await expect.element(day(29)).toBeVisible();
  await button('Outside').click();
  await expect.element(grid).not.toBeInTheDocument();
  await expect.element(button('Outside')).toHaveFocus();
});
test('submits the ISO date and restores the initial value on reset', async () => {
  await render(
    <form>
      <DatePicker id="trip" outputDateFormat="YYYY-MM-DD" isRequired name="trip" today={feb} />
      <label htmlFor="trip">Trip</label>
      <button type="reset">Reset</button>
    </form>,
  );
  const form = document.querySelector('form')!;
  expect(form.checkValidity()).toBe(false);
  await button('Trip').click();
  await day(2).click();
  expect(form.checkValidity()).toBe(false);
  await button('Apply').click();
  expect(form.checkValidity()).toBe(true);
  expect(new FormData(form).get('trip')).toBe('2024-02-02');
  await button('Reset').click();
  await expect.element(button('Trip')).toHaveTextContent('Choose a date');
  expect(form.checkValidity()).toBe(false);
});
test('displays custom text and classes', async () => {
  await render(
    <DatePicker
      isInline
      today={feb}
      showToday
      locale="en-GB"
      classNames={{ day: 'custom' }}
      messages={{ today: 'Jump to today' }}
    />,
  );
  await expect.element(page.getByRole('button', { name: /29 February 2024/ })).toHaveClass('custom');
  await button('Jump to today').click();
  await expect
    .element(page.getByRole('button', { name: /12 February 2024/ }))
    .toHaveAttribute('data-start', 'true');
});

test('lets form consumers focus the popup trigger', async () => {
  const ref: { current: HTMLButtonElement | null } = { current: null };
  await render(<DatePicker aria-label="Trip" triggerRef={ref} />);
  ref.current?.focus();
  await expect.element(button('Trip')).toHaveFocus();
});

test('autoApply hides the whole footer and commits a single date on click', async () => {
  const changed = vi.fn();
  await render(
    <DatePicker
      aria-label="Trip"
      autoApply
      defaultValue={feb}
      showToday
      panelFooter={<span>Extra footer</span>}
      onChange={changed}
    />,
  );
  await button('Trip').click();
  await expect.element(day(12)).toHaveFocus();
  expect(document.querySelector('.vdate-footer')).toBeNull();
  await day(29).click();
  expect(changed).toHaveBeenCalledExactlyOnceWith('29/02/2024');
  await expect.element(button('Trip')).toHaveFocus();
  await expect.element(grid).not.toBeInTheDocument();
  await button('Clear').click();
  expect(changed).toHaveBeenLastCalledWith(null);
});
