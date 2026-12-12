import type { ContentItem } from '@/modules/content/shared/types';

export interface ContentTableProps {
  items: ContentItem[];
  /** Show skeleton rows in the body; header remains visible. */
  isLoading: boolean;
  /** Show an error state inside the body when true and not loading. */
  isError: boolean;
  /** True when any filter is active — changes the empty-state copy. */
  hasFilters: boolean;
  /** Number of skeleton rows to render while loading. Defaults to 10. */
  skeletonRows?: number;
  onRowPress: (item: ContentItem) => void;
  onRetry: () => void;
  onClearFilters: () => void;
  /** Pagination — forwarded to the sticky bar below the table. */
  totalCount: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}
