import { type RefObject } from 'react';
/** A native popover remains in the React tree even above a modal or a scrolling ancestor. */
export declare function usePlacement(root: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, visible: boolean, inline: boolean, two: boolean): {
    capacity: number;
    mobile: boolean;
};
