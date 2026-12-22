# Design system

The webapp is moving from MUI and SCSS to shadcn/ui and Tailwind, one page at a time.
Old screens do not change until their page is migrated.
Storybook has the full guide, with live examples: open the **Design system** group, starting with **Start here**.

## Where tokens live

- `src/styles/globals.css`: the design tokens, as CSS variables named by role. Each value is HSL, with its hex and ds name in a comment.
- `tailwind.config.ts`: maps the tokens to Tailwind classes, and sets the type scale, breakpoints, z-index and radius.
- `src/styles/brandPalette.ts`: the solid ds colors, as `brand-*` classes.
- `src/components/ui/`: shadcn components. A component is added when a page needs it.

The same hex values also live in `src/theme/themeProperties.ts` for the old screens.
`src/styles/__tests__/tokens.test.ts` keeps the two in sync until the old system is removed.
The tokens follow `themeProperties.designSystem.colors` (the ds palette), not the top-level `primaryColor` (#68B030) or the brand styleguide.

Old SCSS reads the same ds colors as `$ds*` variables, for example `$dsPrimaryColor` (`var(--ds-primary-color)`).
To find the new class for an old color, search `globals.css` for its ds name: `$dsPrimaryColor` is `primaryColor`, which is `--primary`.
A ds color with no role is a `brand-*` class: `$dsForestGreen` is `brand-forest-green`.

## Tokens

Role tokens, each as a surface with the text color meant for it:

- `background` / `foreground`: page and body text.
- `card` / `card-foreground`, `popover` / `popover-foreground`: cards, menus, popovers.
- `primary` / `primary-foreground`: the main action (Planet Green).
- `secondary` / `secondary-foreground`: a second, quieter action.
- `muted` / `muted-foreground`: quiet fills and secondary text.
- `accent` / `accent-foreground`: hover and selected states.
- `destructive` / `destructive-foreground`: the final step that deletes (Deep Red).
- `border`, `input`, `ring`: borders, input borders, focus ring.

Status tokens, each with three parts: the base color for dots and icons next to a label, `-soft` for the fill, `-foreground` for the text on that fill.

- `success`, `warning`, `danger`, `info`.

Example: `bg-warning-soft text-warning-foreground`, with `bg-warning` for the dot.

## Rules for migrated pages

1. Use a role token first: `bg-primary`, `text-muted-foreground`, `bg-warning-soft`.
2. Use `brand-*` only for color that is not a UI state: charts, illustrations, special badges.
3. No `@mui` imports and no `themeProperties` in migrated folders.
4. No Tailwind palette colors (`bg-red-500`) and no hex values in `className`.
5. Use the named z-index layers (`z-modal`, `z-popover`, `z-toast`, `z-tooltip`), never `z-50` or `z-[...]`. shadcn's CLI adds `z-50`, so change it when you add a component.
6. Never put white text on a status color.
7. A status color never carries meaning alone. Put a text label next to the dot or icon. An icon with no label needs its own shape (check, triangle, cross) and an `aria-label`, drawn in the `-foreground` color: the base `success` and `warning` colors are under 3:1 on white.
8. `text-xxs` (10px) is for short labels only, never for sentences.
9. Sizes do not set weight. Titles add it: `font-semibold` with `text-xl` and `text-2xl`, `font-bold` with `text-3xl` and `text-4xl`.
10. Use the new look from day one. Do not copy MUI's pills or floating labels.

ESLint checks rules 3, 4 and 5 for every folder in the `MIGRATED` list in `eslint.config.mjs`.
When a page is migrated, add its folder to that list.

## Dark mode

Not live yet. `pages/_document.tsx` sets `data-theme="light"` on `<html>`, and Tailwind's `dark:` variant follows `[data-theme="dark"]`.
The dark values in `globals.css` are placeholders, to be reviewed screen by screen.

To switch it on later, set `data-theme` on `<html>` from `src/theme/themeContext.tsx`, which already picks `theme-light` or `theme-dark` per tenant and user.
Until then, shadcn components stay light, also in tenants with dark mode on.
