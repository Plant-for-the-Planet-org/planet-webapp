import { describe, expect, it, vi } from 'vitest';
import { isStorageAvailable } from './isStorageAvailable';

const blockStorage = (area: 'localStorage' | 'sessionStorage') =>
  vi.spyOn(window, area, 'get').mockImplementation(() => {
    throw new DOMException(
      'Access is denied for this document.',
      'SecurityError'
    );
  });

describe('isStorageAvailable', () => {
  it('returns true when both storage areas can be read', () => {
    expect(isStorageAvailable()).toBe(true);
  });

  it('returns false when localStorage is blocked', () => {
    blockStorage('localStorage');

    expect(isStorageAvailable()).toBe(false);
  });

  it('returns false when sessionStorage is blocked', () => {
    blockStorage('sessionStorage');

    expect(isStorageAvailable()).toBe(false);
  });

  it('returns true when storage is full, since reads still work', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    expect(isStorageAvailable()).toBe(true);
  });
});
