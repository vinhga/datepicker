import { StrictMode, type ReactNode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  DatePicker,
  DateRangePicker,
  addMonths,
  daysBetween,
  weekday,
  useDatePicker,
  type DateRange,
} from '../src/index.js';
import '../src/style.css';
import { now, later, week, weekend, ranges } from './data.js';
import './demo.css';

function Example({
  title,
  docs,
  note,
  children,
  wide,
}: {
  title: string;
  docs: string;
  note: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <section className={wide ? 'inline' : undefined}>
      <h2>
        {title}
        <a href={`./docs.html#${docs}`} aria-label={`Docs for ${title}`}>
          Docs
        </a>
      </h2>
      <p>{note}</p>
      {children}
    </section>
  );
}

function Controlled() {
  const [dates, setDates] = useState<DateRange | null>(week);
  return (
    <>
      <DateRangePicker
        aria-label="Report period"
        outputDateFormat="YYYY-MM-DD"
        value={dates}
        onChange={setDates}
      />
      <output className="output">
        {dates ? daysBetween(dates.from, dates.to) + 1 + ' days in this report' : 'No dates selected'}
      </output>
    </>
  );
}

function OutputRange() {
  const [period, setPeriod] = useState<DateRange | null>(() => ({
    from: week.from.split('-').reverse().join('/'),
    to: week.to.split('-').reverse().join('/'),
  }));
  return (
    <>
      <DateRangePicker aria-label="Stay" value={period} onChange={setPeriod} />
      <output className="output">Parent value · {JSON.stringify(period)}</output>
    </>
  );
}

function OutputDate() {
  const [date, setDate] = useState<string | null>(now);
  return (
    <>
      <DatePicker
        aria-label="UK date"
        dateFormat="DD/MM/YYYY"
        outputDateFormat="YYYY-MM-DD"
        value={date}
        onChange={setDate}
        weekStartsOn={1}
      />
      <output className="output">Parent value · {date ?? 'null'}</output>
    </>
  );
}

function Form() {
  const [sent, setSent] = useState('');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSent(Array.from(data, ([key, value]) => key + '=' + value).join('&'));
      }}
      onReset={() => setSent('')}
    >
      <label htmlFor="trip">Travel dates</label>
      <DateRangePicker id="trip" name={['from', 'to']} isRequired />
      <button type="submit">Send</button>
      <button type="reset">Reset</button>
      <output>{sent}</output>
    </form>
  );
}

function InDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="launcher" type="button" onClick={() => ref.current?.showModal()}>
        Open dialog
      </button>
      <dialog ref={ref} aria-labelledby="dialog-title">
        <h3 id="dialog-title">Reschedule delivery</h3>
        <DatePicker aria-label="New delivery date" min={now} defaultValue={later(5)} />
        <button type="button" onClick={() => ref.current?.close()}>
          Done
        </button>
      </dialog>
    </>
  );
}

function Days() {
  const picker = useDatePicker({ isInline: true, defaultValue: now });
  return (
    <div className="headless" role="group" aria-label="Next seven days">
      {Array.from({ length: 7 }, (_, i) => {
        const date = later(i);
        return (
          <button
            key={date}
            aria-label={picker.format.full(date)}
            aria-pressed={picker.isoValue === date}
            onClick={() => picker.pick(date)}
          >
            {picker.format.week(date)}
            <b>{Number(date.slice(-2))}</b>
          </button>
        );
      })}
    </div>
  );
}

