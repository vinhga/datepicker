import { useEffect, useLayoutEffect, useRef, type RefObject, type UIEvent } from 'react';
import { monthStart } from './dates.js';

const onCommit = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Keep the same calendar row under the finger as months enter and leave the list. */
export function useMonthScroll(
  panel: RefObject<HTMLElement | null>,
  current: string | null,
  goToMonth: (date: string) => void,
) {
  const anchor = useRef<{ element: HTMLElement; top: number } | null>(null);
  const adjusted = useRef<number | null>(null);
  const remember = (date: string) => {
    if (!current || monthStart(date) === current) return;
    const element = panel.current?.querySelector<HTMLElement>('[data-month="' + monthStart(date) + '"]');
    if (element) anchor.current = { element, top: element.offsetTop };
  };
  onCommit(() => {
    const previous = anchor.current;
    anchor.current = null;
    if (!current) return;
    const month = panel.current?.querySelector<HTMLElement>('[data-month="' + current + '"]');
    if (!month) return;
    const list = month.parentElement!;
    // Preserve native scrolling when a month is prepended or removed above the viewport.
    if (previous?.element === month) list.scrollTop += month.offsetTop - previous.top;
    else list.scrollTop += month.getBoundingClientRect().top - list.getBoundingClientRect().top;
    adjusted.current = list.scrollTop;
  }, [current]);

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const list = event.currentTarget;
    if (adjusted.current === list.scrollTop) return;
    adjusted.current = null;
    const top = list.getBoundingClientRect().top;
    for (const item of list.children) {
      const box = item.getBoundingClientRect();
      if (box.bottom <= top + 1) continue;
      const date = (item as HTMLElement).dataset.month!;
      if (date !== current) {
        remember(date);
        goToMonth(date);
      }
      break;
    }
  };
  return { remember, onScroll };
}
