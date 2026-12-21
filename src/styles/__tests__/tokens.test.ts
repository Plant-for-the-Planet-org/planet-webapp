import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import themeProperties from '@/theme/themeProperties';
import { brandPalette } from '../brandPalette';

const dsColors: Record<string, string> = themeProperties.designSystem.colors;

// Vitest runs from the repo root. import.meta.url is not a file URL under jsdom.
const css = readFileSync(
  resolve(process.cwd(), 'src/styles/globals.css'),
  'utf8'
);

// The dark block holds placeholders, so only the light block is checked.
const lightBlock = css.slice(
  css.indexOf(':root,'),
  css.indexOf("[data-theme='dark']")
);

type Token = {
  name: string;
  hsl: [number, number, number];
  hex: string;
  dsName: string; // Empty when the comment names no ds color.
};

// Matches lines like: --primary: 155.9 100% 23.9%; /* #007A49 primaryColor ... */
const TOKEN_LINE =
  /^\s*--([\w-]+):\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%;\s*\/\*\s*(#[0-9A-Fa-f]{6})(?:\s+(\w+))?/gm;

const tokens: Token[] = [...lightBlock.matchAll(TOKEN_LINE)].map((m) => ({
  name: m[1],
  hsl: [Number(m[2]), Number(m[3]), Number(m[4])],
  hex: m[5],
  dsName: m[6] ?? '',
}));

const hslToRgb = ([h, s, l]: [number, number, number]) => {
  const sat = s / 100;
  const light = l / 100;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(
      255 * (light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
    );
  };
  return [f(0), f(8), f(4)];
};

const hexToRgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// Brand keys whose ds name is not the camelCase of the key.
const BRAND_TO_DS: Record<string, string | null> = {
  'planet-green': 'primaryColor',
  mint: 'mintGradientStart',
  'deep-red': null, // New color, not in ds.
};

const kebabToCamel = (key: string) =>
  key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

describe('globals.css light tokens', () => {
  it('finds the tokens to check', () => {
    // Guards against a format change that would make every other check pass on nothing.
    expect(tokens.length).toBeGreaterThanOrEqual(30);
  });

  it.each(tokens)(
    '--$name HSL matches its hex comment $hex',
    ({ hsl, hex }) => {
      const actual = hslToRgb(hsl);
      hexToRgb(hex).forEach((channel, i) => {
        expect(Math.abs(actual[i] - channel)).toBeLessThanOrEqual(1);
      });
    }
  );

  const namedTokens = tokens.filter((t) => t.dsName in dsColors);

  it.each(namedTokens)(
    '--$name hex $hex equals themeProperties $dsName',
    ({ hex, dsName }) => {
      expect(dsColors[dsName].toUpperCase()).toBe(hex.toUpperCase());
    }
  );
});

describe('brandPalette', () => {
  const entries = Object.entries(brandPalette).filter(
    ([key]) => BRAND_TO_DS[key] !== null
  );

  it.each(entries)('brand-%s equals its ds color', (key, value) => {
    const dsName = BRAND_TO_DS[key] ?? kebabToCamel(key);
    expect(dsColors[dsName], `no ds color named ${dsName}`).toBeDefined();
    expect(dsColors[dsName].toUpperCase()).toBe(value.toUpperCase());
  });
});
