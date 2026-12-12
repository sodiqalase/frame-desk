// useContentFilters — persists filter state in URL search params.
// This makes the filtered view shareable and browser-back navigable.
// Search is intentionally NOT debounced here — the debounce lives in the
// ContentFilters component so the input feels responsive.

import { useSearchParams } from 'react-router';

import type { ContentType, PublicationStatus, Visibility } from '@/modules/content/shared/constants';
import { DEFAULT_FILTERS } from '../constants';
import type { ContentListFilters } from '../types';

interface UseContentFiltersResult {
  filters: ContentListFilters;
  setFilters: (patch: Partial<ContentListFilters>) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
}

export const useContentFilters = (): UseContentFiltersResult => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: ContentListFilters = {
    search: searchParams.get('search') ?? DEFAULT_FILTERS.search,
    contentType:
      (searchParams.get('contentType') as ContentType | null) ?? DEFAULT_FILTERS.contentType,
    publicationStatus:
      (searchParams.get('publicationStatus') as PublicationStatus | null) ??
      DEFAULT_FILTERS.publicationStatus,
    visibility:
      (searchParams.get('visibility') as Visibility | null) ?? DEFAULT_FILTERS.visibility,
  };

  const setFilters = (patch: Partial<ContentListFilters>): void => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const merged: ContentListFilters = { ...filters, ...patch };

        // Only keep params in the URL when they carry a non-default value.
        if (merged.search) next.set('search', merged.search);
        else next.delete('search');

        if (merged.contentType) next.set('contentType', merged.contentType);
        else next.delete('contentType');

        if (merged.publicationStatus) next.set('publicationStatus', merged.publicationStatus);
        else next.delete('publicationStatus');

        if (merged.visibility) next.set('visibility', merged.visibility);
        else next.delete('visibility');

        // Any filter change resets to page 1 so stale page numbers never linger.
        next.delete('page');

        return next;
      },
      // Replace history entry so the Back button skips intermediate filter states.
      { replace: true },
    );
  };

  const clearFilters = (): void => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('search');
        next.delete('contentType');
        next.delete('publicationStatus');
        next.delete('visibility');
        // Also reset to page 1 — clearing filters may reveal more items.
        next.delete('page');
        return next;
      },
      { replace: true },
    );
  };

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.contentType) ||
    Boolean(filters.publicationStatus) ||
    Boolean(filters.visibility);

  return { filters, setFilters, clearFilters, hasActiveFilters };
};
