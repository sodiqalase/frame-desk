import type { ContentItem } from '@/modules/content/shared/types';

export interface RowActionsSheetProps {
  item: ContentItem;
  onViewDetails: (item: ContentItem) => void;
  onClose: () => void;
}
