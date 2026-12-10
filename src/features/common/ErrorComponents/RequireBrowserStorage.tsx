import type { ReactNode } from 'react';

import { useState } from 'react';
import { isStorageAvailable } from '../../../utils/isStorageAvailable';
import StorageBlocked from './StorageBlocked';

/**
 * Renders its children only when browser storage works, and a notice otherwise.
 *
 * Auth0 reads sessionStorage while rendering and crashes the whole app when storage is blocked, so this must wrap Auth0Provider. The check runs during render because an effect would run after that crash.
 *
 * When storage is blocked, React reports a hydration error, and Next.js shows it in the dev overlay. This is expected: the server cannot see the browser's storage, so it sends the full app, while the browser renders the notice. React recovers by replacing the server HTML with the notice. Users with storage available are not affected.
 */
export default function RequireBrowserStorage({
  children,
}: {
  children: ReactNode;
}) {
  const [hasStorage] = useState(isStorageAvailable);

  return hasStorage ? children : <StorageBlocked />;
}
