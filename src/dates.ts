/** Calendar dates are ISO strings. UTC is used only to do Gregorian arithmetic. */
export type CalendarDate = string;
export type DateRange = { from: CalendarDate; to: CalendarDate };

export const firstDay = '0001-01-01';
export const lastDay = '9999-12-31';
const dayMs = 86_400_000;
const two = (n: number) => String(n).padStart(2, '0');

export function today(now = new Date()): CalendarDate {
  return [String(now.getFullYear()).padStart(4, '0'), two(now.getMonth() + 1), two(now.getDate())].join('-');
}

export function isDate(value: unknown): value is CalendarDate {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(value) || value < firstDay) return false;
  const stamp = Date.parse(value);
  return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0, 10) === value;
}

export function check(date: string) {
  if (!isDate(date)) throw new RangeError('Expected a valid date in YYYY-MM-DD format.');
  return date;
}

export function clamp(date: string, min: string, max: string) {
  return date < min ? min : date > max ? max : date;
}

export function addDays(date: string, steps: number): CalendarDate {
  const ms = Date.parse(check(date)) + steps * dayMs;
  if (!Number.isInteger(steps) || ms < Date.parse(firstDay) || ms > Date.parse(lastDay)) {
    throw new RangeError('Day offset is outside the calendar.');
  }
  return new Date(ms).toISOString().slice(0, 10);
}

export const daysBetween = (from: string, to: string) =>
  (Date.parse(check(to)) - Date.parse(check(from))) / dayMs;
export const weekday = (date: string) => new Date(date).getUTCDay();
export const dayOfMonth = (date: string) => Number(date.slice(-2));
export const monthStart = (date: string) => date.slice(0, 8) + '01';
export const monthNumber = (date: string) =>
  (Number(date.slice(0, 4)) - 1) * 12 + Number(date.slice(5, 7)) - 1;
export const monthDate = (n: number) =>
  String(Math.floor(n / 12) + 1).padStart(4, '0') + '-' + two((n % 12) + 1) + '-01';
export function monthLength(n: number) {
  return n === monthNumber(lastDay) ? 31 : daysBetween(monthDate(n), monthDate(n + 1));
}

export function addMonths(date: string, steps: number): CalendarDate {
  const n = monthNumber(check(date)) + steps;
  if (!Number.isInteger(n) || n < 0 || n > monthNumber(lastDay))
    throw new RangeError('Month offset is outside the calendar.');
  return monthDate(n).slice(0, 8) + two(Math.min(dayOfMonth(date), monthLength(n)));
}

export function weeksFor(n: number, weekStart: number) {
  const first = monthDate(n);
  const count = monthLength(n);
  const offset = (weekday(first) - weekStart + 7) % 7;
  return Array.from({ length: Math.ceil((count + offset) / 7) }, (_, row) =>
    Array.from({ length: 7 }, (_, column) => {
      const day = row * 7 + column - offset + 1;
      return day < 1 || day > count ? null : first.slice(0, 8) + two(day);
    }),
  );
}

export const ordered = (a: string, b: string): DateRange =>
  a <= b ? { from: a, to: b } : { from: b, to: a };

function makeFormatters(locale: string) {
  const make = (options: Intl.DateTimeFormatOptions) => {
    let formatter: Intl.DateTimeFormat | undefined;
    return (date: string) => {
      formatter ??= new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC', calendar: 'gregory' });
      return formatter.format(Date.parse(date));
    };
  };
  return {
    short: make({ month: 'short', day: 'numeric', year: 'numeric' }),
    full: make({ dateStyle: 'full' }),
    month: make({ month: 'long', year: 'numeric' }),
    week: make({ weekday: 'short' }),
    monthName: make({ month: 'long' }),
    year: make({ year: 'numeric' }),
  };
}

// A table of closed pickers shares formatters and never constructs a month grid.
const byLocale = new Map<string, ReturnType<typeof makeFormatters>>();
export function formatters(locale: string) {
  const cached = byLocale.get(locale);
  if (cached) return cached;
  const format = makeFormatters(locale);
  if (byLocale.size >= 12) byLocale.clear();
  byLocale.set(locale, format);
  return format;
}

const tokens = /YYYY|yyyy|YY|yy|MM|M|DD|dd|D|d/g;

export function datePattern(pattern: string) {
  return (date: string) =>
    pattern.replace(tokens, (token) => {
      switch (token.toUpperCase()) {
        case 'YYYY':
          return date.slice(0, 4);
        case 'YY':
          return date.slice(2, 4);
        case 'MM':
          return date.slice(5, 7);
        case 'M':
          return String(Number(date.slice(5, 7)));
        case 'DD':
          return date.slice(-2);
        default:
          return String(dayOfMonth(date));
      }
    });
}

// Parse the configured order explicitly. Date.parse interprets many day-first strings as US dates.
export function dateParser(pattern: string) {
  const parts = new Set<string>();
  const source = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(tokens, (token) => {
    const part = token[0]!.toUpperCase();
    if (parts.has(part)) throw new RangeError('Repeated date token in ' + pattern);
    parts.add(part);
    const length = token.length === 1 ? '1,2' : token.length;
    return '(?<' + part + '>\\d{' + length + '})';
  });
  if (parts.size !== 3 || /(?:^|[^Dd])[Dd]M(?!M)|(?:^|[^M])M[Dd](?![Dd])/.test(pattern))
    throw new RangeError('Use an unambiguous day, month and year in outputDateFormat.');
  const matcher = new RegExp('^' + source + '$');
  return (text: string): CalendarDate => {
    const fields = matcher.exec(text)?.groups;
    if (fields) {
      const year = fields.Y!.length === 2 ? '20' + fields.Y : fields.Y;
      const iso = [year, fields.M!.padStart(2, '0'), fields.D!.padStart(2, '0')].join('-');
      if (isDate(iso)) return iso;
    } else if (isDate(text)) {
      // Existing callers and calendar utilities can still supply ISO values.
      return text;
    }
    throw new RangeError('Expected a valid date in ' + pattern + ' format.');
  };
}
