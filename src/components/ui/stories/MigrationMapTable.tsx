import { cn } from '@/lib/utils';

type Status = 'ready' | 'partial' | 'reference' | 'missing';

type Row = {
  mui: string;
  files: string;
  shadcn: string;
  status: Status;
};

// File counts are from develop. Each page PR updates this table as it adds components.
const ROWS: Row[] = [
  { mui: 'Button', files: '35', shadcn: 'Button', status: 'ready' },
  {
    mui: 'TextField',
    files: '31',
    shadcn: 'Input (reference in #2989). No Label, Form or Textarea yet.',
    status: 'partial',
  },
  { mui: 'Alert', files: '14', shadcn: 'Alert', status: 'missing' },
  {
    mui: 'CircularProgress',
    files: '13',
    shadcn: 'Spinner',
    status: 'missing',
  },
  { mui: 'Modal', files: '12', shadcn: 'Dialog, Sheet', status: 'reference' },
  {
    mui: 'MenuItem / Select',
    files: '9',
    shadcn: 'Select. No DropdownMenu yet.',
    status: 'reference',
  },
  { mui: 'Grid / Box', files: '7', shadcn: 'Tailwind layout', status: 'ready' },
  { mui: 'Snackbar', files: '6', shadcn: 'Sonner', status: 'missing' },
  {
    mui: 'IconButton',
    files: '6',
    shadcn: 'Button size="icon"',
    status: 'ready',
  },
  {
    mui: 'Date pickers',
    files: '6',
    shadcn: 'Calendar + Popover',
    status: 'reference',
  },
  {
    mui: 'Table',
    files: '5',
    shadcn: 'Table. No pagination yet.',
    status: 'reference',
  },
  { mui: 'Popover', files: '6', shadcn: 'Popover', status: 'reference' },
  { mui: 'Tooltip', files: '4', shadcn: 'Tooltip', status: 'missing' },
  { mui: 'Switch', files: '3', shadcn: 'Switch', status: 'missing' },
  { mui: 'Radio', files: '3', shadcn: 'RadioGroup', status: 'missing' },
  { mui: 'Autocomplete', files: '3', shadcn: 'Combobox', status: 'missing' },
  { mui: 'Divider', files: '3', shadcn: 'Separator', status: 'reference' },
  { mui: 'Tabs', files: '2', shadcn: 'Tabs', status: 'reference' },
  {
    mui: 'ContentLoaders',
    files: '',
    shadcn: 'Skeleton',
    status: 'reference',
  },
  { mui: 'Avatar', files: '1', shadcn: 'Avatar', status: 'missing' },
  { mui: 'LinearProgress', files: '1', shadcn: 'Progress', status: 'missing' },
  {
    mui: 'MUI icons, custom SVG',
    files: '',
    shadcn: 'lucide-react',
    status: 'ready',
  },
];

const STATUS: Record<Status, { label: string; classes: string }> = {
  ready: { label: 'Ready', classes: 'bg-success-soft text-success-foreground' },
  partial: {
    label: 'Partial',
    classes: 'bg-warning-soft text-warning-foreground',
  },
  reference: {
    label: 'Reference in #2989',
    classes: 'bg-info-soft text-info-foreground',
  },
  missing: { label: 'Missing', classes: 'bg-muted text-muted-foreground' },
};

const CELL = 'border-b px-3 py-2 text-left align-top';

export const MigrationMapTable = () => (
  // border-separate: with border-collapse the cell padding is ignored when preflight is off.
  <table className="w-full border-separate border-spacing-0 rounded-lg border font-sans text-sm text-foreground">
    <thead>
      <tr className="bg-muted">
        <th className={cn(CELL, 'font-medium')}>MUI part</th>
        <th className={cn(CELL, 'font-medium')}>Files on develop</th>
        <th className={cn(CELL, 'font-medium')}>shadcn match</th>
        <th className={cn(CELL, 'font-medium')}>Status</th>
      </tr>
    </thead>
    <tbody>
      {ROWS.map((row) => (
        <tr key={row.mui}>
          <td className={cn(CELL, 'font-medium')}>{row.mui}</td>
          <td className={CELL}>{row.files || 'not counted'}</td>
          <td className={CELL}>{row.shadcn}</td>
          <td className={CELL}>
            <span
              className={cn(
                'inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium',
                STATUS[row.status].classes
              )}
            >
              {STATUS[row.status].label}
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);
