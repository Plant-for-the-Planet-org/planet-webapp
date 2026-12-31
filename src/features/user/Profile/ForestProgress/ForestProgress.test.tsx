import type { ProfilePageType } from '../../../common/types/myForest';

import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ForestProgress from '.';
import messages from '../../../../../public/static/locales/en/profile.json';
import { useMyForestStore } from '../../../../stores';
import { resetAllStores } from '../../../../test-utils';

vi.mock('./TargetsModal', () => ({ default: () => null }));

const renderProgress = (profilePageType: ProfilePageType) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ForestProgress profilePageType={profilePageType} />
    </NextIntlClientProvider>
  );

describe('ForestProgress', () => {
  beforeEach(() => {
    resetAllStores();
    useMyForestStore.setState({
      userInfo: {
        profileId: 'p',
        slug: 's',
        targets: { treesDonated: 1000, areaRestored: 0, areaConserved: 0 },
      },
      treemapperTrees: {
        totals: {
          trees: 196,
          interventions: 4,
          projects: 2,
          lastRegisteredAt: null,
        },
        migrated: { trees: 45, interventions: 1 },
        byType: [],
        projects: [],
      },
    });
  });

  afterEach(cleanup);

  it('adds TreeMapper trees, without migrated ones, to the tree progress', () => {
    renderProgress('private');
    expect(screen.getByText(/151 of 1,000 trees planted/)).toBeTruthy();
    expect(screen.getByText('151 from TreeMapper')).toBeTruthy();
  });

  it.each([
    { target: 1000, position: '100%' },
    { target: 151, position: '100%' },
    { target: 100, position: `${(100 / 151) * 100}%` },
  ])(
    'puts the marker for a target of $target at $position of the bar',
    ({ target, position }) => {
      useMyForestStore.setState({
        userInfo: {
          profileId: 'p',
          slug: 's',
          targets: { treesDonated: target, areaRestored: 0, areaConserved: 0 },
        },
      });
      renderProgress('private');
      expect(screen.getByRole('img', { name: /^Target:/ }).style.left).toBe(
        position
      );
    }
  );

  it('shows no marker when no target is set', () => {
    useMyForestStore.setState({ userInfo: null });
    renderProgress('private');
    expect(screen.queryByRole('img', { name: /^Target:/ })).toBeNull();
  });

  it('leaves them out of a public profile, since they belong to the signed-in user', () => {
    renderProgress('public');
    expect(screen.getByText(/0 of 1,000 trees planted/)).toBeTruthy();
  });
});
