import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { monthDate, monthNumber } from './dates.js';
import type { useDatePicker } from './useDatePicker.js';

type NavigationProps = {
  picker: Pick<
    ReturnType<typeof useDatePicker>,
    | 'months'
    | 'active'
    | 'messages'
    | 'firstMonth'
    | 'lastMonth'
    | 'format'
    | 'goToMonth'
    | 'canGoBack'
    | 'canGoForward'
    | 'previous'
    | 'next'
    | 'isDisabled'
  >;
  date?: string;
  previous: ReactNode;
  next: ReactNode;
  close: ReactNode;
  className: string;
};

type Mode = 'month' | 'year';
type Page = { mode: Mode; column: number; year: number };

export function Navigation({ picker, date, previous, next, close, className }: NavigationProps) {
  const { format, messages, isDisabled } = picker;
  const months = date ? [{ date }] : picker.months;
  const offscreen = date && monthNumber(date) !== monthNumber(picker.active);
  const [page, setPage] = useState<Page | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const column = page?.column ?? 0;
  const current = monthNumber(months[column]?.date ?? months[0]!.date);
  const year = Math.floor(current / 12) + 1;
  const min = monthNumber(picker.firstMonth) + column;
  const max = monthNumber(picker.lastMonth) + column;
  const byMonth = page?.mode === 'month';
  const step = byMonth ? 1 : 12;
  const first = page?.year ?? year;
  const last = Math.min(9999, first + step - 1);
  const yearText = (n: number) => format.year(monthDate((n - 1) * 12));
  const canBack = first > Math.floor(min / 12) + 1;
  const canForward = last < Math.floor(max / 12) + 1;
  const open = (mode: Mode, index: number, target: HTMLButtonElement) => {
    opener.current = target;
    const y = Number(months[index]!.date.slice(0, 4));
    setPage({ mode, column: index, year: mode === 'month' ? y : Math.max(1, y - 5) });
  };
  const dismiss = () => setPage(null);
  const turn = (direction: number) => {
    if (page && (direction < 0 ? canBack : canForward))
      setPage({ ...page, year: Math.max(1, first + direction * step) });
  };
  useEffect(() => {
    if (!page) {
      opener.current?.focus({ preventScroll: true });
      opener.current = null;
      return;
    }
    if (isDisabled || column >= months.length) {
      dismiss();
      return;
    }
    const grid = overlay.current!;
    const target =
      grid.querySelector<HTMLButtonElement>('[aria-pressed="true"]') ??
      grid.querySelector<HTMLButtonElement>('.vdate-options button:enabled');
    target?.focus();
  }, [page, column, months.length, isDisabled]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    } else if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault();
      turn(event.key === 'PageUp' ? -1 : 1);
    } else {
      const buttons = Array.from(
        overlay.current!.querySelectorAll<HTMLButtonElement>('.vdate-options button'),
      );
      const index = buttons.indexOf(event.target as HTMLButtonElement);
      const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
      const offset = delta[event.key];
      if (index < 0 || !offset) return;
      event.preventDefault();
      buttons[index + offset]?.focus();
    }
  };

  return (
    <>
      <div className={className}>
        {!date && (
          <button
            type="button"
            aria-label={messages.previous}
            disabled={!picker.canGoBack}
            onClick={picker.previous}
          >
            {previous}
          </button>
        )}
        {months.map(({ date }, index) => (
          <div className="vdate-caption" key={index}>
            {(['month', 'year'] as const).map((mode) => {
              const text = mode === 'month' ? format.monthName(date) : format.year(date);
              return (
                <button
                  key={mode}
                  tabIndex={offscreen ? -1 : undefined}
                  type="button"
                  aria-label={
                    text.toLowerCase().startsWith(messages[mode].toLowerCase())
                      ? text
                      : messages[mode] + ' ' + text
                  }
                  disabled={isDisabled}
                  onClick={(event) => open(mode, index, event.currentTarget)}
                >
                  {text}
                </button>
              );
            })}
          </div>
        ))}
        {!date && (
          <button
            type="button"
            aria-label={messages.next}
            disabled={!picker.canGoForward}
            onClick={picker.next}
          >
            {next}
          </button>
        )}
      </div>
      {page && (
        <div
          className="vdate-overlay"
          role="group"
          aria-label={messages[page.mode]}
          ref={overlay}
          onKeyDown={onKeyDown}
        >
          <div className="vdate-toolbar">
            <button
              type="button"
              aria-label={byMonth ? messages.previousYear : messages.previousYears}
              disabled={!canBack}
              onClick={() => turn(-1)}
            >
              {previous}
            </button>
            <strong aria-live="polite">
              {byMonth ? yearText(first) : yearText(first) + messages.separator + yearText(last)}
            </strong>
            <button
              type="button"
              aria-label={byMonth ? messages.nextYear : messages.nextYears}
              disabled={!canForward}
              onClick={() => turn(1)}
            >
              {next}
            </button>
            <button type="button" aria-label={messages.close} onClick={dismiss}>
              {close}
            </button>
          </div>
          <div className="vdate-options">
            {Array.from({ length: byMonth ? 12 : last - first + 1 }, (_, i) => {
              const n = byMonth ? (first - 1) * 12 + i : (first + i - 1) * 12 + (current % 12);
              const disabled = byMonth
                ? n < min || n > max
                : first + i < Math.floor(min / 12) + 1 || first + i > Math.floor(max / 12) + 1;
              return (
                <button
                  key={n}
                  type="button"
                  disabled={disabled}
                  aria-pressed={n === current}
                  onClick={() => {
                    picker.goToMonth(monthDate(Math.max(min, Math.min(max, n)) - column));
                    dismiss();
                  }}
                >
                  {byMonth ? format.monthName(monthDate(n)) : yearText(first + i)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
