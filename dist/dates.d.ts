/** Calendar dates are ISO strings. UTC is used only to do Gregorian arithmetic. */
export type CalendarDate = string;
export type DateRange = {
    from: CalendarDate;
    to: CalendarDate;
};
export declare const firstDay = "0001-01-01";
export declare const lastDay = "9999-12-31";
export declare function today(now?: Date): CalendarDate;
export declare function isDate(value: unknown): value is CalendarDate;
export declare function check(date: string): string;
export declare function clamp(date: string, min: string, max: string): string;
export declare function addDays(date: string, steps: number): CalendarDate;
export declare const daysBetween: (from: string, to: string) => number;
export declare const weekday: (date: string) => number;
export declare const dayOfMonth: (date: string) => number;
export declare const monthStart: (date: string) => string;
export declare const monthNumber: (date: string) => number;
export declare const monthDate: (n: number) => string;
export declare function monthLength(n: number): number;
export declare function addMonths(date: string, steps: number): CalendarDate;
export declare function weeksFor(n: number, weekStart: number): (string | null)[][];
export declare const ordered: (a: string, b: string) => DateRange;
export declare function formatters(locale: string): {
    short: (date: string) => string;
    full: (date: string) => string;
    month: (date: string) => string;
    week: (date: string) => string;
    monthName: (date: string) => string;
    year: (date: string) => string;
};
export declare function datePattern(pattern: string): (date: string) => string;
export declare function dateParser(pattern: string): (text: string) => CalendarDate;
