import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// tailwind-merge only knows Tailwind's default class names.
// Without this, it reads text-xxs as a color (so text-primary drops it) and never resolves z-modal against z-50.
// Keep in sync with the custom fontSize and zIndex keys in tailwind.config.ts.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['xxs'] }],
      z: [{ z: ['modal', 'popover', 'toast', 'tooltip'] }],
    },
  },
});

/**
 * Merge Tailwind class names, resolving conflicts (later class wins).
 * Used by all shadcn/ui components.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
