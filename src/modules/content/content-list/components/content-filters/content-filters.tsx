import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

import { SearchInput } from '@/design-system/components/input/input';
import {
  SelectRoot,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from '@/design-system/components/select/select';
import { contentType, publicationStatus, visibility } from '@/modules/content/shared/constants';
import { useDebounce } from '@/shared/hooks/use-debounce';
import type { ContentFiltersProps } from './types';
import type { ContentListFilters } from '../../types';

// ─── Option lists ─────────────────────────────────────────────────────────────

const contentTypeOptions = [
  { value: contentType.Video,   label: 'Video' },
  { value: contentType.Article, label: 'Article' },
  { value: contentType.Podcast, label: 'Podcast' },
  { value: contentType.Image,   label: 'Image' },
];

const statusOptions = [
  { value: publicationStatus.Published, label: 'Published' },
  { value: publicationStatus.Draft,     label: 'Draft' },
  { value: publicationStatus.Scheduled, label: 'Scheduled' },
  { value: publicationStatus.Archived,  label: 'Archived' },
];

const visibilityOptions = [
  { value: visibility.Public,   label: 'Public' },
  { value: visibility.Private,  label: 'Private' },
  { value: visibility.Unlisted, label: 'Unlisted' },
];

// ─── Generic filter select ────────────────────────────────────────────────────

interface FilterSelectProps<T extends string> {
  label: string;
  /** Override the "all" option label. Defaults to `All ${label}s`. */
  allLabel?: string;
  value: T | '';
  options: { value: T; label: string }[];
  onChange: (value: T | '') => void;
}

const FilterSelect = <T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange,
}: FilterSelectProps<T>) => {
  const allText = allLabel ?? `All ${label}s`;
  return (
  <SelectRoot
    aria-label={label}
    selectedKey={value || '__all__'}
    onSelectionChange={(key) => {
      onChange(key === '__all__' ? '' : (key as T));
    }}
  >
    <SelectTrigger placeholder={label} className="h-9 w-36" />
    <SelectContent>
      <SelectItem id="__all__" textValue={allText}>
        <span className="text-muted">{allText}</span>
      </SelectItem>
      {options.map((opt) => (
        <SelectItem key={opt.value} id={opt.value} textValue={opt.label}>
          {opt.label}
        </SelectItem>
      ))}
    </SelectContent>
  </SelectRoot>
  );
};

// ─── ContentFilters ───────────────────────────────────────────────────────────

export const ContentFilters = ({
  filters,
  onFiltersChange,
  hasActiveFilters,
  onClearFilters,
}: ContentFiltersProps) => {
  const update = (patch: Partial<ContentListFilters>) =>
    onFiltersChange({ ...filters, ...patch });

  // Local state for the search input so typing feels instant.
  // The debounced value is what actually updates the URL / query.
  const [localSearch, setLocalSearch] = useState(filters.search);

  // Track the previous external search value to detect programmatic resets
  // (e.g. "Clear filters"). This is React's recommended "derived state from
  // changing props" pattern — setState during render, guarded by a condition.
  const [prevExternalSearch, setPrevExternalSearch] = useState(filters.search);
  if (prevExternalSearch !== filters.search) {
    setPrevExternalSearch(filters.search);
    setLocalSearch(filters.search);
  }

  const debouncedSearch = useDebounce(localSearch, 300);

  // Propagate debounced search to URL params / query.
  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      update({ search: debouncedSearch });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Search — always visible; full-width on mobile, fixed width on sm+ */}
      <SearchInput
        aria-label="Search content"
        placeholder="Search content…"
        value={localSearch}
        onChange={(e) => setLocalSearch(e.target.value)}
        containerClassName="w-full sm:w-56"
        icon={<Search className="size-3.5" />}
      />

      {/* Filters — hidden on mobile, visible from sm breakpoint up */}
      <div className="hidden sm:flex sm:flex-wrap sm:items-center sm:gap-2">
        {/* Type filter */}
        <FilterSelect
          label="Type"
          value={filters.contentType}
          options={contentTypeOptions}
          onChange={(v) => update({ contentType: v })}
        />

        {/* Status filter */}
        <FilterSelect
          label="Status"
          allLabel="All Statuses"
          value={filters.publicationStatus}
          options={statusOptions}
          onChange={(v) => update({ publicationStatus: v })}
        />

        {/* Visibility filter */}
        <FilterSelect
          label="Visibility"
          allLabel="All Visibilities"
          value={filters.visibility}
          options={visibilityOptions}
          onChange={(v) => update({ visibility: v })}
        />

        {/* Clear filters — pinned to the far right */}
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="ml-auto text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:rounded"
            aria-label="Clear all filters"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
};
