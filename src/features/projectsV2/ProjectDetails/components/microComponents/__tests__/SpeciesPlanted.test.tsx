import type { PlantedSpecies } from '@planet-sdk/common';

import { render } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import enMessages from '../../../../../../../public/static/locales/en/projectDetails.json';
import deMessages from '../../../../../../../public/static/locales/de/projectDetails.json';
import SpeciesPlanted from '../SpeciesPlanted';

const messagesByLocale = { en: enMessages, de: deMessages };

const plantedSpecies = [
  { id: 'sp1', scientificName: 'Species one', treeCount: 1 },
  { id: 'sp2', scientificName: 'Species two', treeCount: 2 },
  { id: 'sp3', scientificName: 'Species three', treeCount: 1 },
] as PlantedSpecies[];

const renderPercentages = (
  locale: keyof typeof messagesByLocale,
  totalTreesCount: number
) => {
  const { container } = render(
    <NextIntlClientProvider locale={locale} messages={messagesByLocale[locale]}>
      <SpeciesPlanted
        totalTreesCount={totalTreesCount}
        plantedSpecies={plantedSpecies}
        plantProject="proj_test"
      />
    </NextIntlClientProvider>
  );
  return Array.from(container.querySelectorAll('p'))
    .map((p) => p.textContent)
    .filter((text) => text?.endsWith('%'));
};

describe('SpeciesPlanted', () => {
  it('shows percentages with a decimal dot in English', () => {
    expect(renderPercentages('en', 3)).toEqual(['33.3%', '66.7%', '33.3%']);
  });

  it('shows percentages with a decimal comma in German', () => {
    expect(renderPercentages('de', 3)).toEqual(['33,3%', '66,7%', '33,3%']);
  });

  it('shows whole percentages without decimals', () => {
    expect(renderPercentages('de', 4)).toEqual(['25%', '50%', '25%']);
  });
});
