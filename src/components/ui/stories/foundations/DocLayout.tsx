import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const DocPage = ({
  title,
  intro,
  children,
}: {
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) => (
  <div className="flex max-w-5xl flex-col gap-10 bg-background p-8 font-sans text-sm text-foreground">
    <header className="flex flex-col gap-2">
      <h1 className="m-0 text-3xl font-bold">{title}</h1>
      <p className="m-0 max-w-2xl text-muted-foreground">{intro}</p>
    </header>
    {children}
  </div>
);

export const DocSection = ({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) => (
  <section className="flex flex-col gap-4">
    <div className="flex flex-col gap-1">
      <h2 className="m-0 text-xl font-semibold">{title}</h2>
      {intro && <p className="m-0 max-w-2xl text-muted-foreground">{intro}</p>}
    </div>
    {children}
  </section>
);

export const DocNote = ({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'warning';
  children: ReactNode;
}) => (
  <p
    className={cn(
      'm-0 rounded-md px-4 py-3',
      tone === 'warning'
        ? 'bg-warning-soft text-warning-foreground'
        : 'bg-info-soft text-info-foreground'
    )}
  >
    {children}
  </p>
);

/** Shows a WCAG ratio and whether it passes the given minimum. */
export const ContrastBadge = ({
  ratio,
  min = 4.5,
}: {
  ratio: number | null;
  min?: number;
}) => {
  if (ratio === null) return null;
  const passes = ratio >= min;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        passes
          ? 'bg-success-soft text-success-foreground'
          : 'bg-danger-soft text-danger-foreground'
      )}
    >
      {ratio.toFixed(1)}:1 {passes ? 'passes' : 'fails'} {min}:1
    </span>
  );
};
