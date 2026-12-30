import { type RefObject, type UIEvent } from 'react';
/** Keep the same calendar row under the finger as months enter and leave the list. */
export declare function useMonthScroll(panel: RefObject<HTMLElement | null>, current: string | null, goToMonth: (date: string) => void): {
    remember: (date: string) => void;
    onScroll: (event: UIEvent<HTMLDivElement>) => void;
};
