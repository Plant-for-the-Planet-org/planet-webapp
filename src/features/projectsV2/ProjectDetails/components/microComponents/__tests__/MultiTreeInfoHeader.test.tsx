import { render } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import enMessages from '../../../../../../../public/static/locales/en/projectDetails.json';
import deMessages from '../../../../../../../public/static/locales/de/projectDetails.json';
import MultiTreeInfoHeader from '../MultiTreeInfoHeader';

const messagesByLocale = { en: enMessages, de: deMessages };

const renderHeaderText = (
  locale: keyof typeof messagesByLocale,
  hectaresCovered: number
) => {
  const { container } = render(
    <NextIntlClientProvider locale={locale} messages={messagesByLocale[locale]}>
      <MultiTreeInfoHeader
        hid="ABC123"
        totalTreesCount={12500}
        hectaresCovered={hectaresCovered}
      />
    </NextIntlClientProvider>
  );
  return container.querySelector('.tree-count')?.textContent?.trim();
};

describe('MultiTreeInfoHeader', () => {
  it('shows the area with a decimal dot in English', () => {
    expect(renderHeaderText('en', 1.65)).toBe('12,500 Trees (1.650 ha)');
  });

  it('shows the area with a decimal comma in German', () => {
    expect(renderHeaderText('de', 1.65)).toBe('12.500 Bäume (1,650 ha)');
  });

  it('keeps three decimals for small areas', () => {
    expect(renderHeaderText('en', 0.01)).toBe('12,500 Trees (0.010 ha)');
    expect(renderHeaderText('de', 0.01)).toBe('12.500 Bäume (0,010 ha)');
  });

  it('groups thousands in large areas by locale', () => {
    expect(renderHeaderText('en', 1234.5678)).toBe(
      '12,500 Trees (1,234.568 ha)'
    );
    expect(renderHeaderText('de', 1234.5678)).toBe(
      '12.500 Bäume (1.234,568 ha)'
    );
  });

  it('hides the area when it is zero', () => {
    expect(renderHeaderText('en', 0)).toBe('12,500 Trees');
    expect(renderHeaderText('de', 0)).toBe('12.500 Bäume');
  });
});
