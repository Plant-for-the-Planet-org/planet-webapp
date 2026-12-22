import { describe, expect, it } from 'vitest';
import tailwindConfig from '../../../tailwind.config';
import { cn } from '../utils';

// A custom key tailwind-merge does not know must be added to utils.ts. These fail until it is.
const fontSizes = Object.keys(tailwindConfig.theme?.fontSize ?? {});
const zLayers = Object.keys(tailwindConfig.theme?.extend?.zIndex ?? {});

describe('cn', () => {
  it('lets the later z-index win, including the named layers', () => {
    expect(cn('z-50', 'z-modal')).toBe('z-modal');
    expect(cn('z-modal', 'z-popover')).toBe('z-popover');
    expect(cn('z-tooltip', 'z-10')).toBe('z-10');
  });

  it('still merges status and brand colors', () => {
    expect(cn('bg-success', 'bg-danger')).toBe('bg-danger');
    expect(cn('text-success-foreground', 'text-warning-foreground')).toBe(
      'text-warning-foreground'
    );
  });

  it.each(fontSizes)(
    'keeps text-%s next to a color, and lets it win over another size',
    (size) => {
      const other = size === 'sm' ? 'text-lg' : 'text-sm';
      expect(cn(`text-${size}`, 'text-primary')).toBe(
        `text-${size} text-primary`
      );
      expect(cn(other, `text-${size}`)).toBe(`text-${size}`);
    }
  );

  it.each(zLayers)('lets z-%s win over z-50', (layer) => {
    expect(cn('z-50', `z-${layer}`)).toBe(`z-${layer}`);
  });
});
