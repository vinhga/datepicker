import { useEffect, useState, useSyncExternalStore } from 'react';
const mobileQuery = '(max-width: 639px), (pointer: coarse) and (max-height: 500px)';
const desktop = () => false;
const skip = () => () => { };
const isMobile = () => window.matchMedia(mobileQuery).matches;
function watchMobile(notify) {
    const query = window.matchMedia(mobileQuery);
    query.addEventListener('change', notify);
    return () => query.removeEventListener('change', notify);
}
/** A native popover remains in the React tree even above a modal or a scrolling ancestor. */
export function usePlacement(root, panel, visible, inline, two) {
    const popup = visible && !inline;
    const mobile = useSyncExternalStore(popup ? watchMobile : skip, popup ? isMobile : desktop, desktop);
    const [compact, setCompact] = useState(() => two && !visible && typeof window !== 'undefined' && window.innerWidth < 640);
    useEffect(() => {
        if (!visible || !two)
            return;
        const host = root.current;
        if (!host)
            return;
        const measure = () => setCompact((inline ? host.clientWidth : window.innerWidth) < 640);
        measure();
        if (typeof ResizeObserver === 'undefined')
            return;
        const observer = new ResizeObserver(measure);
        observer.observe(host);
        window.addEventListener('resize', measure);
        return () => {
            observer.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [visible, two, inline]);
    useEffect(() => {
        const box = panel.current;
        const host = root.current;
        if (!visible || !box || !host || inline || !box.hasAttribute('popover'))
            return;
        if (box.showPopover && !box.matches(':popover-open'))
            box.showPopover();
        let frame = 0;
        const place = () => {
            const anchor = host.getBoundingClientRect();
            const view = window.visualViewport;
            const top = view?.offsetTop ?? 0;
            const height = view?.height ?? innerHeight;
            const left = view?.offsetLeft ?? 0;
            const width = view?.width ?? document.documentElement.clientWidth;
            const bottomRoom = height + top - anchor.bottom - 12;
            const topRoom = anchor.top - top - 12;
            const above = bottomRoom < box.scrollHeight + 2 && topRoom > bottomRoom;
            box.style.maxHeight = Math.min(height - 16, Math.max(140, above ? topRoom : bottomRoom)) + 'px';
            const x = Math.max(left + 8, Math.min(anchor.left, left + width - box.offsetWidth - 8));
            const y = above ? anchor.top - box.offsetHeight - 4 : anchor.bottom + 4;
            box.style.left = x + 'px';
            box.style.top = Math.max(top + 8, Math.min(y, top + height - 8 - box.offsetHeight)) + 'px';
            box.dataset.side = above ? 'top' : 'bottom';
        };
        const queue = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(place);
        };
        place();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(queue);
        observer?.observe(host);
        observer?.observe(box);
        window.addEventListener('scroll', queue, true);
        window.addEventListener('resize', queue);
        window.visualViewport?.addEventListener('resize', queue);
        return () => {
            cancelAnimationFrame(frame);
            observer?.disconnect();
            window.removeEventListener('scroll', queue, true);
            window.removeEventListener('resize', queue);
            window.visualViewport?.removeEventListener('resize', queue);
        };
    }, [visible, inline, mobile]);
    return { capacity: two && !compact ? 2 : 1, mobile };
}
