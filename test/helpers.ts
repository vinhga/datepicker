import { page } from 'vitest/browser';

export const button = (name: string) => page.getByRole('button', { name, exact: true });
export const day = (n: number) => page.getByRole('button', { name: new RegExp('February ' + n + ', 2024$') });
export const grid = page.getByRole('grid');
export const feb = '2024-02-12';
