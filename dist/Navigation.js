import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { monthDate, monthNumber } from './dates.js';
export function Navigation({ picker, date, previous, next, close, className }) {
    const { format, messages, isDisabled } = picker;
    const months = date ? [{ date }] : picker.months;
    const offscreen = date && monthNumber(date) !== monthNumber(picker.active);
    const [page, setPage] = useState(null);
    const opener = useRef(null);
    const overlay = useRef(null);
    const column = page?.column ?? 0;
    const current = monthNumber(months[column]?.date ?? months[0].date);
    const year = Math.floor(current / 12) + 1;
    const min = monthNumber(picker.firstMonth) + column;
    const max = monthNumber(picker.lastMonth) + column;
    const byMonth = page?.mode === 'month';
    const step = byMonth ? 1 : 12;
    const first = page?.year ?? year;
    const last = Math.min(9999, first + step - 1);
    const yearText = (n) => format.year(monthDate((n - 1) * 12));
    const canBack = first > Math.floor(min / 12) + 1;
    const canForward = last < Math.floor(max / 12) + 1;
    const open = (mode, index, target) => {
        opener.current = target;
        const y = Number(months[index].date.slice(0, 4));
        setPage({ mode, column: index, year: mode === 'month' ? y : Math.max(1, y - 5) });
    };
    const dismiss = () => setPage(null);
    const turn = (direction) => {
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
        const grid = overlay.current;
        const target = grid.querySelector('[aria-pressed="true"]') ??
            grid.querySelector('.vdate-options button:enabled');
        target?.focus();
    }, [page, column, months.length, isDisabled]);
    const onKeyDown = (event) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            dismiss();
        }
        else if (event.key === 'PageUp' || event.key === 'PageDown') {
            event.preventDefault();
            turn(event.key === 'PageUp' ? -1 : 1);
        }
        else {
            const buttons = Array.from(overlay.current.querySelectorAll('.vdate-options button'));
            const index = buttons.indexOf(event.target);
            const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
            const offset = delta[event.key];
            if (index < 0 || !offset)
                return;
            event.preventDefault();
            buttons[index + offset]?.focus();
        }
    };
    return (_jsxs(_Fragment, { children: [_jsxs("div", { className: className, children: [!date && (_jsx("button", { type: "button", "aria-label": messages.previous, disabled: !picker.canGoBack, onClick: picker.previous, children: previous })), months.map(({ date }, index) => (_jsx("div", { className: "vdate-caption", children: ['month', 'year'].map((mode) => {
                            const text = mode === 'month' ? format.monthName(date) : format.year(date);
                            return (_jsx("button", { tabIndex: offscreen ? -1 : undefined, type: "button", "aria-label": text.toLowerCase().startsWith(messages[mode].toLowerCase())
                                    ? text
                                    : messages[mode] + ' ' + text, disabled: isDisabled, onClick: (event) => open(mode, index, event.currentTarget), children: text }, mode));
                        }) }, index))), !date && (_jsx("button", { type: "button", "aria-label": messages.next, disabled: !picker.canGoForward, onClick: picker.next, children: next }))] }), page && (_jsxs("div", { className: "vdate-overlay", role: "group", "aria-label": messages[page.mode], ref: overlay, onKeyDown: onKeyDown, children: [_jsxs("div", { className: "vdate-toolbar", children: [_jsx("button", { type: "button", "aria-label": byMonth ? messages.previousYear : messages.previousYears, disabled: !canBack, onClick: () => turn(-1), children: previous }), _jsx("strong", { "aria-live": "polite", children: byMonth ? yearText(first) : yearText(first) + messages.separator + yearText(last) }), _jsx("button", { type: "button", "aria-label": byMonth ? messages.nextYear : messages.nextYears, disabled: !canForward, onClick: () => turn(1), children: next }), _jsx("button", { type: "button", "aria-label": messages.close, onClick: dismiss, children: close })] }), _jsx("div", { className: "vdate-options", children: Array.from({ length: byMonth ? 12 : last - first + 1 }, (_, i) => {
                            const n = byMonth ? (first - 1) * 12 + i : (first + i - 1) * 12 + (current % 12);
                            const disabled = byMonth
                                ? n < min || n > max
                                : first + i < Math.floor(min / 12) + 1 || first + i > Math.floor(max / 12) + 1;
                            return (_jsx("button", { type: "button", disabled: disabled, "aria-pressed": n === current, onClick: () => {
                                    picker.goToMonth(monthDate(Math.max(min, Math.min(max, n)) - column));
                                    dismiss();
                                }, children: byMonth ? format.monthName(monthDate(n)) : yearText(first + i) }, n));
                        }) })] }))] }));
}
