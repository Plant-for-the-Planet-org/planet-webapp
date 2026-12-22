import type { Meta, StoryObj } from '@storybook/nextjs';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';
import { DocNote, DocPage, DocSection } from './DocLayout';

type Size = { className: string; weight?: string; use: string };

// Class names are written out in full so Tailwind generates them.
const SIZES: Size[] = [
  { className: 'text-xxs', use: 'Short labels and counts only.' },
  { className: 'text-xs', use: 'Captions, helper text, badges.' },
  { className: 'text-sm', use: 'Body text. The default.' },
  { className: 'text-base', use: 'Larger body text, inputs on mobile.' },
  { className: 'text-lg', use: 'Lead text, card titles.' },
  { className: 'text-xl', weight: 'font-semibold', use: 'Section titles.' },
  {
    className: 'text-2xl',
    weight: 'font-semibold',
    use: 'Page section titles.',
  },
  { className: 'text-3xl', weight: 'font-bold', use: 'Page titles.' },
  {
    className: 'text-4xl',
    weight: 'font-bold',
    use: 'Hero numbers and headlines.',
  },
];

/** Shows the size, line height and weight the browser really applies. */
const SizeRow = ({ size }: { size: Size }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [measured, setMeasured] = useState('');

  useEffect(() => {
    if (!ref.current) return;
    const style = getComputedStyle(ref.current);
    setMeasured(
      `${style.fontSize} / ${style.lineHeight}, weight ${style.fontWeight}`
    );
  }, []);

  return (
    <div className="grid grid-cols-1 items-baseline gap-2 border-b py-4 last:border-b-0 md:grid-cols-[10rem_1fr_14rem]">
      <span className="flex flex-col">
        <code className="text-xs font-medium">
          {cn(size.className, size.weight)}
        </code>
        <span className="text-xs text-muted-foreground">
          {measured || '...'}
        </span>
      </span>
      <span ref={ref} className={cn(size.className, size.weight, 'truncate')}>
        Every tree counts
      </span>
      <span className="text-xs text-muted-foreground">{size.use}</span>
    </div>
  );
};

const TypePage = () => (
  <DocPage
    title="Type"
    intro="Nine sizes from 10px to 48px. Each size sets its own line height. Weight is a separate class: titles add font-semibold or font-bold, as shown below. The font is the tenant's font (font-sans), the system font by default."
  >
    <DocSection title="Scale">
      <div className="flex flex-col">
        {SIZES.map((size) => (
          <SizeRow key={size.className} size={size} />
        ))}
      </div>
    </DocSection>

    <DocNote>
      Sizes do not set weight, so md:text-xl on a font-normal line stays normal.
      Always write the weight next to the size on a title.
    </DocNote>

    <DocNote tone="warning">
      text-xxs (10px) is for short labels and tags only, like a badge or a
      count. Never use it for sentences or for text people must read to act. Use
      text-xs (12px) or larger.
    </DocNote>
  </DocPage>
);

const meta: Meta = {
  title: 'Design system/Foundations/Type',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;

export const Type: StoryObj = { render: () => <TypePage /> };