function LocaleExample() {
  const [side, setSide] = useState<'left' | 'right' | 'hidden'>('left');
  const [vi, setVi] = useState(false);
  return (
    <>
      <div className="picker-settings">
        <div role="group" aria-label="Language">
          <button type="button" aria-pressed={!vi} onClick={() => setVi(false)}>
            English
          </button>
          <button type="button" aria-pressed={vi} onClick={() => setVi(true)}>
            Vietnamese
          </button>
        </div>
        <div role="group" aria-label="Preset position">
          {(
            [
              ['left', 'Left'],
              ['right', 'Right'],
              ['hidden', 'Hide'],
            ] as const
          ).map(([key, text]) => (
            <button key={key} type="button" aria-pressed={side === key} onClick={() => setSide(key)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      <DateRangePicker
        aria-label={vi ? 'Khoảng ngày' : 'Localized dates'}
        locale={vi ? 'vi-VN' : 'en-US'}
        weekStartsOn={1}
        defaultValue={week}
        dateFormat="DD/MM/YYYY"
        showPresets={side !== 'hidden'}
        presetPosition={side === 'right' ? 'right' : 'left'}
        formatWeekday={vi ? (date) => (weekday(date) ? 'T' + (weekday(date) + 1) : 'CN') : undefined}
        formatMonth={vi ? (date) => 'Tháng ' + Number(date.slice(5, 7)) : undefined}
        messages={vi ? { custom: 'Tự chọn' } : undefined}
      />
    </>
  );
}

function App() {
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  return (
    <main style={{ colorScheme: dark ? 'dark' : 'light' }}>
      <header>
        <h1>@vinhga/datepicker</h1>
        <a href="./docs.html">Docs</a>
        <a href="./macos.html">macOS look</a>
        <a href="https://github.com/vinhga/datepicker">GitHub</a>
        <button onClick={() => setDark(!dark)}>{dark ? 'Light' : 'Dark'}</button>
      </header>
      <div className="examples">
        <Example title="Single date" docs="single-date" note="Choose a day, then confirm with Apply.">
          <DatePicker aria-label="Delivery date" />
        </Example>
        <Example
          title="Date range"
          docs="date-range"
          note="Pick two dates or a preset. Apply confirms and Escape cancels."
        >
          <OutputRange />
        </Example>
        <Example
          title="Auto apply · Single date"
          docs="auto-apply"
          note="Pick a day to save and close immediately."
        >
          <DatePicker aria-label="Auto apply date" autoApply defaultValue={now} />
        </Example>
        <Example
          title="Auto apply · Date range"
          docs="auto-apply"
          note="Pick two days or one preset to save and close."
        >
          <DateRangePicker aria-label="Auto apply range" autoApply />
        </Example>
        <Example
          title="Language and presets"
          docs="formatting"
          note="Choose a language and preset position, then open the calendar."
        >
          <LocaleExample />
        </Example>
        <Example title="Presets" docs="presets" note="Built-in and custom periods on the right.">
          <DateRangePicker
            aria-label="Quick ranges"
            presetPosition="right"
            presets={['today', 'thisWeek', ...ranges]}
            placeholder="Choose a period"
          />
        </Example>
        <Example title="Two months" docs="two-months" note="Click a month or year heading to change it.">
          <DateRangePicker
            aria-label="Two months"
            showPresets={false}
            defaultValue={{ from: now.slice(0, 8) + '25', to: addMonths(now, 1).slice(0, 8) + '05' }}
          />
        </Example>
        <Example title="Weekdays only" docs="limits" note="Business days within the next four weeks.">
          <DatePicker
            aria-label="Appointment"
            min={now}
            max={later(27)}
            isDateDisabled={weekend}
            weekStartsOn={1}
          />
        </Example>
        <Example title="Length limits" docs="limits" note="Pick a stay of 2 to 7 days, including both ends.">
          <DateRangePicker aria-label="Limited stay" minDays={2} maxDays={7} />
        </Example>
        <Example
          title="Date format"
          docs="formatting"
          note="The field and footer show DD/MM/YYYY. Apply sends YYYY-MM-DD."
        >
          <OutputDate />
        </Example>
        <Example title="Custom days" docs="custom-days" note="Each available day shows a sample price.">
          <DatePicker
            className="prices"
            aria-label="Ticket date"
            min={now}
            defaultValue={later(2)}
            renderDay={(day, state) => (
              <>
                {Number(day.slice(-2))}
                {!state.isDisabled && (
                  <small className="cost">${70 + ((Number(day.slice(-2)) * 13) % 41)}</small>
                )}
              </>
            )}
          />
        </Example>
        <Example title="Theme" docs="css-variables" note="Rounded controls with a pale blue background.">
          <div className="theme">
            <DatePicker aria-label="Themed date" defaultValue={now} />
          </div>
        </Example>
        <Example title="Custom value" docs="custom-value" note="A compact label for a billing cycle.">
          <DateRangePicker
            aria-label="Billing cycle"
            outputDateFormat="YYYY-MM-DD"
            defaultValue={week}
            renderValue={({ from, to }) => (
              <b>
                {daysBetween(from, to) + 1} days from {from}
              </b>
            )}
          />
        </Example>
        <Example
          title="Controlled range"
          docs="controlled-values"
          note="The page owns both dates and calculates the total."
        >
          <Controlled />
        </Example>
        <Example
          title="Your own markup"
          docs="headless-hooks"
          note="The same selection logic in a row of seven buttons."
        >
          <Days />
        </Example>
        <Example title="States" docs="states" note="Disabled and invalid fields.">
          <div className="states">
            <DatePicker aria-label="Disabled date" isDisabled defaultValue={now} />
            <DatePicker aria-label="Required date" aria-invalid placeholder="Delivery date required" />
          </div>
        </Example>
        <Example title="Form" docs="forms" note="Both dates are required. Try sending an empty form.">
          <Form />
        </Example>
        <Example title="Dialog" docs="dialogs" note="The calendar opens above a native dialog.">
          <InDialog />
        </Example>
        <Example
          title="Inline calendar"
          docs="inline-calendar"
          note="Always visible, with a preview of your second pick."
          wide
        >
          <DateRangePicker aria-label="Inline report dates" isInline defaultValue={week} />
        </Example>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
