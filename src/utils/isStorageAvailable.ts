/**
 * Returns false when the browser blocks site storage, where even reading `window.localStorage` or `window.sessionStorage` throws a SecurityError.
 *
 * Only reads are probed, so a full but readable storage area still counts as available. On the server there is no storage to block, so it returns true.
 */
export const isStorageAvailable = (): boolean => {
  if (typeof window === 'undefined') return true;
  try {
    window.localStorage.getItem('storageProbe');
    window.sessionStorage.getItem('storageProbe');
    return true;
  } catch {
    return false;
  }
};
