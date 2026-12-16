import type { CurrencyCode } from '@planet-sdk/common';

// Retired codes with one clear replacement. They can still be saved from an older visit, or from the geo currency in `app/config`, which returns some of them.
// Codes without a single replacement (ANG) or whose new code the backend doesn't support yet (BYR, MRO, STD, VEF, ZWD) are left out on purpose, see #3351.
const REPLACED_CURRENCIES: Record<string, CurrencyCode> = {
  BGN: 'EUR',
  HRK: 'EUR',
  CYP: 'EUR',
  EEK: 'EUR',
  LVL: 'EUR',
  LTL: 'EUR',
  MTL: 'EUR',
  SKK: 'EUR',
  ECS: 'USD',
  SVC: 'USD',
  GGP: 'GBP',
};

/**
 * Reads the saved currency code, swapping a retired code for its replacement and saving the fix.
 * Returns `null` when nothing is saved or storage is blocked, as in a cross-origin embed.
 */
export function getStoredCurrencyCode(): CurrencyCode | null {
  try {
    const stored = localStorage.getItem('currencyCode');
    if (!stored) return null;

    const replacement = REPLACED_CURRENCIES[stored];
    if (replacement) {
      localStorage.setItem('currencyCode', replacement);
      return replacement;
    }

    return stored as CurrencyCode;
  } catch {
    return null;
  }
}
