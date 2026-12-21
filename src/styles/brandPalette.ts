/**
 * Brand palette for Tailwind: the solid colors of the "ds" palette in
 * src/theme/themeProperties.ts, under their ds names (kebab-case), as
 * `brand-*` classes. For example: bg-brand-golden-yellow.
 *
 * Use a role token first (bg-primary, text-muted-foreground, bg-success-soft).
 * Use a brand color only where the color is not a UI state: charts,
 * illustrations, special badges such as "Top Project".
 *
 * See-through ds variants (forestGreenTransparent20 etc.) are not copied.
 * Use Tailwind opacity instead: bg-brand-forest-green/20.
 *
 * Brand colors do not change with the theme. src/styles/__tests__/tokens.test.ts
 * checks that these values still match themeProperties.
 */
export const brandPalette = {
  // Greens
  'planet-green': '#007A49', // primaryColor
  'forest-green': '#219653',
  'leaf-green': '#27AE60',
  'bright-green': '#6FCF97',
  'warm-green': '#68B030',
  'soft-green': '#F0FAF4',
  mint: '#C9EFD9', // mintGradientStart
  'deep-green': '#003333',
  // Yellows and oranges
  'golden-yellow': '#F3BB44',
  'bright-yellow': '#F2C94C',
  'soft-yellow': '#FFF8E4',
  'sunrise-orange': '#F2994A',
  // Reds and pinks
  'fire-red': '#EB5757',
  'deep-red': '#C72323', // new, not in ds: Fire Red darkened for text. See globals.css --destructive.
  'warm-red': '#E86F56',
  'soft-red': '#FFF3F3',
  'hot-pink': '#EB67CE',
  // Blues
  'ocean-blue': '#2F80ED',
  'warm-blue': '#2D9CDB',
  'bright-blue': '#48AADD',
  'sky-blue': '#56CCF2',
  'soft-blue': '#EFF6FF',
  'deep-blue': '#082447',
  // Purples
  'purple-sky': '#6C63FF',
  'soft-sky': '#F3F2FF',
  'deep-purple': '#9B51E0',
  'soft-purple': '#F9F1FF',
  // Chocolates
  'dark-chocolate': '#2F211B',
  'soft-dark-chocolate': '#EFE2DD',
  'milk-chocolate': '#6D4230',
  'soft-milk-chocolate': '#FDF3EA',
  // Neutrals
  'base-grey': '#F9F9F9',
} as const;
