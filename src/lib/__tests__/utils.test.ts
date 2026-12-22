import { describe, expect, it } from 'vitest';
import { cn } from '../utils';

describe('cn', () => {
  it('keeps text-xxs next to a text color', () => {
    expect(cn('text-xxs', 'text-primary')).toBe('text-xxs text-primary');
  });

  it('lets the later font size win, including text-xxs', () => {
    expect(cn('text-sm', 'text-xxs')).toBe('text-xxs');
    expect(cn('text-xxs', 'text-sm')).toBe('text-sm');
  });

  it('lets the later z-index win, including the named layers', () => {
    expect(cn('z-50', 'z-modal')).toBe('z-modal');
    expect(cn('z-modal', 'z-popover')).toBe('z-popover');
    expect(cn('z-tooltip', 'z-10')).toBe('z-10');
  });

  it('still merges status and brand colors', () => {
    expect(cn('bg-success', 'bg-danger')).toBe('bg-danger');
    expect(cn('text-success-foreground', 'text-warning-foreground')).toBe('text-warning-foreground');
  });
});
