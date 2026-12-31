import type { Meta, StoryObj } from '@storybook/nextjs';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';
import { DocPage, DocSection } from './DocLayout';

/** Reads one computed style property of the element after mount. */
const useComputed = <T extends HTMLElement>(
  property: keyof CSSStyleDeclaration
) => {
  const ref = useRef<T>(null);
  const [value, setValue] = useState('');
  useEffect(() => {
    if (ref.current) setValue(String(getComputedStyle(ref.current)[property]));
  }, [property]);
  return [ref, value] as const;
};

// Class names are written out in full so Tailwind generates them.
const RADII = [
  { className: 'rounded-sm', use: 'Small parts: checkboxes, tags.' },
  { className: 'rounded-md', use: 'Buttons, inputs, selects.' },
  { className: 'rounded-lg', use: 'Cards, dialogs, panels.' },
  { className: 'rounded-full', use: 'Pills, avatars, status dots.' },
];

const SPACES = ['w-1', 'w-2', 'w-3', 'w-4', 'w-6', 'w-8', 'w-12', 'w-16'];

const SHADOWS = [
  { className: 'shadow-sm', use: 'Inputs, small raised parts.' },
  { className: 'shadow-md', use: 'Cards that lift on hover, menus.' },
  { className: 'shadow-lg', use: 'Dialogs and popovers.' },
];

const BREAKPOINTS = [
  { prefix: 'sm', width: '481px', scss: 'smTabletView' },
  { prefix: 'md', width: '768px', scss: 'mdTabletView' },
  { prefix: 'lg', width: '980px', scss: 'lgLaptopView' },
  { prefix: 'xl', width: '1200px', scss: 'xlDesktopView' },
];

const LAYERS = [
  { className: 'z-modal', use: 'Dialogs and sheets.', mui: 'modal 1300' },
  {
    className: 'z-popover',
    use: 'Menus, selects, popovers.',
    mui: 'snackbar 1400',
  },
  { className: 'z-toast', use: 'Toasts.', mui: 'between snackbar and tooltip' },
  {
    className: 'z-tooltip',
    use: 'Tooltips, always on top.',
    mui: 'tooltip 1500',
  },
];

const RadiusBox = ({ className, use }: { className: string; use: string }) => {
  const [ref, radius] = useComputed<HTMLDivElement>('borderTopLeftRadius');
  return (
    <div className="flex flex-col gap-1">
      <div
        ref={ref}
        className={cn(
          'h-16 w-24 border-2 border-primary bg-secondary',
          className
        )}
      />
      <code className="text-xs font-medium">{className}</code>
      <span className="text-xs text-muted-foreground">{radius || '...'}</span>
      <span className="text-xs">{use}</span>
    </div>
  );
};

const SpaceBar = ({ className }: { className: string }) => {
  const [ref, width] = useComputed<HTMLDivElement>('width');
  return (
    <div className="flex items-center gap-4">
      <code className="w-12 text-xs font-medium">
        {className.replace('w-', '')}
      </code>
      <div ref={ref} className={cn('h-4 bg-primary', className)} />
      <span className="text-xs text-muted-foreground">{width || '...'}</span>
    </div>
  );
};

const LayerRow = ({
  layer,
  index,
}: {
  layer: (typeof LAYERS)[number];
  index: number;
}) => {
  const [ref, zIndex] = useComputed<HTMLDivElement>('zIndex');
  return (
    <div
      ref={ref}
      className={cn(
        'absolute w-56 rounded-lg border bg-card px-3 py-2 shadow-md',
        layer.className
      )}
      style={{ top: index * 28, left: index * 40 }}
    >
      <code className="text-xs font-medium">
        {layer.className} ({zIndex || '...'})
      </code>
    </div>
  );
};

const ShapeAndLayersPage = () => (
  <DocPage
    title="Shape and layers"
    intro="Corners, spacing, shadows, breakpoints and stacking order for new components."
  >
    <DocSection
      title="Radius"
      intro="All radii come from --radius (12px). md is 2px less, sm 4px less."
    >
      <div className="flex flex-wrap gap-6">
        {RADII.map((r) => (
          <RadiusBox key={r.className} {...r} />
        ))}
      </div>
    </DocSection>

    <DocSection
      title="Spacing"
      intro="Tailwind's default scale: one step is 4px. Use it for padding, margin, gap, width and height (p-4, gap-2, h-10)."
    >
      <div className="flex flex-col gap-2">
        {SPACES.map((className) => (
          <SpaceBar key={className} className={className} />
        ))}
      </div>
    </DocSection>

    <DocSection title="Shadows" intro="Tailwind's default shadows.">
      <div className="flex flex-wrap gap-6 bg-muted p-6">
        {SHADOWS.map((s) => (
          <div
            key={s.className}
            className={cn(
              'flex w-48 flex-col gap-1 rounded-lg bg-card p-4',
              s.className
            )}
          >
            <code className="text-xs font-medium">{s.className}</code>
            <span className="text-xs text-muted-foreground">{s.use}</span>
          </div>
        ))}
      </div>
    </DocSection>

    <DocSection
      title="Breakpoints"
      intro="Mobile first: a prefix applies from that width up. The widths match the SCSS mixins, so new and old parts of a page switch at the same width. There is no 2xl."
    >
      <div className="flex flex-col rounded-lg border">
        {BREAKPOINTS.map((b) => (
          <div
            key={b.prefix}
            className="grid grid-cols-3 border-b px-4 py-2 last:border-b-0"
          >
            <code className="text-xs font-medium">{b.prefix}:</code>
            <span>{b.width} and up</span>
            <span className="text-muted-foreground">@include {b.scss}</span>
          </div>
        ))}
      </div>
      <p className="m-0">
        This window is:{' '}
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
          <span className="sm:hidden">below sm</span>
          <span className="hidden sm:inline md:hidden">sm</span>
          <span className="hidden md:inline lg:hidden">md</span>
          <span className="hidden lg:inline xl:hidden">lg</span>
          <span className="hidden xl:inline">xl</span>
        </span>
      </p>
    </DocSection>

    <DocSection
      title="Layers"
      intro="Named z-index values in the same order as MUI's, so a shadcn dialog and an MUI dialog can be open together. Do not use z-50 or other raw numbers."
    >
      <div className="relative h-40">
        {LAYERS.map((layer, index) => (
          <LayerRow key={layer.className} layer={layer} index={index} />
        ))}
      </div>
      <div className="flex flex-col rounded-lg border">
        {LAYERS.map((layer) => (
          <div
            key={layer.className}
            className="grid grid-cols-3 border-b px-4 py-2 last:border-b-0"
          >
            <code className="text-xs font-medium">{layer.className}</code>
            <span>{layer.use}</span>
            <span className="text-muted-foreground">MUI: {layer.mui}</span>
          </div>
        ))}
      </div>
    </DocSection>
  </DocPage>
);

const meta: Meta = {
  title: 'Design system/Foundations/Shape and layers',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;

export const ShapeAndLayers: StoryObj = {
  name: 'Shape and layers',
  render: () => <ShapeAndLayersPage />,
};
