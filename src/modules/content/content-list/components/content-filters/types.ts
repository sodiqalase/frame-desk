import type { ContentListFilters } from '../../types';

export interface FilterSelectProps<T extends string> {
  label: string;
  allLabel?: string;
  value: T | '';
  options: { value: T; label: string }[];
  onChange: (value: T | '') => void;
}

export interface ContentFiltersProps {
  filters: ContentListFilters;
  onFiltersChange: (patch: Partial<ContentListFilters>) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  localSearch: string;
  handleSearchChange: (value: string) => void;
}
