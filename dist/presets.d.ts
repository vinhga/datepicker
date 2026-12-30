import { type DateRange } from './dates.js';
import type { RangePreset } from './types.js';
export declare const defaultPresets: readonly RangePreset[];
export declare function presetRange(key: RangePreset, today: string, weekStartsOn: number): DateRange | null;
