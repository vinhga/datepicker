import type { ComponentPropsWithoutRef, CSSProperties, ReactNode, Ref } from 'react';
import type { CalendarDate, DateRange } from './dates.js';
export interface DateMessages {
    previous: string;
    next: string;
    previousYear: string;
    nextYear: string;
    previousYears: string;
    nextYears: string;
    month: string;
    year: string;
    clear: string;
    close: string;
    apply: string;
    custom: string;
    today: string;
    yesterday: string;
    thisWeek: string;
    lastWeek: string;
    thisMonth: string;
    lastMonth: string;
    thisYear: string;
    chooseDate: string;
    chooseRange: string;
    chooseEnd: string;
    from: string;
    to: string;
    separator: string;
}
export type DatePart = 'trigger' | 'clear' | 'panel' | 'nav' | 'months' | 'grid' | 'day' | 'footer' | 'presets';
export type DayState = {
    isActive: boolean;
    isToday: boolean;
    isDisabled: boolean;
    isSelected: boolean;
    isStart: boolean;
    isEnd: boolean;
    isInRange: boolean;
    isPreview: boolean;
};
export interface CalendarOptions extends Pick<ComponentPropsWithoutRef<'button'>, 'id' | 'aria-label' | 'aria-labelledby' | 'aria-invalid' | 'aria-describedby' | 'aria-errormessage' | 'form' | 'tabIndex'> {
    min?: CalendarDate;
    max?: CalendarDate;
    triggerRef?: Ref<HTMLButtonElement>;
    today?: CalendarDate;
    defaultMonth?: CalendarDate;
    numberOfMonths?: 1 | 2;
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    locale?: string;
    isDateDisabled?: (date: CalendarDate) => boolean;
    isDisabled?: boolean;
    isClearable?: boolean;
    isRequired?: boolean;
    isInline?: boolean;
    isOpen?: boolean;
    isOpenByDefault?: boolean;
    onOpenChange?: (open: boolean) => void;
    onMonthChange?: (firstDay: CalendarDate) => void;
    autoApply?: boolean;
    dateFormat?: string;
    outputDateFormat?: string;
    parseDate?: (value: string) => CalendarDate;
    formatWeekday?: (date: CalendarDate) => string;
    formatMonth?: (date: CalendarDate) => string;
    formatYear?: (date: CalendarDate) => string;
    formatDayLabel?: (date: CalendarDate) => string;
    formatDate?: (date: CalendarDate) => string;
    messages?: Partial<DateMessages>;
}
export interface Selection<T> {
    value?: T | null;
    defaultValue?: T | null;
    onChange?: (value: T | null) => void;
}
export interface RangeRules {
    minDays?: number;
    maxDays?: number;
    onStartChange?: (start: CalendarDate | null) => void;
}
export type UseDatePickerProps = CalendarOptions & Selection<CalendarDate>;
export type UseDateRangePickerProps = Omit<CalendarOptions, 'numberOfMonths'> & Selection<DateRange> & RangeRules & {
    numberOfMonths?: 2;
};
export interface Preset<T> {
    label: string;
    value: T;
}
export interface Appearance<T> {
    placeholder?: ReactNode;
    className?: string;
    classNames?: Partial<Record<DatePart, string>>;
    style?: CSSProperties & {
        [variable: `--${string}`]: string | number;
    };
    icons?: Partial<Record<'calendar' | 'clear' | 'previous' | 'next', ReactNode>>;
    showToday?: boolean;
    showOutsideDays?: boolean;
    renderDay?: (date: CalendarDate, state: DayState) => ReactNode;
    renderValue?: (value: T) => ReactNode;
    panelFooter?: ReactNode;
}
export type DatePickerProps = UseDatePickerProps & Appearance<CalendarDate> & {
    name?: string;
};
export type RangePreset = 'today' | 'yesterday' | 'thisWeek' | 'lastWeek' | 'thisMonth' | 'lastMonth' | 'thisYear';
export type DateRangePickerProps = UseDateRangePickerProps & Appearance<DateRange> & {
    showPresets?: boolean;
    presetPosition?: 'left' | 'right';
    name?: readonly [string, string];
    presets?: readonly (RangePreset | Preset<DateRange>)[];
};
