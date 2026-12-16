import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getStoredCurrencyCode } from './getStoredCurrencyCode';

describe('getStoredCurrencyCode', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null when nothing is saved', () => {
    expect(getStoredCurrencyCode()).toBeNull();
  });

  it('returns a current code unchanged', () => {
    localStorage.setItem('currencyCode', 'USD');

    expect(getStoredCurrencyCode()).toBe('USD');
    expect(localStorage.getItem('currencyCode')).toBe('USD');
  });

  it.each([
    ['BGN', 'EUR'],
    ['HRK', 'EUR'],
    ['ECS', 'USD'],
    ['GGP', 'GBP'],
  ])('swaps %s for %s and saves the fix', (retired, replacement) => {
    localStorage.setItem('currencyCode', retired);

    expect(getStoredCurrencyCode()).toBe(replacement);
    expect(localStorage.getItem('currencyCode')).toBe(replacement);
  });

  // ANG has no single replacement, so it must not be swapped.
  it('leaves a retired code without a single replacement unchanged', () => {
    localStorage.setItem('currencyCode', 'ANG');

    expect(getStoredCurrencyCode()).toBe('ANG');
  });

  it('returns null when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });

    expect(getStoredCurrencyCode()).toBeNull();
  });
});
