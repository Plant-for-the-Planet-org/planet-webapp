import type { Meta, StoryObj } from '@storybook/nextjs';

import { cn } from '@/lib/utils';
import { brandPalette } from '@/styles/brandPalette';
import { ContrastBadge, DocNote, DocPage, DocSection } from './DocLayout';
import { contrastRatio, useTokenHexes } from './tokenColors';

type Pair = {
  surface: string;
  text: string;
  classes: string;
  ds: string;
  use: string;
};

// A surface token with the text token meant to sit on it.
// Class names are written out in full so Tailwind generates them.
const ROLE_PAIRS: Pair[] = [
  {
    surface: 'background',
    text: 'foreground',
    classes: 'bg-background text-foreground',
    ds: 'white / coreText',
    use: 'Page background and body text.',
  },
  {
    surface: 'background',
    text: 'muted-foreground',
    classes: 'bg-background text-muted-foreground',
    ds: 'white / softText',
    use: 'Secondary text: hints, captions, metadata.',
  },
  {
    surface: 'card',
    text: 'card-foreground',
    classes: 'bg-card text-card-foreground',
    ds: 'white / coreText',
    use: 'Cards and panels.',
  },
  {
    surface: 'popover',
    text: 'popover-foreground',
    classes: 'bg-popover text-popover-foreground',
    ds: 'white / coreText',
    use: 'Menus, selects, popovers.',
  },
  {
    surface: 'primary',
    text: 'primary-foreground',
    classes: 'bg-primary text-primary-foreground',
    ds: 'primaryColor (Planet Green) / white',
    use: 'The main action. One per view.',
  },
  {
    surface: 'secondary',
    text: 'secondary-foreground',
    classes: 'bg-secondary text-secondary-foreground',
    ds: 'softGreen / primaryColor',
    use: 'A second, quieter action.',
  },
  {
    surface: 'muted',
    text: 'muted-foreground',
    classes: 'bg-muted text-muted-foreground',
    ds: 'backgroundBase / softText',
    use: 'Quiet fills: table headers, empty states.',
  },
  {
    surface: 'accent',
    text: 'accent-foreground',
    classes: 'bg-accent text-accent-foreground',
    ds: 'softGreen / primaryColor',
    use: 'Hover and selected states in menus and lists.',
  },
  {
    surface: 'destructive',
    text: 'destructive-foreground',
    classes: 'bg-destructive text-destructive-foreground',
    ds: 'Deep Red (new) / white',
    use: 'Only the final step that deletes or destroys.',
  },
];

type Line = { name: string; classes: string; ds: string; use: string };

const LINE_TOKENS: Line[] = [
  {
    name: 'border',
    classes: 'border-2 border-border',
    ds: 'neutral grey (not in ds)',
    use: 'Borders of cards, tables, dividers.',
  },
  {
    name: 'input',
    classes: 'border-2 border-input',
    ds: 'neutral grey (not in ds)',
    use: 'Borders of inputs and outline buttons.',
  },
  {
    name: 'ring',
    classes: 'border-2 border-ring',
    ds: 'primaryColor',
    use: 'Focus ring for keyboard users.',
  },
];

type Status = {
  name: string;
  dot: string;
  badge: string;
  ds: string;
  use: string;
};

const STATUSES: Status[] = [
  {
    name: 'success',
    dot: 'bg-success',
    badge: 'bg-success-soft text-success-foreground',
    ds: 'leafGreen / softGreen / primaryColor',
    use: 'Paid, done, active.',
  },
  {
    name: 'warning',
    dot: 'bg-warning',
    badge: 'bg-warning-soft text-warning-foreground',
    ds: 'goldenYellow / softYellow / coreText',
    use: 'Pending, needs attention.',
  },
  {
    name: 'danger',
    dot: 'bg-danger',
    badge: 'bg-danger-soft text-danger-foreground',
    ds: 'fireRed / softRed / Deep Red',
    use: 'Failed, overdue, error.',
  },
  {
    name: 'info',
    dot: 'bg-info',
    badge: 'bg-info-soft text-info-foreground',
    ds: 'oceanBlue / softBlue / deepBlue',
    use: 'Neutral notes and tips.',
  },
];

const TOKEN_NAMES = [
  ...ROLE_PAIRS.flatMap((p) => [p.surface, p.text]),
  ...LINE_TOKENS.map((l) => l.name),
  ...STATUSES.flatMap((s) => [
    s.name,
    `${s.name}-soft`,
    `${s.name}-foreground`,
  ]),
];

const Hex = ({ value }: { value?: string }) => (
  <code className="text-xs text-muted-foreground">{value || '...'}</code>
);

