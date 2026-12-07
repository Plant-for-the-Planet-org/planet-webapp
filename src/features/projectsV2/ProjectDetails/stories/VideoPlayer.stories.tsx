import type { Meta, StoryObj } from '@storybook/nextjs';
import { fn } from 'storybook/test';
import VideoPlayer from '../components/VideoPlayer';

const meta: Meta<typeof VideoPlayer> = {
  title: 'Projects/Details/VideoPlayer',
  component: VideoPlayer,
  args: {
    onConsentChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof VideoPlayer>;

export const Preview: Story = {
  args: {
    videoUrl: 'https://www.youtube.com/watch?v=YG1558vDIns',
  },
};
