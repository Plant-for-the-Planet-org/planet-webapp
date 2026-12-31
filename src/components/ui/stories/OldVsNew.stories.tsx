import type { Meta, StoryObj } from '@storybook/nextjs';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
// The one place in migrated code allowed to import MUI: this page compares old and new.
// eslint-disable-next-line no-restricted-imports
import { Button as MuiButton } from '@mui/material';

import { Button } from '../button';
import { DocPage, DocSection } from './foundations/DocLayout';

/** Shows the real height, text size and corner radius of the element inside. */
const Measured = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState('');

  useEffect(() => {
    const el = ref.current?.firstElementChild;
    if (!el) return;
    const style = getComputedStyle(el);
    setSize(
      `${Math.round(el.getBoundingClientRect().height)}px high, ${
        style.fontSize
      } text, ${style.borderTopLeftRadius} corners`
    );
  }, []);

  return (
    <div className="flex flex-col items-start gap-2">
      <div ref={ref}>{children}</div>
      <span className="text-xs text-muted-foreground">{size || '...'}</span>
    </div>
  );
};

const Comparison = ({
  title,
  note,
  oldPart,
  newPart,
}: {
  title: string;
  note: string;
  oldPart: ReactNode;
  newPart: ReactNode;
}) => (
  <DocSection title={title} intro={note}>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <span className="text-xs font-medium text-muted-foreground">
          Old: MUI with the app theme
        </span>
        <Measured>{oldPart}</Measured>
      </div>
      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <span className="text-xs font-medium text-muted-foreground">
          New: shadcn with the tokens
        </span>
        <Measured>{newPart}</Measured>
      </div>
    </div>
  </DocSection>
);

const OldVsNewPage = () => (
  <DocPage
    title="Old vs new"
    intro="Migrated pages get the new look from day one. They do not copy MUI's pills or floating labels. Sizes under each part are measured live. More parts are added here when their shadcn version exists (text field, select, dialog)."
  >
    <Comparison
      title="Button: primary"
      note="The tall pill becomes a 40px button with 10px corners and 14px text. Same Planet Green."
      oldPart={<MuiButton variant="contained">Plant trees</MuiButton>}
      newPart={<Button>Plant trees</Button>}
    />
    <Comparison
      title="Button: secondary"
      note="MUI's outlined pill becomes the outline Button. For a second action next to the main one, secondary (soft green) also works."
      oldPart={<MuiButton variant="outlined">Plant trees</MuiButton>}
      newPart={<Button variant="outline">Plant trees</Button>}
    />
  </DocPage>
);

const meta: Meta = {
  title: 'Design system/Old vs new',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;

export const OldVsNew: StoryObj = {
  name: 'Old vs new',
  render: () => <OldVsNewPage />,
};