const ColorsPage = () => {
  const hex = useTokenHexes(TOKEN_NAMES);

  return (
    <DocPage
      title="Colors"
      intro="Colors are named by role: what they are for, not what they look like. Use a role token first. Every value on this page is read from the live CSS variables in src/styles/globals.css."
    >
      <DocNote tone="warning">
        Dark mode is not live. The dark values in globals.css are placeholders,
        to be reviewed screen by screen. This page shows the light theme only.
      </DocNote>

      <DocSection
        title="Role tokens"
        intro="Each surface comes with the text color meant for it. Text needs 4.5:1."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROLE_PAIRS.map((pair) => (
            <div
              key={`${pair.surface}-${pair.text}`}
              className="flex flex-col overflow-hidden rounded-lg border"
            >
              <div className={cn('flex h-20 items-center px-4', pair.classes)}>
                <span className="text-base font-medium">Aa Plant trees</span>
              </div>
              <div className="flex flex-col gap-1 p-4">
                <code className="text-xs font-medium">{pair.classes}</code>
                <span className="flex gap-2">
                  <Hex value={hex[pair.surface]} />
                  <Hex value={hex[pair.text]} />
                </span>
                <span className="text-xs text-muted-foreground">
                  ds: {pair.ds}
                </span>
                <span>{pair.use}</span>
                <span>
                  <ContrastBadge
                    ratio={contrastRatio(hex[pair.surface], hex[pair.text])}
                  />
                </span>
              </div>
            </div>
          ))}
        </div>
      </DocSection>

      <DocSection
        title="Lines"
        intro="Borders and the focus ring. Contrast is shown against the page background."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {LINE_TOKENS.map((line) => (
            <div key={line.name} className="flex flex-col gap-2">
              <div
                className={cn('h-16 rounded-lg bg-background', line.classes)}
              />
              <code className="text-xs font-medium">border-{line.name}</code>
              <Hex value={hex[line.name]} />
              <span className="text-xs text-muted-foreground">
                ds: {line.ds}
              </span>
              <span>{line.use}</span>
              <span>
                {line.name === 'ring' ? (
                  <ContrastBadge
                    ratio={contrastRatio(hex.ring, hex.background)}
                    min={3}
                  />
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {contrastRatio(hex[line.name], hex.background)?.toFixed(1)}
                    :1 on background
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          The focus ring needs 3:1. Borders are decoration, so they have no
          minimum, as long as the content inside does not depend on them.
        </p>
      </DocSection>

      <DocSection
        title="Status"
        intro="Three tokens each. The base color is for dots and icons. The -soft color is the fill. The -foreground color is the text on that fill. Never put white text on a status color."
      >
        <div className="flex flex-col rounded-lg border">
          {STATUSES.map((status) => (
            <div
              key={status.name}
              className="grid grid-cols-1 items-center gap-3 border-b p-4 last:border-b-0 md:grid-cols-4"
            >
              <span
                className={cn(
                  'inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-medium',
                  status.badge
                )}
              >
                <span className={cn('size-2 rounded-full', status.dot)} />
                {status.name}
              </span>
              <span className="flex flex-col gap-1">
                <code className="text-xs">
                  {status.dot}, {status.badge}
                </code>
                <span className="flex gap-2">
                  <Hex value={hex[status.name]} />
                  <Hex value={hex[`${status.name}-soft`]} />
                  <Hex value={hex[`${status.name}-foreground`]} />
                </span>
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">
                  ds: {status.ds}
                </span>
                <span>{status.use}</span>
              </span>
              <span>
                <ContrastBadge
                  ratio={contrastRatio(
                    hex[`${status.name}-soft`],
                    hex[`${status.name}-foreground`]
                  )}
                />
              </span>
            </div>
          ))}
        </div>
      </DocSection>

      <DocSection
        title="Brand palette"
        intro="The solid ds colors, as brand-* classes (bg-brand-golden-yellow). Only for color that is not a UI state: charts, illustrations, special badges. They do not change with the theme."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {Object.entries(brandPalette).map(([name, value]) => (
            <div key={name} className="flex flex-col gap-1">
              <div
                className="h-12 rounded-md border"
                style={{ backgroundColor: value }}
              />
              <code className="text-xs font-medium">brand-{name}</code>
              <Hex value={value} />
            </div>
          ))}
        </div>
      </DocSection>
    </DocPage>
  );
};

const meta: Meta = {
  title: 'Design system/Foundations/Colors',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;

export const Colors: StoryObj = { render: () => <ColorsPage /> };
