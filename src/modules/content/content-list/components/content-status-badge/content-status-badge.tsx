import { Badge } from '@/design-system/components/badge/badge'
import type { BadgeProps } from '@/design-system/components/badge/badge'
import { publicationStatus, publicationStatusLabels } from '@/modules/content/shared/constants'
import type { ContentStatusBadgeProps } from './types'

const statusConfig: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
  [publicationStatus.Published]: {
    label: publicationStatusLabels[publicationStatus.Published],
    variant: 'success',
  },
  [publicationStatus.Draft]: {
    label: publicationStatusLabels[publicationStatus.Draft],
    variant: 'neutral',
  },
  [publicationStatus.Scheduled]: {
    label: publicationStatusLabels[publicationStatus.Scheduled],
    variant: 'info',
  },
  [publicationStatus.Archived]: {
    label: publicationStatusLabels[publicationStatus.Archived],
    variant: 'warning',
  },
}

export const ContentStatusBadge = ({ status }: ContentStatusBadgeProps) => {
  const config = statusConfig[status] ?? { label: status, variant: 'neutral' as const }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
