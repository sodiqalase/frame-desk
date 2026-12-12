import { Search } from 'lucide-react';

import { SearchInput } from '@/design-system/components/input/input';
import {
  SelectRoot,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from '@/design-system/components/select/select';
import {
  contentType,
  contentTypeLabels,
  publicationStatus,
  publicationStatusLabels,
  visibility,
  visibilityLabels,
} from '@/modules/content/shared/constants';
import type { ContentFiltersProps, FilterSelectProps } from './types';
import type { ContentListFilters } from '../../types';
import { SELECT_ALL_KEY } from '../../constants';

const contentTypeOptions = [
  { value: contentType.Video,   label: contentTypeLabels[contentType.Video] },
  { value: contentType.Article, label: contentTypeLabels[contentType.Article] },
  { value: contentType.Podcast, label: contentTypeLabels[contentType.Podcast] },
  { value: contentType.Image,   label: contentTypeLabels[contentType.Image] },
];

const statusOptions = [
  { value: publicationStatus.Published, label: publicationStatusLabels[publicationStatus.Published] },
  { value: publicationStatus.Draft,     label: publicationStatusLabels[publicationStatus.Draft] },
  { value: publicationStatus.Scheduled, label: publicationStatusLabels[publicationStatus.Scheduled] },
  { value: publicationStatus.Archived,  label: publicationStatusLabels[publicationStatus.Archived] },
];

const visibilityOptions = [
  { value: visibility.Public,   label: visibilityLabels[visibility.Public] },
  { value: visibility.Private,  label: visibilityLabels[visibility.Private] },
  { value: visibility.Unlisted, label: visibilityLabels[visibility.Unlisted] },
];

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
      selectedKey={value || SELECT_ALL_KEY}
      onSelectionChange={(key) => {
        onChange(key === SELECT_ALL_KEY ? '' : (key as T));
      }}
    >
      <SelectTrigger placeholder={label} className="h-9 w-36" />
      <SelectContent>
        <SelectItem id={SELECT_ALL_KEY} textValue={allText}>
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

export const ContentFilters = ({
  filters,
  onFiltersChange,
  hasActiveFilters,
  onClearFilters,
  localSearch,
  handleSearchChange,
}: ContentFiltersProps) => {
  const update = (patch: Partial<ContentListFilters>) =>
    onFiltersChange({ ...filters, ...patch });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        aria-label="Search content"
        placeholder="Search content…"
        value={localSearch}
        onChange={(e) => handleSearchChange(e.target.value)}
        containerClassName="w-full sm:w-56"
        icon={<Search className="size-3.5" />}
      />

      <div className="hidden sm:flex sm:flex-wrap sm:items-center sm:gap-2">
        <FilterSelect
          label="Type"
          value={filters.contentType}
          options={contentTypeOptions}
          onChange={(v) => update({ contentType: v })}
        />

        <FilterSelect
          label="Status"
          allLabel="All Statuses"
          value={filters.publicationStatus}
          options={statusOptions}
          onChange={(v) => update({ publicationStatus: v })}
        />

        <FilterSelect
          label="Visibility"
          allLabel="All Visibilities"
          value={filters.visibility}
          options={visibilityOptions}
          onChange={(v) => update({ visibility: v })}
        />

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
