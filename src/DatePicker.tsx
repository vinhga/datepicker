import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { addDays, dayOfMonth, firstDay, lastDay, monthStart, type DateRange } from './dates.js';
import { Navigation } from './Navigation.js';
import { defaultPresets, presetRange } from './presets.js';
import type { Appearance, DayState, DatePart, DatePickerProps, DateRangePickerProps } from './types.js';
import { useDatePicker, useRangeCalendar } from './useDatePicker.js';

type Picker = ReturnType<typeof useDatePicker> | ReturnType<typeof useRangeCalendar>;
const join = (...items: (string | undefined)[]) => items.filter(Boolean).join(' ');

function Icon({ name }: { name: 'previous' | 'next' | 'clear' | 'calendar' }) {
  const paths = {
    previous: 'M14.5 5 7.5 12l7 7',
    next: 'M9.5 5 16.5 12l-7 7',
    clear: 'm6 6 12 12M18 6 6 18',
    calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 15h2',
  };
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

const OutsideDay = /* @__PURE__ */ memo(function OutsideDay({
  month,
  offset,
  className,
}: {
  month: string;
  offset: number;
  className: string;
}) {
  if (offset < 0 ? month === firstDay : month === monthStart(lastDay)) return <td />;
  return (
    <td>
      <button type="button" className={className} disabled aria-hidden="true" data-outside>
        {dayOfMonth(addDays(month, offset))}
      </button>
    </td>
  );
});

const Day = /* @__PURE__ */ memo(function Day({
  date,
  propsFor,
  className,
  renderDay,
  ...state
}: DayState & {
  date: string;
  propsFor: Picker['dayProps'];
  className: string;
  renderDay: Appearance<string>['renderDay'];
}) {
  return (
    <td aria-selected={state.isSelected}>
      <button {...propsFor(date, state)} className={className}>
        {renderDay ? renderDay(date, state) : dayOfMonth(date)}
      </button>
    </td>
  );
});

type ViewProps = Omit<Appearance<never>, 'renderValue'> & {
  presetPosition?: DateRangePickerProps['presetPosition'];
  picker: Picker;
  isClearable?: boolean;
  display?: ReactNode;
  presetList?: ReactNode;
  fields: [string, string][];
  form?: string;
  range?: boolean;
};

function MobileDialog({ picker, children }: { picker: Picker; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = picker.triggerProps.ref;
  useLayoutEffect(() => {
    const dialog = ref.current!;
    // WebKit doesn't focus a tapped button. Give the dialog a return target.
    trigger.current?.focus({ preventScroll: true });
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-date][tabindex="0"]')?.focus({ preventScroll: true });
    return () => dialog.close();
  }, [trigger]);

  return (
    <dialog
      ref={ref}
      className="vdate-modal"
      id={picker.panelProps.id}
      aria-label={picker.title}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        picker.close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) picker.close();
      }}
    >
      {children}
    </dialog>
  );
}

