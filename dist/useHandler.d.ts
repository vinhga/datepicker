/** Keep day button handlers stable without reading callbacks from an unfinished render. */
export declare function useHandler<Args extends unknown[], Result>(fn: (...args: Args) => Result): (...args: Args) => Result;
