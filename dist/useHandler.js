import { useEffect, useLayoutEffect, useRef, useState } from 'react';
const onCommit = typeof window === 'undefined' ? useEffect : useLayoutEffect;
/** Keep day button handlers stable without reading callbacks from an unfinished render. */
export function useHandler(fn) {
    const latest = useRef(fn);
    onCommit(() => {
        latest.current = fn;
    });
    return useState(() => (...args) => latest.current(...args))[0];
}