function Panel({ picker, ...props }: ComponentPropsWithoutRef<'div'> & { picker: Picker }) {
  const panel = picker.panelProps.ref;
  useEffect(() => {
    if (window.matchMedia('(hover: hover)').matches) return;
    const node = panel.current!;
    // Touch scrolling can continue after the finger lifts. Only show the moving scrollbar.
    let current: HTMLElement | null = null;
    let timer: number;
    const hide = () => {
      current?.removeAttribute('data-scrolling');
      current = null;
    };
    const show = (event: Event) => {
      const target = event.target;
      if (
        !(target instanceof HTMLElement) ||
        !target.matches('.vdate-panel, .vdate-months, .vdate-presets, .vdate-overlay')
      )
        return;
      if (current !== target) {
        hide();
        current = target;
        current.setAttribute('data-scrolling', '');
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(hide, 550);
    };
    node.addEventListener('scroll', show, true);
    return () => {
      node.removeEventListener('scroll', show, true);
      window.clearTimeout(timer);
      hide();
    };
  }, [panel, picker.mobile]);
  if (!picker.mobile) return <div {...picker.panelProps} {...props} />;
  return (
    <MobileDialog picker={picker}>
      <div ref={picker.panelProps.ref} onPointerLeave={picker.panelProps.onPointerLeave} {...props} />
    </MobileDialog>
  );
}

function View({
  picker,
  fields,
  form,
  range,
  display,
  placeholder,
  className,
  classNames,
  icons,
  showToday = false,
  showOutsideDays = true,
  isClearable = true,
  presetPosition = 'left',
  style,
  presetList,
  renderDay,
  panelFooter,
}: ViewProps) {
  const { rangeFields, messages, start, isInline, isOpen, isDisabled, title, today, months, autoApply } =
    picker;
  const part = (name: DatePart) => join('vdate-' + name, classNames?.[name]);
  const navigation = (date?: string) => (
    <Navigation
      className={part('nav')}
      picker={picker}
      date={date}
      previous={icons?.previous ?? <Icon name="previous" />}
      next={icons?.next ?? <Icon name="next" />}
      close={icons?.clear ?? <Icon name="clear" />}
    />
  );
  const value = display ?? picker.label;
  // Checking a distant date can require scanning every intervening day.
  const todayDisabled = useMemo(
    () => isOpen && !autoApply && showToday && picker.getDayState(today).isDisabled,
    [isOpen, autoApply, showToday, start, today, picker.canSelect, rangeFields],
  );
  return (
    <div {...picker.rootProps} className={join('vdate', className)} style={style}>
      {!isInline && (
        <>
          <button
            {...picker.triggerProps}
            className={part('trigger')}
            data-placeholder={!picker.value || undefined}
            aria-description={picker.label || undefined}
          >
            <span aria-hidden="true">{icons?.calendar ?? <Icon name="calendar" />}</span>
            <span>{picker.value ? value : (placeholder ?? title)}</span>
          </button>
          {picker.canClear && (
            <button
              type="button"
              className={part('clear')}
              aria-label={messages.clear}
              onClick={picker.clear}
            >
              {icons?.clear ?? <Icon name="clear" />}
            </button>
          )}
        </>
      )}
      {fields.map(([name, content]) => (
        <input key={name} type="hidden" name={name} value={content} form={form} disabled={isDisabled} />
      ))}
      {picker.isRequired && !isDisabled && !picker.value && (
        <select
          required
          multiple
          aria-hidden="true"
          tabIndex={-1}
          className="vdate-required"
          form={form}
          onFocus={() =>
            queueMicrotask(() => {
              if (isInline)
                picker.panelProps.ref.current
                  ?.querySelector<HTMLElement>('[data-date][tabindex="0"]')
                  ?.focus();
              else picker.triggerProps.ref.current?.focus();
            })
          }
        />
      )}
      {isOpen && (
        <Panel
          picker={picker}
          className={part('panel')}
          data-count={picker.onMonthScroll ? 1 : months.length}
          data-scroll={picker.onMonthScroll ? true : undefined}
          data-sidebar={presetList ? presetPosition : undefined}
        >
          <div className="vdate-content">
            {picker.mobile && (
              <div className="vdate-heading">
                <strong>{title}</strong>
                <button type="button" aria-label={messages.close} onClick={picker.close}>
                  {icons?.clear ?? <Icon name="clear" />}
                </button>
              </div>
            )}
            {presetList && <div className={part('presets')}>{presetList}</div>}
            {rangeFields && (
              <div className="vdate-range-fields" aria-live="polite">
                {(['from', 'to'] as const).map((field) => {
                  const date = rangeFields[field];
                  return (
                    <button
                      type="button"
                      key={field}
                      aria-pressed={rangeFields.active === field}
                      disabled={isDisabled}
                      onClick={() => rangeFields.edit(field)}
                    >
                      <span>{messages[field]}</span>
                      <strong>{date ? picker.print(date) : '—'}</strong>
                    </button>
                  );
                })}
              </div>
            )}
            <div className="vdate-calendar">
              {!picker.onMonthScroll && navigation()}
              <div className={part('months')} onScroll={picker.onMonthScroll}>
                {months.map((month) => {
                  const firstColumn = month.weeks[0]!.indexOf(month.date);
                  const table = (
                    <table
                      key={month.date}
                      className={part('grid')}
                      role="grid"
                      aria-label={month.title}
                      aria-multiselectable={range || undefined}
                    >
                      <thead>
                        <tr>
                          {picker.weekdays.map((name, i) => (
                            <th key={i} scope="col">
                              {name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {month.weeks.map((week, i) => (
                          <tr key={i}>
                            {week.map((date, column) => {
                              if (!date) {
                                if (!showOutsideDays) return <td key={column} />;
                                return (
                                  <OutsideDay
                                    key={column}
                                    month={month.date}
                                    offset={i * 7 + column - firstColumn}
                                    className={part('day')}
                                  />
                                );
                              }
                              return (
                                <Day
                                  key={column}
                                  {...picker.getDayState(date)}
                                  date={date}
                                  propsFor={picker.dayProps}
                                  className={part('day')}
                                  renderDay={renderDay}
                                />
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  );
                  if (!picker.onMonthScroll) return table;
                  return (
                    <div key={month.date} data-month={month.date}>
                      {navigation(month.date)}
                      {table}
                    </div>
                  );
                })}
              </div>
              {!autoApply && (
                <div className={part('footer')} data-mobile={picker.smallScreen || undefined}>
                  {!picker.smallScreen && <span aria-live="polite">{picker.footerLabel || title}</span>}
                  <div className="vdate-actions">
                    {showToday && (
                      <button type="button" disabled={todayDisabled} onClick={() => picker.pick(today)}>
                        {messages.today}
                      </button>
                    )}
                    {isClearable && (
                      <button
                        type="button"
                        onClick={picker.clear}
                        disabled={isDisabled || (!picker.canClear && !start && !picker.candidate)}
                      >
                        {messages.clear}
                      </button>
                    )}
                    <button
                      type="button"
                      className="vdate-apply"
                      disabled={!picker.canApply}
                      onClick={picker.apply}
                    >
                      {messages.apply}
                    </button>
                  </div>
                  {panelFooter}
                </div>
              )}
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}

function usePresets(
  { presets = defaultPresets, showPresets = true, weekStartsOn = 0 }: DateRangePickerProps,
  picker: ReturnType<typeof useRangeCalendar>,
) {
  const { isOpen, canSelect, candidate, start, messages, today } = picker;
  const options = useMemo(() => {
    if (!isOpen || !showPresets) return;
    return presets.map((item) => {
      const { label, value } =
        typeof item === 'string'
          ? { label: messages[item], value: presetRange(item, today, weekStartsOn) }
          : item;
      return { label, value, disabled: !value || !canSelect(value) };
    });
  }, [isOpen, showPresets, presets, today, weekStartsOn, messages, canSelect]);
  if (!options?.length) return null;
  const active =
    start || !candidate
      ? -1
      : options.findIndex(({ value }) => value?.from === candidate.from && value.to === candidate.to);
  return (
    <>
      <button
        type="button"
        aria-pressed={active === -1}
        disabled={picker.isDisabled}
        onClick={picker.chooseCustom}
      >
        {picker.messages.custom}
      </button>
      {options.map(({ label, value, disabled }, index) => (
        <button
          key={label}
          type="button"
          aria-pressed={index === active}
          disabled={disabled}
          onClick={() => value && picker.select(value)}
        >
          {label}
        </button>
      ))}
    </>
  );
}

export const DatePicker = /* @__PURE__ */ memo(function DatePicker(props: DatePickerProps) {
  const picker = useDatePicker({ ...props, autoApply: props.autoApply ?? false });
  const { name, renderValue } = props;
  const date = picker.value;
  const display = useMemo(
    () => !props.isInline && date && renderValue?.(date),
    [props.isInline, date, renderValue],
  );
  return (
    <View {...props} picker={picker} fields={name ? [[name, picker.value ?? '']] : []} display={display} />
  );
});

export const DateRangePicker = /* @__PURE__ */ memo(function DateRangePicker(props: DateRangePickerProps) {
  const picker = useRangeCalendar({ ...props, autoApply: props.autoApply ?? false });
  const { name, renderValue } = props;
  const dates: DateRange | null = picker.value;
  const display = useMemo(
    () => !props.isInline && dates && renderValue?.(dates),
    [props.isInline, dates, renderValue],
  );
  return (
    <View
      {...props}
      picker={picker}
      range
      fields={
        name
          ? [
              [name[0], dates?.from ?? ''],
              [name[1], dates?.to ?? ''],
            ]
          : []
      }
      display={display}
      presetList={usePresets(props, picker)}
    />
  );
});
