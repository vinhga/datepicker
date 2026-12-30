import { addDays, daysBetween, firstDay, lastDay, monthDate, monthNumber, weekday, } from './dates.js';
export const defaultPresets = [
    'today',
    'yesterday',
    'thisWeek',
    'lastWeek',
    'thisMonth',
    'lastMonth',
    'thisYear',
];
// An incomplete period at either end of the supported calendar is unavailable.
export function presetRange(key, today, weekStartsOn) {
    switch (key) {
        case 'today':
            return { from: today, to: today };
        case 'yesterday': {
            if (today === firstDay)
                return null;
            const date = addDays(today, -1);
            return { from: date, to: date };
        }
        case 'thisWeek':
        case 'lastWeek': {
            const offset = ((weekday(today) - weekStartsOn + 7) % 7) + (key === 'lastWeek' ? 7 : 0);
            if (daysBetween(firstDay, today) < offset || daysBetween(today, lastDay) < 6 - offset)
                return null;
            return { from: addDays(today, -offset), to: addDays(today, 6 - offset) };
        }
        case 'thisMonth':
        case 'lastMonth': {
            const n = monthNumber(today) - (key === 'lastMonth' ? 1 : 0);
            if (n < 0)
                return null;
            return { from: monthDate(n), to: n === monthNumber(lastDay) ? lastDay : addDays(monthDate(n + 1), -1) };
        }
        case 'thisYear':
            return { from: today.slice(0, 4) + '-01-01', to: today.slice(0, 4) + '-12-31' };
    }
}
