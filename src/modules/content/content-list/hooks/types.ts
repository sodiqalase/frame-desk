import type { ContentItem } from '@/modules/content/shared/types';
import type { ContentListFilters } from '../types';
import type { Permissions } from '@/shared/types';

export interface UseContentPaginationResult {
  page: number;
  pageSize: number;
  setPage: (p: number) => void;
  setPageSize: (ps: number) => void;
}

export interface UseContentDetailParamResult {
  contentId: string | null;
  handleOpenDetail: (item: ContentItem) => void;
  handleCloseDetail: () => void;
}

export interface UseContentFiltersResult {
  filters: ContentListFilters;
  setFilters: (patch: Partial<ContentListFilters>) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
  localSearch: string;
  handleSearchChange: (value: string) => void;
}

export interface UseContentListResult {
  workspaceId: string;
  permissions: Permissions | null;
  isMobile: boolean;
  filters: ContentListFilters;
  setFilters: (patch: Partial<ContentListFilters>) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
  localSearch: string;
  handleSearchChange: (value: string) => void;
  items: ContentItem[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  totalCount: number;
  page: number;
  pageSize: number;
  setPage: (p: number) => void;
  setPageSize: (ps: number) => void;
  contentId: string | null;
  actionSheetItem: ContentItem | null;
  handleRowPress: (item: ContentItem) => void;
  handleOpenDetail: (item: ContentItem) => void;
  handleCloseDetail: () => void;
  handleDismissActionSheet: () => void;
  downgradeToViewer: () => void;
}
