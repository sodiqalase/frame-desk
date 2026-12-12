import type { ContentItem } from '@/modules/content/shared/types';

export interface ContentCardListProps {
  items: ContentItem[];
  isLoading: boolean;
  isError: boolean;
  hasFilters: boolean;
  skeletonRows?: number;
  /** Called when the user taps a card — opens the action sheet on mobile. */
  onCardPress: (item: ContentItem) => void;
  onRetry: () => void;
  onClearFilters: () => void;
  totalCount: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}
