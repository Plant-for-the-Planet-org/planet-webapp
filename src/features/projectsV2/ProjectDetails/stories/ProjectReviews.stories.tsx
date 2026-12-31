import type { Meta, StoryObj } from '@storybook/nextjs';
import ProjectReviews from '../components/ProjectReviews';

const meta: Meta<typeof ProjectReviews> = {
  title: 'Projects/Common/ProjectReview',
  component: ProjectReviews,
};

export default meta;
type Story = StoryObj<typeof ProjectReviews>;

const reviews = [
  {
    pdf: '6453b5a357425095001115.pdf',
    document: null,
    issueMonth: '11-2021',
    id: '1234',
  },
  {
    pdf: '6453b5a357425095001115.pdf',
    document: null,
    issueMonth: '06-2021',
    id: '5678',
  },
];

export const Preview: Story = {
  args: {
    reviews: reviews,
  },
};
