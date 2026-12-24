import { useEffect, useState } from 'react';

/** Reads a token such as "155.9 100% 23.9%" from the live CSS variables and returns its hex. */
const readTokenHex = (name: string) => {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(`--${name}`)
    .trim();
  const [h, s, l] = value.split(/\s+/).map((part) => parseFloat(part));
  if ([h, s, l].some(Number.isNaN)) return '';
  const sat = s / 100;
  const light = l / 100;
  const a = sat * Math.min(light, 1 - light);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
};

/** Hex values of the given tokens, read after mount so they always match globals.css. */
export const useTokenHexes = (names: string[]) => {
  const [hexes, setHexes] = useState<Record<string, string>>({});
  const key = names.join(',');
  useEffect(() => {
    setHexes(Object.fromEntries(names.map((n) => [n, readTokenHex(n)])));
    // names is rebuilt on every render; key holds its content.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return hexes;
};

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio of two hex colors, or null while the values are not read yet. */
export const contrastRatio = (a?: string, b?: string) => {
  if (!a || !b) return null;
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
