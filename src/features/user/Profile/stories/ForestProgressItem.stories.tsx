import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs';

import ForestProgressItem from '../ForestProgress/ForestProgressItem';

const meta: Meta<typeof ForestProgressItem> = {
  component: ForestProgressItem,
  title: 'Components/ForestProgressItem',
  args: {
    dataType: 'treesPlanted',
    profilePageType: 'private',
    handleEditTargets: () => undefined,
    gift: 0,
  },
};

export default meta;

type Story = StoryObj<typeof ForestProgressItem>;

export const BelowTarget: Story = {
  args: { target: 100, personal: 25, treemapper: 15 },
};

export const PastTarget: Story = {
  args: { target: 100, personal: 40, treemapper: 111 },
};

export const PastTargetWithGifts: Story = {
  args: { target: 100, personal: 40, treemapper: 111, gift: 60 },
};

export const FarPastTarget: Story = { args: { target: 1, personal: 5000 } };

export const NoTarget: Story = {
  args: { target: 0, personal: 40, treemapper: 111 },
};

export const AreaRestored: Story = {
  args: { dataType: 'areaRestored', target: 100, personal: 120 },
};

const COLOR_CASES: [
  string,
  Partial<ComponentProps<typeof ForestProgressItem>>
][] = [
  ['Nothing planted yet', { target: 100, personal: 0 }],
  ['Webapp only, below target', { target: 100, personal: 40 }],
  [
    'TreeMapper only, below target',
    { target: 100, personal: 0, treemapper: 40 },
  ],
  ['All three colors', { target: 100, personal: 35, treemapper: 30 }],
  ['Both, past target', { target: 100, personal: 60, treemapper: 91 }],
  [
    'Both with gifts, far past target',
    { target: 100, personal: 140, gift: 60, treemapper: 200 },
  ],
  ['No target set', { target: 0, personal: 60, treemapper: 91 }],
  ['Area restored', { dataType: 'areaRestored', target: 100, personal: 60 }],
  ['Area conserved', { dataType: 'areaConserved', target: 100, personal: 130 }],
];

export const AllColorCases: Story = {
  args: { target: 100, personal: 0 },
  render: (args) => (
    <div style={{ display: 'grid', gap: 20 }}>
      {COLOR_CASES.map(([label, props]) => (
        <div key={label}>
          <p style={{ margin: '0 0 6px', fontSize: 13 }}>{label}</p>
          <ForestProgressItem {...args} {...props} />
        </div>
      ))}
    </div>
  ),
};
