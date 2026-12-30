import { type ReactNode } from 'react';
import type { useDatePicker } from './useDatePicker.js';
type NavigationProps = {
    picker: Pick<ReturnType<typeof useDatePicker>, 'months' | 'active' | 'messages' | 'firstMonth' | 'lastMonth' | 'format' | 'goToMonth' | 'canGoBack' | 'canGoForward' | 'previous' | 'next' | 'isDisabled'>;
    date?: string;
    previous: ReactNode;
    next: ReactNode;
    close: ReactNode;
    className: string;
};
export declare function Navigation({ picker, date, previous, next, close, className }: NavigationProps): import("react").JSX.Element;
export {};
