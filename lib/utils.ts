import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "1 kurssi", "3 kurssia" */
export function courseCount(n: number) {
  return `${n} ${n === 1 ? 'kurssi' : 'kurssia'}`;
}
