import { useSearchParams } from 'react-router';

import type { ContentItem } from '@/modules/content/shared/types';
import type { UseContentDetailParamResult } from './types';

const CONTENT_ID_PARAM = 'contentId';

export const useContentDetailParam = (): UseContentDetailParamResult => {
  const [searchParams, setSearchParams] = useSearchParams();

  const contentId = searchParams.get(CONTENT_ID_PARAM);

  const handleOpenDetail = (item: ContentItem): void => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set(CONTENT_ID_PARAM, item.id);
        return next;
      },
      { replace: true },
    );
  };

  const handleCloseDetail = (): void => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete(CONTENT_ID_PARAM);
        return next;
      },
      { replace: true },
    );
  };

  return { contentId, handleOpenDetail, handleCloseDetail };
};
