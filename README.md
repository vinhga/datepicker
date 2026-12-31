# @vinhga/datepicker

**[Docs](https://vinhga-datepicker.pages.dev/docs) · [Demo](https://vinhga-datepicker.pages.dev/) · [macOS look](https://vinhga-datepicker.pages.dev/macos)**

Single dates and date ranges for React. Pick a day, preview a range across two months, or build your own controls with the same keyboard and selection logic. React is the only runtime dependency.

<p><img src="images/single.png" width="336" alt="A single date picker with today marked by a dot"> <img src="images/range.png" width="780" alt="A date range highlighted across two rows"></p>

## Install

Install directly from [GitHub](https://github.com/vinhga/datepicker). With npm 12, add `allow-git=root` to the consuming project's `.npmrc` for direct Git dependencies.

```sh
npm install github:vinhga/datepicker
```

To build a local archive from this checkout, run `npm ci`, `npm run dist` and `npm pack`. Install the resulting `.tgz` file in your app.

The package exports ES modules and TypeScript declarations. Use React 18 or later. Import the stylesheet once if you use the default components. The hooks work without CSS.

## Usage

### Single date

```tsx
import { DatePicker } from '@vinhga/datepicker';
import '@vinhga/datepicker/style.css';

export function Delivery() {
  return (
    <>
      <label htmlFor="delivery">Delivery date</label>
      <DatePicker
        id="delivery"
        name="delivery"
        defaultValue="12/05/2026"
        onChange={(date) => console.log(date)}
      />
    </>
  );
}
```

Choose a day and press **Apply** to update the input, submit value and `onChange`. **Clear** removes the value immediately. To commit as soon as a day is picked, set `autoApply`.

A value is a date string like `"12/05/2026"` or `null`. To receive ISO strings in your app, add `outputDateFormat="YYYY-MM-DD"`. The library calculates dates in UTC and uses the local clock only to determine today. A change of time zone will not shift a stored date.

### Date range

```tsx
import { DateRangePicker } from '@vinhga/datepicker';

<DateRangePicker
  aria-label="Stay"
  defaultValue={{ from: '12/05/2026', to: '18/05/2026' }}
  onStartChange={(start) => console.log('Pending', start)}
  onChange={(period) => console.log('Confirmed', period)}
/>
```

The first click starts a draft. Hover or move with the arrow keys to preview it. The second click completes the draft in chronological order. A second click on the same day selects one day. Press **Apply** to confirm. Escape or a click outside discards the draft. The previous value stays in the field and form until confirmation. Use `autoApply` to commit on the second click.

### Mobile pickers

Open the [demo](https://vinhga-datepicker.pages.dev/) on a phone. Both pickers open a centered modal when the viewport is narrower than 640px or when a touch screen is 500px high or shorter. No extra props are required.

<p><img src="images/mobile-single.png" width="360" alt="Single date modal with May 19 selected and equal-width Clear and Apply buttons"> <img src="images/mobile-range.png" width="360" alt="Date range modal showing May 27 to June 2 across two vertically stacked months"></p>

**Single date.** Tap a day to highlight it. The input keeps its last confirmed value until you tap **Apply**.

**Date range.** Tap a start date, scroll vertically through the months, then tap an end date. **From** and **To** fill automatically and stay above the calendar with the presets. Tap a month or year to jump directly to it.

- To change just one date, tap **From** or **To**, then pick a day. The other date stays fixed. Days that violate the range limits are disabled.
- To start with the end date, tap **To** while both fields are empty.
- To replace both dates, tap two days directly on the calendar.

Both pickers split the default footer equally between **Clear** and **Apply**. **Clear** removes the value immediately. Tap the backdrop or the close button to discard an unconfirmed change. Set [`autoApply`](#auto-apply) to hide the footer and save as soon as the selection is complete.

The range fields use `dateFormat`. Set `locale="vi-VN"` for Vietnamese labels or override individual labels with `messages={{ from: 'Arrival', to: 'Departure' }}`.

### Auto apply

Set `autoApply` to hide the entire footer, including `showToday` and `panelFooter`. A single date commits immediately. A range commits on the second valid date, when you choose a preset, or when you edit one date of a complete range on mobile. The popup closes after the change. Inline calendars stay visible.

```tsx
<DatePicker aria-label="Delivery date" autoApply />
<DateRangePicker aria-label="Travel dates" autoApply />
```

The clear button on the field remains available unless you set `isClearable={false}`. Omit `autoApply` to keep the default Clear and Apply footer.

### Controlled values

```tsx
import { useState } from 'react';
import { DateRangePicker, daysBetween, type DateRange } from '@vinhga/datepicker';

export function Report() {
  const [period, setPeriod] = useState<DateRange | null>(null);
  return (
    <>
      <DateRangePicker aria-label="Report period" outputDateFormat="YYYY-MM-DD" value={period} onChange={setPeriod} />
      <output>{period ? daysBetween(period.from, period.to) + 1 : 0} days</output>
      <button type="button" onClick={() => setPeriod(null)}>Reset report</button>
    </>
  );
}
```

Use `value` and `onChange` when the parent owns the selection. Pass `null` to clear it. Omit `value` to let the picker manage the selection, optionally starting with `defaultValue`. You can control the panel independently with `isOpen` and `onOpenChange`.

## Examples

### Two months

```tsx
<DateRangePicker
  aria-label="Booking"
  showPresets={false}
  defaultValue={{ from: '25/05/2026', to: '05/06/2026' }}
/>
```

<p><img src="images/months.png" width="636" alt="A booking starting in May and ending in June"></p>

On desktop, range pickers show two consecutive months side by side. The two grids share one selection. Use the previous and next buttons to move one month at a time. Click either month or year to open a picker across the full panel. Choosing an option updates that column and the adjacent month. Escape closes the overlay and preserves the draft. If the date limits allow only one month, the adjacent grid remains visible with its dates disabled.

On [mobile](#mobile-pickers), scroll vertically through full-width months.

### Presets

`DateRangePicker` shows a left sidebar by default. **Custom** starts a manual selection. The seven shortcuts are Today, Yesterday, This week, Last week, This month, Last month and This year. Weeks follow `weekStartsOn`. Months and years cover the entire calendar period. All periods use the picker's `today` and respect its date and length limits.

Set `showPresets={false}` to hide the list or `presetPosition="right"` to move it. On narrow panels the choices scroll horizontally above the calendar. `DatePicker` has no presets.

```tsx
import { DateRangePicker, addDays, today } from '@vinhga/datepicker';

const end = today();

<DateRangePicker
  aria-label="Quick ranges"
  presetPosition="right"
  messages={{ custom: 'Pick dates', thisWeek: 'Current week' }}
  presets={[
    'today',
    'thisWeek',
    { label: 'Last 7 days', value: { from: addDays(end, -6), to: end } },
  ]}
/>
```

<p><img src="images/presets.png" width="780" alt="Quick ranges on the right side of the calendar"></p>

Pass `presets` to choose which shortcuts appear and their order. The built-in keys are `today`, `yesterday`, `thisWeek`, `lastWeek`, `thisMonth`, `lastMonth` and `thisYear`. Use the same keys in `messages` to rename them. Add your own ranges with a unique label and a value. Click **Apply** to confirm the highlighted period or set `autoApply` for one-click selection.

### Limits

```tsx
import { DatePicker, DateRangePicker, weekday } from '@vinhga/datepicker';

const closed = (date: string) => [0, 6].includes(weekday(date));

<DatePicker aria-label="Appointment" min="2026-04-01" max="2026-06-30" isDateDisabled={closed} />
<DateRangePicker aria-label="Work days" minDays={2} maxDays={5} isDateDisabled={closed} />
```

`min` and `max` are inclusive. Both endpoints count toward `minDays` and `maxDays`. A range cannot cross a disabled date, even when both endpoints are available. A range from Friday to Monday is therefore unavailable in the example above.

The rules restrict new picks. When you change limits, check any value already stored by your application. Keep `isDateDisabled` synchronous and inexpensive. For a list of blocked dates, build a `Set` once and test membership.

### Formatting

```tsx
<DateRangePicker
  aria-label="Report dates"
  dateFormat="DD/MM/YYYY"
  outputDateFormat="YYYY-MM-DD"
  locale="en-GB"
  weekStartsOn={1}
  messages={{ custom: 'Pick dates', clear: 'Reset', apply: 'Confirm' }}
/>
```

The input, footer and mobile range fields share `dateFormat`, which defaults to `DD/MM/YYYY`. The desktop footer and mobile range fields preview the draft while the input keeps the last confirmed value. `outputDateFormat` defaults to the display format. It controls `value`, `defaultValue`, `onChange`, `onStartChange`, `renderValue` and submitted form fields. Clearing returns `null`.

| Props | Input and footer | Single date returned | Range returned |
| --- | --- | --- | --- |
| Defaults | 12/05/2026 | `"12/05/2026"` | `{ from: "12/05/2026", to: "18/05/2026" }` |
| `dateFormat="MM.DD.YYYY"` | 05.12.2026 | `"05.12.2026"` | `{ from: "05.12.2026", to: "05.18.2026" }` |
| `outputDateFormat="YYYY-MM-DD"` | 12/05/2026 | `"2026-05-12"` | `{ from: "2026-05-12", to: "2026-05-18" }` |

Both components accept numeric patterns with `YYYY`, `YY`, `MM`, `M`, `DD` and `D`. Lowercase `yyyy`, `yy`, `dd` and `d` work too. Include a day, month and year in the output and separate adjacent variable-width fields. Two-digit years parse as 2000 through 2099. Use `YYYY` for other centuries.

For custom text, `formatDate(iso)` overrides the display pattern. If its output is outside the numeric pattern, provide `parseDate(text)` returning an ISO date for controlled values, or use a separate numeric `outputDateFormat`.

**Migrating from ISO values** — Set `outputDateFormat="YYYY-MM-DD"` to keep receiving ISO strings. The picker also accepts valid ISO input when it does not match the configured pattern. Calendar rules, custom preset definitions, `today`, `defaultMonth`, navigation, day rendering and date utilities continue to use ISO dates.

English is the default. Set `locale="vi-VN"` for Vietnamese labels, including the footer and shortcuts. Other locales use Intl for date names and English for controls unless overridden in `messages`. Set the first weekday with `weekStartsOn`, from Sunday (0) to Saturday (6).

```tsx
import { DateRangePicker, weekday } from '@vinhga/datepicker';

<DateRangePicker
  locale="vi-VN"
  weekStartsOn={1}
  formatWeekday={(d) => weekday(d) ? 'T' + (weekday(d) + 1) : 'CN'}
  formatMonth={(d) => 'Tháng ' + Number(d.slice(5, 7))}
  formatYear={(d) => d.slice(0, 4)}
  messages={{ from: 'Từ ngày', to: 'Đến ngày', custom: 'Tự chọn', chooseEnd: 'Chọn ngày cuối', separator: ' đến ' }}
/>
```

Use `renderDay` for visible day content and `formatDayLabel` for spoken dates. The `DateMessages` type lists navigation, field, preset and action labels. Each override is optional.

### Inline calendar

```tsx
<DateRangePicker aria-label="Availability" isInline />
```

The calendar stays on the page and takes the width of its container into account. An inline selection keeps the grid open. Escape cancels a pending range.

### States

```tsx
<DatePicker aria-label="Published" isDisabled defaultValue="12/05/2026" />
<DatePicker aria-label="Deadline" aria-invalid aria-describedby="issue" />
<p id="issue">Choose a deadline before submitting.</p>
```

Use a visible label whenever possible. For a popup, point `htmlFor` at the picker's `id`. For an inline calendar, use `aria-label` or `aria-labelledby`.

### Forms

```tsx
<form onSubmit={(event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  console.log(data.get('start'), data.get('end'));
}}>
  <label htmlFor="travel">Travel dates</label>
  <DateRangePicker id="travel" name={['start', 'end']} isRequired />
  <button type="submit">Send</button>
  <button type="reset">Reset</button>
</form>
```

The form receives one string in the output format for each field name. Empty dates submit empty strings. Disabled pickers submit nothing. `isRequired` blocks native submission until a complete value exists. Reset restores uncontrolled values. Reset controlled state in the parent's `onReset` handler.

### Dialogs

[Mobile pickers](#mobile-pickers) use a native modal dialog. Inline calendars stay on the page. Inline ranges also use the scrolling list on mobile.

On desktop, the popup uses the browser's Popover API to appear above scroll containers and modal dialogs. It stays inside your React tree. Use a modern browser for top-layer placement. Without native popover support the panel uses fixed positioning and can be clipped by transformed ancestors.

Inside a focusable container, clicking a weekday heading or empty space keeps the popup open. You can also use the navigation arrows and the month and year buttons in Safari. Clicking outside the picker or moving focus to another field dismisses the popup.

When a host dialog captures Escape before React handles it, check for an open `.vdate[data-open]:not([data-inline])` around the event target. Let the picker handle the first Escape so the dialog stays open.

## Customization

### CSS variables

Set these on a parent, your own class, or the `style` prop. The default colors follow the page's `color-scheme`.

```css
.blue {
  --vdate-accent: #245fce;
  --vdate-on-accent: white;
  --vdate-background: #eff6ff;
  --vdate-text: #14366b;
  --vdate-radius: 20px;
  --vdate-height: 44px;
}
```

```tsx
<DatePicker className="blue" aria-label="Deadline" />
```

<p><img src="images/theme.png" width="336" alt="A pale blue theme with rounded controls"></p>

| Variables | What they change |
| --- | --- |
| `--vdate-text`, `--vdate-background` | Text and surface colors |
| `--vdate-muted`, `--vdate-border`, `--vdate-danger` | Secondary text, borders and invalid fields |
| `--vdate-accent`, `--vdate-on-accent` | Focus outline, selected days and their text |
| `--vdate-outline-width` | Field outline when open or focused by keyboard. Defaults to `2px` and `4px` in the macOS theme |
| `--vdate-range`, `--vdate-hover` | Range band and hover color |
| `--vdate-height`, `--vdate-day-height` | Minimum trigger height and day height |
| `--vdate-radius`, `--vdate-panel-radius` | Control and panel corners |
| `--vdate-width`, `--vdate-wide-width` | One-month and two-month calendar widths |
| `--vdate-presets-width` | Extra sidebar width, 144px by default |
| `--vdate-scrollbar` | Scrollbar thumb color. Defaults to the picker border color. |

### Scrollbars

With a mouse, the slim scrollbar appears when you hover over a scrollable calendar, preset list, or month and year picker. On touch screens it appears as you scroll and hides when scrolling stops. The color applies to both horizontal and vertical scrollbars in browsers that support styling them.

```tsx
<DateRangePicker aria-label="Stay" style={{ '--vdate-scrollbar': '#6084bc' }} />
```

<p><img src="images/scrollbar.png" width="356" alt="A range spanning May and June with a slim blue scrollbar along the right edge"></p>

### Classes and icons

```tsx
<DatePicker
  aria-label="Due date"
  classNames={{ trigger: 'field', day: 'day', panel: 'sheet' }}
  icons={{ calendar: <span aria-hidden>◇</span>, clear: <span aria-hidden>×</span> }}
  panelFooter={<small>All dates are local.</small>}
/>
```

Each class is added alongside its default `vdate-` class. Available keys are `trigger`, `clear`, `panel`, `nav`, `months`, `grid`, `day`, `footer` and `presets`. Icon keys are `calendar`, `previous`, `next` and `clear`.

The root has `data-open` and `data-inline` when applicable. Each day has `data-date` and can have `data-start`, `data-end`, `data-between` and `data-preview`. The grid cell exposes the complete selection in `aria-selected`. The day button keeps its full hit area and draws a circular highlight with `::before`. Use `[aria-current="date"]` for today.

### Custom days

```tsx
import { DatePicker, type DayState } from '@vinhga/datepicker';

function price(day: string, state: DayState) {
  const number = Number(day.slice(-2));
  return (
    <>
      {number}
      {!state.isDisabled && <small>${70 + (number * 13) % 41}</small>}
    </>
  );
}

<DatePicker aria-label="Ticket" renderDay={price} style={{ '--vdate-day-height': '46px' }} />
```

<p><img src="images/prices.png" width="336" alt="A ticket price below each available day"></p>

`DayState` includes `isActive`, `isToday`, `isDisabled`, `isSelected`, `isStart`, `isEnd`, `isInRange` and `isPreview`. Return content for the existing button. Keep interactive elements outside the day button.

### Custom value

```tsx
<DateRangePicker
  aria-label="Billing cycle"
  outputDateFormat="YYYY-MM-DD"
  renderValue={({ from, to }) => <strong>{daysBetween(from, to) + 1} days from {from}</strong>}
/>
```

`renderValue` receives a complete selection. The placeholder handles an empty field. The form still receives the underlying dates.

### macOS look

The [macOS theme](demo/macos.css) shows how to change surfaces, sizing and focus rings with CSS. Run the demo and open **macOS look** to try both color schemes alongside the stylesheet.

<p><img src="images/macos.png" width="720" alt="A trip planner and its theme stylesheet in two translucent windows"></p>

## Headless hooks

`useDatePicker` and `useDateRangePicker` work without the default markup or stylesheet. The hooks default to `autoApply: true`. Pass `autoApply: false` to manage drafts and wire a button to `picker.apply`. This example uses seven buttons with the same selection rules.

```tsx
import { addDays, today, useDatePicker } from '@vinhga/datepicker';

export function NextWeek() {
  const first = today();
  const picker = useDatePicker({ isInline: true, defaultValue: first });
  return (
    <div role="group" aria-label="Next seven days">
      {Array.from({ length: 7 }, (_, i) => {
        const date = addDays(first, i);
        return (
          <button
            key={date}
            type="button"
            aria-label={picker.format.full(date)}
            aria-pressed={picker.isoValue === date}
            disabled={picker.getDayState(date).isDisabled}
            onClick={() => picker.pick(date)}
          >
            {picker.format.week(date)} {Number(date.slice(-2))}
          </button>
        );
      })}
    </div>
  );
}
```

For a complete popup, spread `rootProps` on a wrapper, `triggerProps` on its button and `panelProps` on a panel rendered when `isOpen` is true. Keep all three refs attached. Map `months` to grids and each `weeks` array to rows. Empty cells contain `null`. Spread `getDayProps(date)` on a button in each occupied cell. For a working example see [DatePicker.tsx](src/DatePicker.tsx).

Keep the popup's `tabIndex={-1}` from `panelProps`. It lets the panel receive focus when you click inside it without adding a stop to the Tab sequence. Otherwise a surrounding dialog or scroll container can take focus and close the popup before a navigation button handles the click.

## API

### Shared props

| Prop | Default | Purpose |
| --- | --- | --- |
| `value`, `defaultValue`, `onChange` | `null` | Controlled or initial selection and commit callback |
| `isOpen`, `isOpenByDefault`, `onOpenChange` | closed | Controlled or initial popup state and requests to change it |
| `today` | Local date | Current day marker. Pass the same date on server and client for SSR |
| `defaultMonth` | Today | ISO date to show when opening an empty field |
| `min`, `max` | Years 0001 through 9999 | Inclusive dates |
| `isDateDisabled(date)` | — | Reject a date |
| `onMonthChange(date)` | — | First day of the first visible month after navigation |
| `numberOfMonths` | `1` for single dates, `2` for ranges | Single dates can opt into two months. Ranges show two columns on desktop and scroll vertically on mobile. |
| `locale`, `weekStartsOn` | `en-US`, `0` | Intl locale and first weekday |
| `showOutsideDays` | `true` | Both components show dimmed, disabled day numbers from adjacent months. Set to `false` to leave those cells blank. |
| `dateFormat` | `DD/MM/YYYY` | Shared field and footer pattern |
| `outputDateFormat` | Display format | Date pattern for the parent and form |
| `formatDate`, `parseDate` | — | Format an ISO date as text or parse custom text back to ISO |
| `formatWeekday`, `formatMonth`, `formatYear`, `formatDayLabel` | Intl | Weekday columns, month and year names, spoken day labels |
| `autoApply` | `false` for components, `true` for hooks | Hide the footer, commit completed picks and close the popup |
| `isInline`, `isDisabled`, `isRequired` | `false` | Always visible, disabled or required |
| `isClearable`, `showToday` | `true`, `false` | Clear controls and optional Today action in the footer |
| `id`, `name`, `form`, `tabIndex` | — | Field identity and form association |
| `triggerRef` | — | Ref to the popup trigger button, useful for focusing invalid fields |
| `aria-label`, `aria-labelledby`, `aria-invalid`, `aria-describedby`, `aria-errormessage` | — | Accessible name, description and errors |
| `placeholder`, `messages`, `icons` | English, built-in SVG | Empty state, text and icon replacements |
| `className`, `classNames`, `style` | — | Root and individual parts |
| `renderDay`, `renderValue`, `panelFooter` | — | Day content, selected value and extra footer content |

### Single and range values

| Field | DatePicker | DateRangePicker |
| --- | --- | --- |
| Value | `string` or `null` | `{ from: string, to: string }` or `null` |
| Form name | `"date"` | `["from", "to"]` |
| `showPresets`, `presetPosition` | — | `true`, `"left"` by default. Also accepts `"right"` |
| `presets` | — | Ordered list of built-in keys and custom ranges |
| Range limits | — | `minDays` defaults to 1, `maxDays` has no upper limit |
| Draft callback | — | `onStartChange(date)` receives the first day and then `null` on completion or cancellation |

### Hook results

| Members | Purpose |
| --- | --- |
| `value`, `isoValue`, `label` | Confirmed value in output format, its ISO equivalent and field text |
| `start`, `active` | Pending range start and keyboard cursor in ISO format |
| `months`, `weekdays` | Visible calendar data, empty while closed |
| `format`, `print`, `messages` | Locale helpers, chosen formatter and resolved messages |
| `isOpen`, `open()`, `close()` | Popup visibility and actions |
| `pick(day)`, `select(value)`, `canSelect(value)` | Pick one day or validate and select a complete value |
| `candidate`, `footerLabel`, `canApply`, `apply()` | Preview and confirm a manual selection. `candidate` uses ISO dates |
| `clear()`, `canClear` | Remove the selection |
| `previous()`, `next()`, `goToMonth(date)` | Calendar navigation |
| `firstMonth`, `lastMonth`, `canGoBack`, `canGoForward` | Navigation bounds |
| `rootProps`, `triggerProps`, `panelProps` | Behavior for custom controls |
| `getDayProps(date)`, `getDayState(date)` | Button behavior and state for one day |

### Date utilities

`today()` returns a local ISO date. `isDate(value)` checks calendar validity. `weekday(date)` returns 0 through 6. `addDays(date, n)` and `addMonths(date, n)` accept signed offsets. Month offsets clamp to the last valid day. `daysBetween(a, b)` returns a signed day difference. Use `daysBetween(from, to) + 1` for the inclusive length.

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space or Down on the trigger | Open the panel |
| Left, Right, Up, Down | Move one day or one week |
| Home, End | First or last day of the current week |
| Page Up, Page Down | Previous or next month |
| Shift + Page Up, Shift + Page Down | Previous or next year |
| Enter or Space on a day | Pick a day |
| Arrows in the month or year picker | Move between choices |
| Page Up or Page Down in the month or year picker | Move by a year or a page of years |
| Escape | Close the month or year picker first. Otherwise cancel the draft and close a popup |
| Backspace or Delete on the trigger | Clear when allowed |
| Tab, Shift + Tab | Move between controls |

## Performance

The two pickers share a calendar engine. A closed popup builds no day grid. The components use `React.memo`, and each day compares its own state. Keep arrays, callbacks and objects stable where you want to skip parent updates. Put static presets outside a component and use `useMemo` or `useCallback` for values that depend on state.

The [render tests](test/performance.test.tsx) cover 100 closed fields, reopening after navigation and previewing a range. Extending the preview by one day updates the two affected day cells. The selected value and preset rules stay cached during pointer movement. Run `npm run size` to measure minified gzip bytes for the hooks and components with React external. The CSS is a separate import. Demo dependencies are development-only.

## Development

Use Node 24 and Chrome. Run these commands from the project root.

| Command | Result |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run dev` | Start the examples, docs and macOS demo |
| `npm run check` | Check library, demo and test types |
| `npm test` | Run browser tests including keyboard, accessibility and render checks |
| `npm run pictures` | Refresh README screenshots from the live examples |
| `npm run dist` | Build the distributable ES modules, CSS and declarations |
| `npm run site` | Build the demo and README-based documentation into `demo/dist/` |
| `npm run build` | Build both the package and the site |
| `npm run size` | Measure a production consumer with Vite and gzip |

## License

[MIT](LICENSE) © 2026 vinhga.
