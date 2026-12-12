import type { ContentListFilters } from '../../types';

export interface ContentFiltersProps {
  filters: ContentListFilters;
  onFiltersChange: (filters: ContentListFilters) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}
