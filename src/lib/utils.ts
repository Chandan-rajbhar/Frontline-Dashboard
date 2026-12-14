import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges Tailwind CSS classes cleanly using clsx and tailwind-merge.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Generates the next sequential prefixed ID (e.g. "Q-442", "C-219", "FC-8843").
 */
export function nextPrefixedId<T extends object>(
  prefix: string,
  rows: T[],
  key: keyof T,
  fallbackBase: number
): string {
  const maxNum = rows.reduce((max, row) => {
    const num = Number.parseInt(String(row[key] ?? '').replace(/\D/g, ''), 10);
    return Number.isFinite(num) ? Math.max(max, num) : max;
  }, fallbackBase);
  return `${prefix}${maxNum + 1}`;
}
