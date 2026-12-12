import { useSearchParams } from 'react-router';

import { CONTENT_PAGE_SIZE } from '@/modules/content/shared/constants';
import { PAGE_SIZE_OPTIONS } from '@/design-system/components/pagination/constants';
import { PAGE_PARAM, PAGE_SIZE_PARAM } from '../constants';
import type { UseContentPaginationResult } from './types';

export const useContentPagination = (): UseContentPaginationResult => {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get(PAGE_PARAM) ?? '1'));

  const rawPageSize = Number(searchParams.get(PAGE_SIZE_PARAM) ?? String(CONTENT_PAGE_SIZE));
  const pageSize = (PAGE_SIZE_OPTIONS as readonly number[]).includes(rawPageSize)
    ? rawPageSize
    : CONTENT_PAGE_SIZE;

  const setPage = (p: number): void => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (p === 1) next.delete(PAGE_PARAM);
        else next.set(PAGE_PARAM, String(p));
        return next;
      },
      { replace: true },
    );
  };

  const setPageSize = (ps: number): void => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set(PAGE_SIZE_PARAM, String(ps));
        next.delete(PAGE_PARAM);
        return next;
      },
      { replace: true },
    );
  };

  return { page, pageSize, setPage, setPageSize };
};
