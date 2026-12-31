import type { PointFeature } from 'supercluster';
import type {
  ContributionsResponse,
  DonationProperties,
  Leaderboard,
  MyContributionsSingleRegistration,
  ProjectListResponse,
  TreemapperTreeSummary,
} from '../features/common/types/myForest';
import type { TreemapperApiResponse } from '../features/common/types/map';
import type { ApiRequestFn } from '../hooks/useApi';
import type { APIError } from '@planet-sdk/common';

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  generateContributionsGeojson,
  transformResponse,
} from '../utils/myForestUtils';
import { handleError } from '@planet-sdk/common';
import { useErrorHandlingStore } from './errorHandlingStore';
import apiClient from '../utils/apiRequests/apiClient';
import { readStoredImpersonationData } from '../utils/impersonation';

interface UserInfo {
  profileId: string;
  slug: string;
  targets: {
    treesDonated: number;
    areaRestored: number;
    areaConserved: number;
  };
}
interface MyForestApiResponse {
  stats: ContributionsResponse['stats'];
  myContributionsMap: ContributionsResponse['myContributionsMap'];
  registrationLocationsMap: ContributionsResponse['registrationLocationsMap'];
  projectLocationsMap: ContributionsResponse['projectLocationsMap'];
  leaderboard: Leaderboard;
  projects: ProjectListResponse;
}
interface MyForestStore {
  // State
  userInfo: UserInfo | null;
  registrationGeojson: PointFeature<MyContributionsSingleRegistration>[];
  donationGeojson: PointFeature<DonationProperties>[];
  isPublicProfile: boolean;
  isMyForestLoading: boolean;
  projectListResult: ProjectListResponse | undefined;
  contributionsResult: ContributionsResponse | undefined;
  leaderboardResult: Leaderboard | undefined;
  treemapperTrees: TreemapperTreeSummary | null;

  // Actions
  setUserInfo: (userInfo: UserInfo | null) => void;
  setIsPublicProfile: (isPublic: boolean) => void;
  fetchMyForest: (
    getApi: ApiRequestFn,
    getApiAuthenticated: ApiRequestFn
  ) => Promise<void>;
  fetchTreemapperTrees: (token: string) => Promise<void>;
  resetMyForestStore: () => void;
}

const initialState = {
  userInfo: null,
  isPublicProfile: false,
  registrationGeojson: [],
  donationGeojson: [],
  isMyForestLoading: true,
  projectListResult: undefined,
  contributionsResult: undefined,
  leaderboardResult: undefined,
  treemapperTrees: null,
};

export const useMyForestStore = create<MyForestStore>()(
  devtools(
    (set, get) => ({
      //state
      ...initialState,

      //Actions
      setUserInfo: (userInfo) =>
        set({ userInfo }, undefined, 'myForest/set_user_info'),

      setIsPublicProfile: (isPublicProfile) =>
        set({ isPublicProfile }, undefined, 'myForest/set_is_public_profile'),

      fetchMyForest: async (getApi, getApiAuthenticated) => {
        const { userInfo, isPublicProfile } = get();
        if (!userInfo) return;

        set({ isMyForestLoading: true }, undefined, 'myForest/fetch_start');

        try {
          const apiResponse =
            isPublicProfile && userInfo.slug
              ? await getApi<MyForestApiResponse>(
                  `/app/myForest/${userInfo.slug}`
                )
              : await getApiAuthenticated<MyForestApiResponse>(`/app/myForest`);

          const transformedData = transformResponse(apiResponse);
          const { contributionsResult, projectListResult } = transformedData;

          const geojson =
            contributionsResult && projectListResult
              ? generateContributionsGeojson(
                  contributionsResult,
                  projectListResult
                )
              : { registrationGeojson: [], donationGeojson: [] };

          set(
            {
              ...transformedData,
              ...geojson,
              isMyForestLoading: false,
            },
            undefined,
            'myForest/fetch_success'
          );
        } catch (error) {
          useErrorHandlingStore
            .getState()
            .setErrors(handleError(error as APIError));
          console.error('MyForest API error:', error);
          set(
            {
              isMyForestLoading: false,
            },
            undefined,
            'myForest/fetch_error'
          );
        }
      },

      fetchTreemapperTrees: async (token) => {
        // TreeMapper ignores our impersonation headers, so it would return the support user's own trees.
        if (!process.env.TREEMAPPER_API_URL || readStoredImpersonationData())
          return;

        try {
          // Not useApi: TreeMapper's CORS policy rejects the extra headers it adds.
          const response = await apiClient<
            TreemapperApiResponse<TreemapperTreeSummary>
          >({
            method: 'GET',
            url: `${process.env.TREEMAPPER_API_URL}/users/me/trees`,
            additionalHeaders: { Authorization: `Bearer ${token}` },
          });
          set(
            { treemapperTrees: response.data },
            undefined,
            'myForest/fetch_treemapper_trees_success'
          );
        } catch (error) {
          // Optional extra: the rest of My Forest must still work when TreeMapper is down.
          console.error('Error fetching TreeMapper trees:', error);
        }
      },

      resetMyForestStore: () =>
        set(initialState, undefined, 'myForest/reset_store'),
    }),
    {
      name: 'MyForestStore',
      enabled: process.env.NODE_ENV === 'development',
      serialize: { options: true },
    }
  )
);
