import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';

import { useDebounce } from '@/shared/hooks/use-debounce';
import type { ContentType, PublicationStatus, Visibility } from '@/modules/content/shared/constants';
import {
  DEFAULT_FILTERS,
  SEARCH_PARAM,
  CONTENT_TYPE_PARAM,
  PUBLICATION_STATUS_PARAM,
  VISIBILITY_PARAM,
  PAGE_PARAM,
  SEARCH_DEBOUNCE_MS,
} from '../constants';
import type { ContentListFilters } from '../types';
import type { UseContentFiltersResult } from './types';

export const useContentFilters = (): UseContentFiltersResult => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: ContentListFilters = {
    search:            searchParams.get(SEARCH_PARAM) ?? DEFAULT_FILTERS.search,
    contentType:       (searchParams.get(CONTENT_TYPE_PARAM) as ContentType | null) ?? DEFAULT_FILTERS.contentType,
    publicationStatus: (searchParams.get(PUBLICATION_STATUS_PARAM) as PublicationStatus | null) ?? DEFAULT_FILTERS.publicationStatus,
    visibility:        (searchParams.get(VISIBILITY_PARAM) as Visibility | null) ?? DEFAULT_FILTERS.visibility,
  };

  const setFilters = (patch: Partial<ContentListFilters>): void => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const merged: ContentListFilters = { ...filters, ...patch };

        if (merged.search) next.set(SEARCH_PARAM, merged.search);
        else next.delete(SEARCH_PARAM);

        if (merged.contentType) next.set(CONTENT_TYPE_PARAM, merged.contentType);
        else next.delete(CONTENT_TYPE_PARAM);

        if (merged.publicationStatus) next.set(PUBLICATION_STATUS_PARAM, merged.publicationStatus);
        else next.delete(PUBLICATION_STATUS_PARAM);

        if (merged.visibility) next.set(VISIBILITY_PARAM, merged.visibility);
        else next.delete(VISIBILITY_PARAM);

        next.delete(PAGE_PARAM);

        return next;
      },
      { replace: true },
    );
  };

  const clearFilters = (): void => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete(SEARCH_PARAM);
        next.delete(CONTENT_TYPE_PARAM);
        next.delete(PUBLICATION_STATUS_PARAM);
        next.delete(VISIBILITY_PARAM);
        next.delete(PAGE_PARAM);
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

  const [localSearch, setLocalSearch] = useState(filters.search);

  const [prevExternalSearch, setPrevExternalSearch] = useState(filters.search);
  if (prevExternalSearch !== filters.search) {
    setPrevExternalSearch(filters.search);
    setLocalSearch(filters.search);
  }

  const debouncedSearch = useDebounce(localSearch, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      setFilters({ search: debouncedSearch });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const handleSearchChange = (value: string): void => {
    setLocalSearch(value);
  };

  return { filters, setFilters, clearFilters, hasActiveFilters, localSearch, handleSearchChange };
};
