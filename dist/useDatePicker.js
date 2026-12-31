import { useCallback, useEffect, useId, useImperativeHandle, useMemo, useRef, useState, } from 'react';
import { addDays, addMonths, check, clamp, dateParser, datePattern, daysBetween, firstDay, formatters, lastDay, monthDate, monthNumber, ordered, today as localToday, weekday, weeksFor, } from './dates.js';
import { useHandler } from './useHandler.js';
import { useControlled } from './useControlled.js';
import { getMessages } from './messages.js';
import { useMonthScroll } from './useMonthScroll.js';
import { usePlacement } from './usePlacement.js';
const defaultDateFormat = 'DD/MM/YYYY';
const defaultPrint = datePattern(defaultDateFormat);
const defaultParse = dateParser(defaultDateFormat);
function asRange(value) {
    return typeof value === 'string' ? { from: value, to: value } : value;
}
function useCalendar(props, range, make, scrollMonths = false) {
    const { min = firstDay, max = lastDay, today = localToday(), weekStartsOn = 0, locale = 'en-US', minDays = 1, maxDays = Infinity, isDateDisabled, isDisabled = false, isClearable = true, autoApply = true, isInline = false, isRequired = false, numberOfMonths = 1, } = props;
    if (check(min) > check(max))
        throw new RangeError('min must be on or before max.');
    if (!Number.isInteger(minDays) ||
        minDays < 1 ||
        maxDays < minDays ||
        !(maxDays === Infinity || Number.isInteger(maxDays))) {
        throw new RangeError('Range limits must be positive day counts with minDays <= maxDays.');
    }
    if (!Number.isInteger(weekStartsOn) || weekStartsOn < 0 || weekStartsOn > 6)
        throw new RangeError('Invalid week start.');
    check(today);
    const messages = useMemo(() => getMessages(locale, props.messages), [locale, props.messages]);
    const format = useMemo(() => {
        const base = formatters(locale);
        const monthName = props.formatMonth ?? base.monthName;
        const year = props.formatYear ?? base.year;
        return {
            ...base,
            monthName,
            year,
            month: props.formatMonth || props.formatYear ? (d) => monthName(d) + ' ' + year(d) : base.month,
            week: props.formatWeekday ?? base.week,
            full: props.formatDayLabel ?? base.full,
        };
    }, [locale, props.formatMonth, props.formatYear, props.formatWeekday, props.formatDayLabel]);
    const { dateFormat = defaultDateFormat, outputDateFormat, formatDate, parseDate } = props;
    const print = useMemo(() => formatDate ?? (dateFormat === defaultDateFormat ? defaultPrint : datePattern(dateFormat)), [formatDate, dateFormat]);
    const output = useMemo(() => (outputDateFormat ? datePattern(outputDateFormat) : print), [outputDateFormat, print]);
    const inputPattern = outputDateFormat ?? dateFormat;
    const parse = useMemo(() => parseDate ?? (inputPattern === defaultDateFormat ? defaultParse : dateParser(inputPattern)), [parseDate, inputPattern]);
    // Keep the calendar, preset rules and comparisons in ISO even when the parent uses a different order.
    const convert = (input, transform) => {
        if (input === null)
            return null;
        const dates = asRange(input);
        const from = transform(dates.from);
        return make({ from, to: range ? transform(dates.to) : from });
    };
    const controlled = useMemo(() => (props.value === undefined ? undefined : convert(props.value, parse)), [props.value, parse]);
    const initialValue = useMemo(() => convert(props.defaultValue ?? null, parse), [props.defaultValue, parse]);
    const [value, setValue] = useControlled(controlled, initialValue);
    const outputValue = useMemo(() => convert(value, output), [value, output]);
    const selected = useMemo(() => {
        const dates = value === null ? null : asRange(value);
        if (dates && check(dates.from) > check(dates.to))
            throw new RangeError('A range must start on or before its end.');
        return dates;
    }, [value]);
    // Only Apply promotes a completed draft to the value used by the trigger and form.
    const [pending, setPending] = useState(null);
    const [custom, setCustom] = useState(false);
    const candidate = pending ?? (custom ? null : value);
    const selection = candidate === null ? null : asRange(candidate);
    const [partial, setPartial] = useState(null);
    const start = partial?.date ?? null;
    const [editing, setEditing] = useState(null);
    const [hover, setHover] = useState(null);
    const [requested, setOpen] = useControlled(props.isOpen, props.isOpenByDefault ?? false);
    const isOpen = isInline || (requested && !isDisabled);
    const id = useId();
    const root = useRef(null);
    const panel = useRef(null);
    const trigger = useRef(null);
    useImperativeHandle(props.triggerRef, () => trigger.current, [isInline]);
    const focusDay = useRef(false);
    const { capacity, mobile: smallScreen } = usePlacement(root, panel, isOpen, isInline, !range && numberOfMonths === 2);
    const mobile = smallScreen && !isInline;
    const scrolling = scrollMonths && smallScreen;
    const count = range && !scrolling ? 2 : Math.min(capacity, monthNumber(max) - monthNumber(min) + 1);
    const first = Math.min(monthNumber(min), monthNumber(lastDay) - count + 1);
    const last = Math.max(monthNumber(max), first + count - 1);
    const boundMonth = (n) => Math.max(first, Math.min(n, last - count + 1));
    const initial = clamp(selected?.from ?? check(props.defaultMonth ?? today), min, max);
    // Only store navigation overrides. Reopening renders the selected month on the first pass.
    const [position, setPosition] = useState(null);
    const active = clamp(position?.date ?? initial, min, max);
    const activeMonth = monthNumber(active);
    const month = boundMonth(Math.min(activeMonth, Math.max(position?.page ?? activeMonth, activeMonth - count + 1)));
    // Buffer nearby months above and below the viewport, including their selection limits.
    const gridStart = scrolling ? Math.max(first, month - 3) : month;
    const gridEnd = scrolling ? Math.min(last, month + 3) : month + count - 1;
    // A direct tap starts a fresh range. Tapping a field keeps the opposite date fixed.
    const from = partial ? (partial.field === 'from' ? start : null) : selection?.from;
    const to = partial ? (partial.field === 'to' ? start : null) : selection?.to;
    const target = scrolling ? (editing ?? (partial?.field === 'to' ? 'from' : null)) : null;
    const anchor = target === 'from' ? to : target === 'to' ? from : start;
    const setDraft = (next, field = 'from') => {
        if (next !== start)
            props.onStartChange?.(next === null ? null : output(next));
        setEditing(null);
        setPartial(next ? { field, date: next } : null);
        setHover(null);
    };
    const move = (date, focus = true, destination) => {
        const next = clamp(date, min, max);
        const n = monthNumber(next);
        const page = boundMonth(destination ?? (n < month ? n : n >= month + count ? n - count + 1 : month));
        if (next !== active || page !== month)
            setPosition({ date: next, page });
        setHover(null);
        if (focus)
            focusDay.current = true;
        if (page !== month)
            props.onMonthChange?.(monthDate(page));
    };
    const goToMonth = useHandler((date) => {
        const n = boundMonth(monthNumber(check(date)));
        move(addMonths(active, n - activeMonth), false, n);
    });
    const scroll = useMonthScroll(panel, scrolling ? monthDate(month) : null, goToMonth);
    const rangeFields = scrolling
        ? {
            from,
            to,
            active: target ?? (start ? 'to' : selection ? null : 'from'),
            edit(field) {
                setEditing(field);
                move((field === 'from' ? from : to) ?? start ?? active);
            },
        }
        : null;
    const open = () => {
        if (isDisabled || isOpen)
            return;
        setOpen(true);
        props.onOpenChange?.(true);
    };
    const discard = () => {
        setDraft(null);
        setPending(null);
        setCustom(false);
    };
    const close = (restore = true) => {
        discard();
        if (isInline || !isOpen)
            return;
        if (props.isOpen === undefined)
            setPosition(null);
        setOpen(false);
        props.onOpenChange?.(false);
        if (restore)
            trigger.current?.focus({ preventScroll: true });
    };
    const change = (next) => {
        setValue(next);
        props.onChange?.(convert(next, output));
        close();
    };
    const clear = () => {
        if (isDisabled || !isClearable)
            return;
        if (!isOpen)
            trigger.current?.focus({ preventScroll: true });
        if (value !== null)
            change(null);
        else
            close();
    };
    const unavailable = useCallback((day) => isDisabled || day < min || day > max || Boolean(isDateDisabled?.(day)), [isDisabled, min, max, isDateDisabled]);
    const allowed = useCallback(({ from, to }) => {
        if (check(from) > check(to) || unavailable(from) || unavailable(to))
            return false;
        const length = daysBetween(from, to) + 1;
        if (length < minDays || length > maxDays)
            return false;
        if (isDateDisabled) {
            for (let i = 1; i < length - 1; i++)
                if (isDateDisabled(addDays(from, i)))
                    return false;
        }
        return true;
    }, [unavailable, minDays, maxDays, isDateDisabled]);
    const canSelect = useCallback((next) => allowed(asRange(next)), [allowed]);
    const complete = (next) => {
        if (autoApply)
            change(next);
        else {
            setDraft(null);
            setPending(next);
            setCustom(false);
        }
    };
    const canApply = useMemo(() => !autoApply && isOpen && !start && candidate !== null && canSelect(candidate), [autoApply, isOpen, start, candidate, canSelect]);
    const apply = () => {
        if (canApply && candidate !== null) {
            if (pending !== null)
                change(pending);
            else
                close();
        }
    };
    const chooseCustom = () => {
        if (isDisabled)
            return;
        setDraft(null);
        setPending(null);
        setCustom(true);
        panel.current?.querySelector('[data-date][tabindex="0"]')?.focus({ preventScroll: true });
    };
    const select = useHandler((next) => {
        if (!canSelect(next))
            return;
        const from = asRange(next).from;
        move(from, false, monthNumber(from));
        complete(next);
    });
    // For a draft range, scan each intervening day at most once per direction.
    // A Saturday between the two endpoints blocks every later checkout.
    const bounds = useMemo(() => {
        if (!anchor || !isDateDisabled || !isOpen)
            return null;
        const limit = (step, count) => {
            let offset = 0;
            while (offset < count && offset + 1 < maxDays && !isDateDisabled(addDays(anchor, (offset + 1) * step)))
                offset++;
            return addDays(anchor, offset * step);
        };
        const left = gridStart === first ? min : monthDate(gridStart);
        const right = gridEnd === last ? max : addDays(monthDate(gridEnd + 1), -1);
        return {
            left,
            right,
            invalid: isDateDisabled(anchor),
            min: limit(-1, daysBetween(left, anchor)),
            max: limit(1, daysBetween(anchor, right)),
        };
    }, [anchor, isDateDisabled, isOpen, gridStart, gridEnd, first, last, min, max, maxDays]);
    const blocked = (date) => {
        if (!anchor)
            return unavailable(date);
        if ((target === 'from' && date > anchor) || (target === 'to' && date < anchor))
            return true;
        if (anchor < min || anchor > max)
            return true;
        if (isDisabled || date < min || date > max)
            return true;
        if (bounds && (date < bounds.left || date > bounds.right))
            return !allowed(ordered(anchor, date));
        if (bounds && (date < bounds.min || date > bounds.max || bounds.invalid))
            return true;
        if (minDays === 1 && maxDays === Infinity)
            return false;
        const length = Math.abs(Date.parse(anchor) - Date.parse(date)) / 86_400_000 + 1;
        return length < minDays || length > maxDays;
    };
    const pick = (date) => {
        if (blocked(check(date)))
            return;
        scroll.remember(date);
        move(date, false);
        if (range && !anchor) {
            setPending(null);
            setDraft(date, target ?? 'from');
        }
        else
            complete(make(ordered(anchor ?? date, date)));
    };
    const end = hover ?? active;
    const preview = start && !scrolling && !blocked(end) ? ordered(start, end) : null;
    const shown = start ? (preview ?? { from: start, to: start }) : selection;
    useEffect(() => {
        if (isOpen && !isInline)
            focusDay.current = true;
        if (!isOpen && position)
            setPosition(null);
        if (!scrolling || isDisabled)
            setEditing(null);
        if (((!isOpen || isDisabled) && (start || pending || custom)) || (autoApply && pending))
            discard();
    }, [isOpen, isInline, isDisabled, autoApply, mobile, scrolling]);
    useEffect(() => {
        if (!focusDay.current || !isOpen)
            return;
        const button = panel.current?.querySelector('[data-date="' + active + '"]');
        if (button) {
            focusDay.current = false;
            button.focus({ preventScroll: true });
            if (scrolling)
                button.scrollIntoView({ block: 'nearest' });
        }
    });
    const dismiss = useHandler(() => close(false));
    useEffect(() => {
        const host = root.current;
        if (!isOpen || isInline || !host)
            return;
        const doc = host.ownerDocument;
        const outside = (event) => {
            const path = event.composedPath();
            if (path.includes(host) || (panel.current && path.includes(panel.current)))
                return;
            // A label forwards a click to its button. Let that click toggle the picker once.
            const labels = trigger.current?.labels;
            if (labels && Array.from(labels).some((label) => path.includes(label)))
                return;
            dismiss();
        };
        doc.addEventListener('pointerdown', outside, true);
        return () => doc.removeEventListener('pointerdown', outside, true);
    }, [isOpen, isInline, dismiss]);
    const reset = useHandler(() => {
        setPosition(null);
        setValue(initialValue);
        discard();
        if (!isInline)
            setOpen(false);
    });
    useEffect(() => {
        const form = props.form
            ? root.current?.ownerDocument.getElementById(props.form)
            : root.current?.closest('form');
        form?.addEventListener('reset', reset);
        return () => form?.removeEventListener('reset', reset);
    }, [props.form, isInline, reset]);
    const navigate = (event, date) => {
        const offset = (weekday(date) - weekStartsOn + 7) % 7;
        const steps = {
            ArrowLeft: -1,
            ArrowRight: 1,
            ArrowUp: -7,
            ArrowDown: 7,
            Home: -offset,
            End: 6 - offset,
        };
        const step = steps[event.key];
        let next;
        if (step !== undefined)
            next = addDays(date, Math.max(daysBetween(date, min), Math.min(step, daysBetween(date, max))));
        else if (event.key === 'PageDown' || event.key === 'PageUp') {
            const delta = (event.key === 'PageDown' ? 1 : -1) * (event.shiftKey ? 12 : 1);
            next = addMonths(date, Math.max(first - monthNumber(date), Math.min(delta, last - monthNumber(date))));
        }
        else
            return;
        event.preventDefault();
        move(next);
    };
    const getDayState = (date) => ({
        isActive: date === active,
        isToday: date === today,
        isDisabled: blocked(date),
        isSelected: !!selection && !start && date >= selection.from && date <= selection.to,
        isStart: shown?.from === date,
        isEnd: shown?.to === date,
        isInRange: !!shown && date > shown.from && date < shown.to,
        isPreview: !!start && !!preview && date >= preview.from && date <= preview.to && date !== start,
    });
    const handlePick = useHandler(pick);
    const handleNavigation = useHandler(navigate);
    const handleHover = useHandler((date) => {
        if (start && !scrolling)
            setHover(date);
    });
    const dayProps = useCallback((date, state) => ({
        type: 'button',
        'data-date': date,
        'aria-label': format.full(date),
        'aria-current': state.isToday ? 'date' : undefined,
        'aria-disabled': state.isDisabled || undefined,
        disabled: isDisabled,
        tabIndex: state.isActive ? 0 : -1,
        'data-start': state.isStart || undefined,
        'data-end': state.isEnd || undefined,
        'data-between': state.isInRange || undefined,
        'data-preview': state.isPreview || undefined,
        onClick: () => handlePick(date),
        onKeyDown: (event) => handleNavigation(event, date),
        onPointerEnter: () => handleHover(date),
    }), [format, isDisabled, handleHover, handlePick, handleNavigation]);
    const getDayProps = (date) => dayProps(date, getDayState(date));
    const label = useMemo(() => {
        const text = output === print ? outputValue : convert(value, print);
        if (text === null)
            return '';
        return typeof text === 'string' ? text : text.from + messages.separator + text.to;
    }, [value, outputValue, output, print, messages.separator]);
    const footerLabel = useMemo(() => {
        if (start)
            return print(start) + messages.separator + messages.chooseEnd;
        if (!selection)
            return '';
        if (!pending)
            return label;
        return range ? print(selection.from) + messages.separator + print(selection.to) : print(selection.from);
    }, [selection?.from, selection?.to, start, pending, print, range, messages, label]);
    const title = range ? messages.chooseRange : messages.chooseDate;
    const months = useMemo(() => !isOpen
        ? []
        : Array.from({ length: gridEnd - gridStart + 1 }, (_, index) => {
            const date = monthDate(gridStart + index);
            return { date, title: format.month(date), weeks: weeksFor(gridStart + index, weekStartsOn) };
        }), [gridStart, gridEnd, format, weekStartsOn, isOpen]);
    const weekdays = useMemo(() => !isOpen
        ? []
        : Array.from({ length: 7 }, (_, i) => format.week(addDays('2023-01-01', i + weekStartsOn))), [format, weekStartsOn, isOpen]);
    return {
        value: outputValue,
        isoValue: value,
        label,
        footerLabel,
        candidate,
        autoApply,
        apply,
        canApply,
        chooseCustom,
        start,
        active,
        isOpen,
        isInline,
        mobile,
        smallScreen,
        rangeFields,
        onMonthScroll: scrolling ? scroll.onScroll : undefined,
        isDisabled,
        messages,
        title,
        months,
        weekdays,
        today,
        open,
        close: () => close(),
        clear,
        select,
        canSelect,
        pick,
        getDayState,
        getDayProps,
        dayProps,
        goToMonth,
        canClear: isClearable && !isDisabled && value !== null,
        firstMonth: monthDate(first),
        lastMonth: monthDate(last - count + 1),
        canGoBack: !isDisabled && month > first,
        canGoForward: !isDisabled && month + count <= last,
        previous: useHandler(() => {
            if (month > first && !isDisabled)
                goToMonth(monthDate(month - 1));
        }),
        next: useHandler(() => {
            if (month + count <= last && !isDisabled)
                goToMonth(monthDate(month + 1));
        }),
        format,
        print,
        rootProps: {
            ref: root,
            'data-open': isOpen || undefined,
            'data-inline': isInline || undefined,
            onBlur: (event) => {
                if (isInline || !isOpen || !event.relatedTarget || event.currentTarget.contains(event.relatedTarget))
                    return;
                close(false);
            },
            onKeyDown: (event) => {
                if (event.key === 'Escape' && isOpen && (!isInline || start || pending || custom)) {
                    event.stopPropagation();
                    event.preventDefault();
                    close();
                }
            },
        },
        triggerProps: {
            id: props.id,
            ref: trigger,
            type: 'button',
            disabled: isDisabled,
            form: props.form,
            tabIndex: props.tabIndex,
            'aria-label': props['aria-label'],
            'aria-labelledby': props['aria-labelledby'],
            'aria-invalid': props['aria-invalid'],
            'aria-describedby': props['aria-describedby'],
            'aria-errormessage': props['aria-errormessage'],
            'aria-haspopup': 'dialog',
            'aria-expanded': isOpen,
            'aria-controls': isOpen ? id : undefined,
            onClick: () => (isOpen ? close() : open()),
            onKeyDown: (event) => {
                if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    open();
                }
                if (event.key === 'Backspace' || event.key === 'Delete') {
                    event.preventDefault();
                    clear();
                }
            },
        },
        panelProps: {
            ref: panel,
            id: isInline ? (props.id ?? id) : id,
            role: isInline ? 'group' : 'dialog',
            'aria-label': isInline ? (props['aria-label'] ?? title) : title,
            'aria-labelledby': isInline ? props['aria-labelledby'] : undefined,
            popover: isInline ? undefined : 'manual',
            // Keep clicks on blank space and WebKit buttons from moving focus to a parent dialog.
            tabIndex: isInline ? undefined : -1,
            onPointerLeave: () => setHover(null),
        },
        isRequired,
    };
}
export function useDatePicker(props = {}) {
    const { chooseCustom: _chooseCustom, ...picker } = useCalendar(props, false, (dates) => dates.from);
    return picker;
}
export function useRangeCalendar(props) {
    return useCalendar(props, true, (dates) => dates, true);
}
// Headless consumers supply their own layout and keep the two-month model.
export function useDateRangePicker(props = {}) {
    return useCalendar(props, true, (dates) => dates);
}
