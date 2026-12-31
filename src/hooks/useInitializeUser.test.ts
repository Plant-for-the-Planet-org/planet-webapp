import type { User } from '@planet-sdk/common';

import { act, renderHook, waitFor } from '@testing-library/react';
import { useRouter } from 'next/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { APIError } from '@planet-sdk/common';
import { useAuthStore, useUserStore } from '../stores';
import {
  createDeferred,
  createMockRouter,
  resetAllStores,
} from '../test-utils';
import { useInitializeUser } from './useInitializeUser';

vi.mock('next/router', () => ({ useRouter: vi.fn() }));
vi.mock('next-intl', () => ({ useLocale: () => 'en' }));
vi.mock('./useAuthSession', () => ({
  useAuthSession: () => ({
    isAuthLoading: true,
    isAuthenticated: false,
    redirectToAuth0Login: vi.fn(),
    auth0User: undefined,
    auth0Error: undefined,
  }),
}));

type FetchUserProfile = ReturnType<
  typeof useUserStore.getState
>['fetchUserProfile'];

// #3100: in the pages router, `useRouter()` returns a new object after every route change, and the profile error handler depends on it. The fetch effect must not treat a new handler as a reason to fetch again.
describe('useInitializeUser profile fetch', () => {
  let fetchUserProfile: ReturnType<typeof vi.fn<FetchUserProfile>>;

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(() => createMockRouter());
    fetchUserProfile = vi
      .fn<FetchUserProfile>()
      .mockResolvedValue({ slug: 'user' } as User);
    useUserStore.setState({ fetchUserProfile });
    useAuthStore.setState({ token: 'test-token' });
  });

  afterEach(() => {
    resetAllStores();
  });

  it('fetches once per token, even when a route change gives a new router', () => {
    const { rerender } = renderHook(() => useInitializeUser());

    rerender();
    rerender();

    expect(fetchUserProfile).toHaveBeenCalledTimes(1);
  });

  it('fetches again when a refetch is requested', () => {
    renderHook(() => useInitializeUser());

    act(() => useUserStore.getState().refetchUserProfile());

    expect(fetchUserProfile).toHaveBeenCalledTimes(2);
  });

  it('hands a failure to the handler of the latest render', async () => {
    const response = createDeferred<User>();
    fetchUserProfile.mockReturnValue(response.promise);
    const firstRouter = createMockRouter();
    const latestRouter = createMockRouter();
    vi.mocked(useRouter).mockReturnValue(firstRouter);
    const { rerender } = renderHook(() => useInitializeUser());

    vi.mocked(useRouter).mockReturnValue(latestRouter);
    rerender();
    await act(async () => response.reject(new APIError(303, {})));

    // A 303 sends the user to finish signup, through whichever router is current.
    await waitFor(() =>
      expect(latestRouter.push).toHaveBeenCalledWith(
        expect.stringContaining('/complete-signup')
      )
    );
    expect(firstRouter.push).not.toHaveBeenCalled();
  });
});
