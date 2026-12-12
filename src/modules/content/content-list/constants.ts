import type { ContentListFilters } from './types';

export const SEARCH_PARAM             = 'search';
export const CONTENT_TYPE_PARAM       = 'contentType';
export const PUBLICATION_STATUS_PARAM = 'publicationStatus';
export const VISIBILITY_PARAM         = 'visibility';
export const PAGE_PARAM               = 'page';
export const PAGE_SIZE_PARAM          = 'pageSize';

export const SEARCH_DEBOUNCE_MS = 300;

export const SELECT_ALL_KEY = '__all__';

export const DEFAULT_FILTERS: ContentListFilters = {
  search: '',
  contentType: '',
  publicationStatus: '',
  visibility: '',
};
