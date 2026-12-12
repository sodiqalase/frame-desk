import { Badge } from '@/design-system/components/badge/badge';
import type { BadgeProps } from '@/design-system/components/badge/badge';
import { publicationStatus } from '@/modules/content/shared/constants';
import type { ContentStatusBadgeProps } from './types';

const statusConfig: Record<
  string,
  { label: string; variant: BadgeProps['variant'] }
> = {
  [publicationStatus.Published]: { label: 'Published', variant: 'success' },
  [publicationStatus.Draft]:     { label: 'Draft',     variant: 'neutral' },
  [publicationStatus.Scheduled]: { label: 'Scheduled', variant: 'info' },
  [publicationStatus.Archived]:  { label: 'Archived',  variant: 'warning' },
};

export const ContentStatusBadge = ({ status }: ContentStatusBadgeProps) => {
  const config = statusConfig[status] ?? { label: status, variant: 'neutral' as const };
  return <Badge variant={config.variant}>{config.label}</Badge>;
};
