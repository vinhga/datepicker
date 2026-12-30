import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { memo, useMemo } from 'react';
import { dayOfMonth } from './dates.js';
import { Navigation } from './Navigation.js';
import { defaultPresets, presetRange } from './presets.js';
import { useDatePicker, useDateRangePicker } from './useDatePicker.js';
const join = (...items) => items.filter(Boolean).join(' ');
function Icon({ name }) {
    const paths = {
        previous: 'M14.5 5 7.5 12l7 7',
        next: 'M9.5 5 16.5 12l-7 7',
        clear: 'm6 6 12 12M18 6 6 18',
        calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 15h2',
    };
    return (_jsx("svg", { "aria-hidden": "true", width: "17", height: "17", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("path", { d: paths[name] }) }));
}
const Day = /* @__PURE__ */ memo(function Day({ date, propsFor, className, renderDay, ...state }) {
    return (_jsx("td", { "aria-selected": state.isSelected, children: _jsx("button", { ...propsFor(date, state), className: className, children: renderDay ? renderDay(date, state) : dayOfMonth(date) }) }));
});
function View({ picker, fields, form, range, display, placeholder, className, classNames, icons, showToday = false, isClearable = true, presetPosition = 'left', style, presetList, renderDay, panelFooter, }) {
    const { messages, start, isInline, isOpen, isDisabled, title, today, months } = picker;
    const part = (name) => join('vdate-' + name, classNames?.[name]);
    const value = display ?? picker.label;
    // Checking a distant date can require scanning every intervening day.
    const todayDisabled = useMemo(() => isOpen && showToday && picker.getDayState(today).isDisabled, [isOpen, showToday, start, today, picker.canSelect]);
    return (_jsxs("div", { ...picker.rootProps, className: join('vdate', className), style: style, children: [!isInline && (_jsxs(_Fragment, { children: [_jsxs("button", { ...picker.triggerProps, className: part('trigger'), "data-placeholder": !picker.value || undefined, "aria-description": picker.label || undefined, children: [_jsx("span", { "aria-hidden": "true", children: icons?.calendar ?? _jsx(Icon, { name: "calendar" }) }), _jsx("span", { children: picker.value ? value : (placeholder ?? title) })] }), picker.canClear && (_jsx("button", { type: "button", className: part('clear'), "aria-label": messages.clear, onClick: picker.clear, children: icons?.clear ?? _jsx(Icon, { name: "clear" }) }))] })), fields.map(([name, content]) => (_jsx("input", { type: "hidden", name: name, value: content, form: form, disabled: isDisabled }, name))), picker.isRequired && !isDisabled && !picker.value && (_jsx("select", { required: true, multiple: true, "aria-hidden": "true", tabIndex: -1, className: "vdate-required", form: form, onFocus: () => queueMicrotask(() => {
                    if (isInline)
                        picker.panelProps.ref.current
                            ?.querySelector('[data-date][tabindex="0"]')
                            ?.focus();
                    else
                        picker.triggerProps.ref.current?.focus();
                }) })), isOpen && (_jsx("div", { ...picker.panelProps, className: part('panel'), "data-count": months.length, "data-sidebar": presetList ? presetPosition : undefined, children: _jsxs("div", { className: "vdate-content", children: [presetList && _jsx("div", { className: part('presets'), children: presetList }), _jsxs("div", { className: "vdate-calendar", children: [_jsx(Navigation, { className: part('nav'), picker: picker, previous: icons?.previous ?? _jsx(Icon, { name: "previous" }), next: icons?.next ?? _jsx(Icon, { name: "next" }), close: icons?.clear ?? _jsx(Icon, { name: "clear" }) }), _jsx("div", { className: part('months'), children: months.map((month) => (_jsxs("table", { className: part('grid'), role: "grid", "aria-label": month.title, "aria-multiselectable": range || undefined, children: [_jsx("thead", { children: _jsx("tr", { children: picker.weekdays.map((name, i) => (_jsx("th", { scope: "col", children: name }, i))) }) }), _jsx("tbody", { children: month.weeks.map((week, i) => (_jsx("tr", { children: week.map((date, column) => {
                                                        if (!date)
                                                            return _jsx("td", {}, column);
                                                        return (_jsx(Day, { ...picker.getDayState(date), date: date, propsFor: picker.dayProps, className: part('day'), renderDay: renderDay }, column));
                                                    }) }, i))) })] }, month.date))) }), (!picker.autoApply || range || showToday || picker.canClear || panelFooter) && (_jsxs("div", { className: part('footer'), children: [_jsx("span", { "aria-live": "polite", children: picker.footerLabel || title }), _jsxs("div", { className: "vdate-actions", children: [showToday && (_jsx("button", { type: "button", disabled: todayDisabled, onClick: () => picker.pick(today), children: messages.today })), isClearable && (_jsx("button", { type: "button", onClick: picker.clear, disabled: isDisabled || (!picker.canClear && !start && !picker.candidate), children: messages.clear })), !picker.autoApply && (_jsx("button", { type: "button", className: "vdate-apply", disabled: !picker.canApply, onClick: picker.apply, children: messages.apply }))] }), panelFooter] }))] })] }) }))] }));
}
function usePresets({ presets = defaultPresets, showPresets = true, weekStartsOn = 0 }, picker) {
    const { isOpen, canSelect, candidate, start, messages, today } = picker;
    const options = useMemo(() => {
        if (!isOpen || !showPresets)
            return;
        return presets.map((item) => {
            const { label, value } = typeof item === 'string'
                ? { label: messages[item], value: presetRange(item, today, weekStartsOn) }
                : item;
            return { label, value, disabled: !value || !canSelect(value) };
        });
    }, [isOpen, showPresets, presets, today, weekStartsOn, messages, canSelect]);
    if (!options?.length)
        return null;
    const active = start || !candidate
        ? -1
        : options.findIndex(({ value }) => value?.from === candidate.from && value.to === candidate.to);
    return (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", "aria-pressed": active === -1, disabled: picker.isDisabled, onClick: picker.chooseCustom, children: picker.messages.custom }), options.map(({ label, value, disabled }, index) => (_jsx("button", { type: "button", "aria-pressed": index === active, disabled: disabled, onClick: () => value && picker.select(value), children: label }, label)))] }));
}
export const DatePicker = /* @__PURE__ */ memo(function DatePicker(props) {
    const picker = useDatePicker({ ...props, autoApply: props.autoApply ?? false });
    const { name, renderValue } = props;
    const date = picker.value;
    const display = useMemo(() => !props.isInline && date && renderValue?.(date), [props.isInline, date, renderValue]);
    return (_jsx(View, { ...props, picker: picker, fields: name ? [[name, picker.value ?? '']] : [], display: display }));
});
export const DateRangePicker = /* @__PURE__ */ memo(function DateRangePicker(props) {
    const picker = useDateRangePicker({ ...props, autoApply: props.autoApply ?? false });
    const { name, renderValue } = props;
    const dates = picker.value;
    const display = useMemo(() => !props.isInline && dates && renderValue?.(dates), [props.isInline, dates, renderValue]);
    return (_jsx(View, { ...props, picker: picker, range: true, fields: name
            ? [
                [name[0], dates?.from ?? ''],
                [name[1], dates?.to ?? ''],
            ]
            : [], display: display, presetList: usePresets(props, picker) }));
});
