import type { User } from '@planet-sdk/common';
import type { ImpersonationData } from '../utils/impersonation';

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import apiClient from '../utils/apiRequests/apiClient';
import getsessionId from '../utils/apiRequests/getSessionId';
import { setHeaderForImpersonation } from '../utils/apiRequests/setHeader';
import {
  clearImpersonationData,
  storeImpersonationData,
} from '../utils/impersonation';
import { APIError } from '@planet-sdk/common';

// No real HTTP response was involved (network failure, JSON parsing, a session-id/localStorage failure, ...). Mirrors the INVALID_TOKEN_STATUS_CODE convention in useApi.ts for a synthetic, non-server status code.
const NON_HTTP_ERROR_STATUS_CODE = 0;

// Multiple callers can start this action at the same time.
// Starting a new request aborts the previous request.
// The identity check rejects responses decoded before the abort.
let activeFetchController: AbortController | null = null;

const supersededError = () =>
  new APIError(NON_HTTP_ERROR_STATUS_CODE, {
    message: 'Profile fetch superseded by a newer request',
  });

type FetchUserProfileParams = {
  token: string;
  impersonationData?: ImpersonationData;
  tenantId: string;
  locale: string;
};

interface UserStore {
  userProfile: User | null;
  // Incremented on each refetch request so the fetch effect runs every time.
  profileRefetchNonce: number;
  isImpersonationModeOn: boolean;

  setUserProfile: (profile: User | null) => void;
  setIsImpersonationModeOn: (isEnabled: boolean) => void;
  enterImpersonation: (impersonationData: ImpersonationData) => void;
  exitImpersonation: () => void;
  refetchUserProfile: () => void;
  // Failures are returned to the caller (rejected promise), not written to
  // store state - see #3045.
  fetchUserProfile: (params: FetchUserProfileParams) => Promise<User>;
}

export const useUserStore = create<UserStore>()(
  devtools(
    (set) => ({
      //states
      userProfile: null,
      profileRefetchNonce: 0,
      isImpersonationModeOn: false,

      //actions
      setUserProfile: (profile) =>
        set({ userProfile: profile }, undefined, 'userStore/set_user_profile'),

      setIsImpersonationModeOn: (isEnabled) =>
        set(
          { isImpersonationModeOn: isEnabled },
          undefined,
          'userStore/set_is_impersonation_mode_on'
        ),

      /**
       * Enter impersonation by setting both the UI state and local storage.
       * Keep them in sync to avoid inconsistent impersonation state.
       */
      enterImpersonation: (impersonationData) => {
        storeImpersonationData(impersonationData);
        set(
          { isImpersonationModeOn: true },
          undefined,
          'userStore/enter_impersonation'
        );
      },

      /**
       * Exit impersonation by clearing both the UI state and local storage.
       * Keep them in sync to avoid inconsistent impersonation state.
       */
      exitImpersonation: () => {
        clearImpersonationData();
        set(
          { isImpersonationModeOn: false },
          undefined,
          'userStore/exit_impersonation'
        );
      },

      refetchUserProfile: () =>
        set(
          (state) => ({ profileRefetchNonce: state.profileRefetchNonce + 1 }),
          undefined,
          'userStore/refetch_user_profile'
        ),

      fetchUserProfile: async ({
        token,
        impersonationData,
        tenantId,
        locale,
      }) => {
        activeFetchController?.abort();
        const controller = new AbortController();
        activeFetchController = controller;
        const isStale = () => activeFetchController !== controller;

        try {
          const sessionId = await getsessionId();
          const header = {
            'tenant-key': `${tenantId}`,
            'X-SESSION-ID': sessionId,
            Authorization: `Bearer ${token}`,
            'x-locale': locale,
          };

          const result = await apiClient<User>({
            method: 'GET',
            url: '/app/profile',
            additionalHeaders: setHeaderForImpersonation(
              header,
              impersonationData
            ),
            signal: controller.signal,
          });

          // Superseded by a newer fetch: do not commit to store, and do not return a stale identity back to the caller (e.g. ImpersonateUserForm enters impersonation from this return value).
          if (isStale()) throw supersededError();
          set(
            { userProfile: result },
            undefined,
            'userStore/fetch_user_profile_success'
          );
          return result;
        } catch (error) {
          // A superseded request's real error (e.g. a 401, or the abort itself) must not reach the caller's error handler and log out a session the newer request may load fine.
          if (isStale()) throw supersededError();

          // Impersonation-specific 403: Handle ONLY in the caller (ImpersonateUserForm).

          // This runs only when `impersonationData` is passed to this function.
          // Currently, only ImpersonateUserForm passes it when starting impersonation, so a 403 is handled by that component instead of the global handler.
          //
          // If another caller passes `impersonationData`, its 403 will also be handled locally.
          // If ImpersonateUserForm stops passing it, the impersonation header will be missing and the API may return the support agent's profile instead of showing an error.

          if (
            error instanceof APIError &&
            error.statusCode === 403 &&
            impersonationData
          ) {
            throw error; // handled by the caller, not the global handler
          }

          // Convert non-API errors into APIError so every caller can rely on
          // a consistent shape (e.g. read `statusCode`). Keep the original
          // error details for debugging.
          let apiError: APIError;
          if (error instanceof APIError) {
            apiError = error;
          } else {
            const originalMessage =
              error instanceof Error ? error.message : String(error);
            apiError = new APIError(NON_HTTP_ERROR_STATUS_CODE, {
              message: originalMessage,
            });
            apiError.cause = error;
          }

          // Clear the profile only when the user must sign up again (303) or the session is no longer valid (401).
          // For temporary errors like 500 or network failures, keep the existing profile so the user is not sent to /login.
          if (apiError.statusCode === 303 || apiError.statusCode === 401) {
            set(
              { userProfile: null },
              undefined,
              'userStore/fetch_user_profile_error'
            );
          }

          // Reject with the normalized error so the caller decides how to handle it.
          throw apiError;
        }
      },
    }),
    {
      name: 'UserStore',
      enabled: process.env.NODE_ENV === 'development',
      serialize: { options: true },
    }
  )
);
