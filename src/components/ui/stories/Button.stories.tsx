import type { Meta, StoryObj } from '@storybook/nextjs';
import { Plus } from 'lucide-react';

import { Button, type ButtonProps } from '../button';
import { DocNote, DocPage, DocSection } from './foundations/DocLayout';

type Variant = NonNullable<ButtonProps['variant']>;

const VARIANTS: { variant: Variant; use: string }[] = [
  { variant: 'default', use: 'The main action. One per view.' },
  { variant: 'secondary', use: 'A second action next to the main one.' },
  { variant: 'outline', use: 'Neutral actions, and Cancel.' },
  { variant: 'ghost', use: 'Low-key actions in toolbars and lists.' },
  { variant: 'link', use: 'An action that reads like a link.' },
  {
    variant: 'destructive',
    use: 'Only the final step that deletes or destroys.',
  },
];

// The hover and focus-visible looks from button.tsx, added as classes so a static snapshot can show them.
// Keep in sync with button.tsx.
const HOVER: Record<Variant, string> = {
  default: 'bg-primary/90',
  secondary: 'bg-secondary/80',
  outline: 'bg-accent text-accent-foreground',
  ghost: 'bg-accent text-accent-foreground',
  link: 'underline',
  destructive: 'bg-destructive/90',
};
const FOCUS_VISIBLE = 'ring-2 ring-ring ring-offset-2';

const STATES = [
  { label: 'Rest', props: (_: Variant) => ({}) },
  { label: 'Hover', props: (v: Variant) => ({ className: HOVER[v] }) },
  { label: 'Focus', props: () => ({ className: FOCUS_VISIBLE }) },
  { label: 'Disabled', props: () => ({ disabled: true }) },
];

const ButtonPage = () => (
  <DocPage
    title="Button"
    intro="src/components/ui/button.tsx. 40px high, 10px corners, 14px medium text. Try the live buttons: hover them and press Tab to see the focus ring."
  >
    <DocSection title="Variants">
      <div className="flex flex-col">
        {VARIANTS.map(({ variant, use }) => (
          <div
            key={variant}
            className="grid grid-cols-1 items-center gap-3 border-b py-3 last:border-b-0 md:grid-cols-[10rem_12rem_1fr]"
          >
            <code className="text-xs font-medium">
              variant=&quot;{variant}&quot;
            </code>
            <span>
              <Button variant={variant}>Plant trees</Button>
            </span>
            <span className="text-muted-foreground">{use}</span>
          </div>
        ))}
      </div>
    </DocSection>

    <DocSection title="Sizes">
      <div className="flex flex-wrap items-center gap-4">
        <Button size="sm">Small (sm)</Button>
        <Button>Default</Button>
        <Button size="lg">Large (lg)</Button>
        <Button size="icon" aria-label="Add">
          <Plus />
        </Button>
        <Button>
          <Plus />
          With icon
        </Button>
      </div>
      <p className="m-0 text-xs text-muted-foreground">
        sm 36px, default 40px, lg 44px, icon 40 by 40px. An icon-only button
        needs an aria-label.
      </p>
    </DocSection>

    <DocSection
      title="States"
      intro="Hover and Focus are shown with the same classes the Button uses on :hover and :focus-visible, so they show in a snapshot."
    >
      <div className="overflow-x-auto">
        <div className="grid min-w-[40rem] p-1 grid-cols-[8rem_repeat(4,1fr)] items-center gap-3">
          <span />
          {STATES.map((s) => (
            <span key={s.label} className="text-xs font-medium">
              {s.label}
            </span>
          ))}
          {VARIANTS.map(({ variant }) => (
            <div key={variant} className="contents">
              <code className="text-xs">{variant}</code>
              {STATES.map((s) => (
                <span key={s.label}>
                  <Button variant={variant} tabIndex={-1} {...s.props(variant)}>
                    Button
                  </Button>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </DocSection>

    <DocSection title="Do and don't">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-lg border p-4">
          <span className="text-xs font-medium text-success-foreground">
            Do
          </span>
          <div className="flex gap-2">
            <Button variant="outline">Cancel</Button>
            <Button>Save</Button>
          </div>
          <span>One primary button per view. Cancel is outline or ghost.</span>
        </div>
        <div className="flex flex-col gap-3 rounded-lg border p-4">
          <span className="text-xs font-medium text-danger-foreground">
            Don&apos;t
          </span>
          <div className="flex gap-2">
            <Button variant="destructive">Cancel</Button>
            <Button>Save</Button>
            <Button>Save and add</Button>
          </div>
          <span>
            Cancel is not red. Two primary buttons compete for attention.
          </span>
        </div>
      </div>
      <DocNote>
        destructive (Deep Red) is only for the final step that deletes or
        destroys, such as &quot;Delete account&quot; in a confirm dialog. The
        first button that opens that dialog is outline.
      </DocNote>
    </DocSection>
  </DocPage>
);

const meta: Meta<typeof Button> = {
  title: 'Design system/Components/Button',
  component: Button,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Overview: Story = { render: () => <ButtonPage /> };

/** One Button with controls, to try props. */
export const Playground: Story = {
  args: { children: 'Plant trees', variant: 'default', size: 'default' },
  parameters: { layout: 'centered' },
};
