import { useState } from 'react';
const ignore = () => { };
/** State that the parent takes over by passing `value`. */
export function useControlled(value, defaultValue) {
    const [own, setOwn] = useState(defaultValue);
    return value === undefined ? [own, setOwn] : [value, ignore];
}
