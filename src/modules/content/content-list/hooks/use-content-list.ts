import { useEffect, useState } from 'react';
import { useNavigation } from 'react-router';

import { APP_NAME } from '@/shared/constants';
import { useIsMobile } from '@/shared/hooks/use-is-mobile';
import { useWorkspace } from '@/shared/context/workspace-context';
import type { ContentItem } from '@/modules/content/shared/types';

import { useContentListApi } from '../api/use-content-list-api';
import { useContentFilters } from './use-content-filters';
import { useContentPagination } from './use-content-pagination';
import { useContentDetailParam } from './use-content-detail-param';
import type { UseContentListResult } from './types';

export const useContentList = (): UseContentListResult => {
  const { workspaceId, permissions, permissionsLoading, downgradeToViewer } = useWorkspace();
  const isMobile = useIsMobile();

  const { filters, setFilters, clearFilters, hasActiveFilters, localSearch, handleSearchChange } = useContentFilters();
  const { page, pageSize, setPage, setPageSize } = useContentPagination();
  const { contentId, handleOpenDetail, handleCloseDetail } = useContentDetailParam();

  const { connection, isLoading, isError, refetch } = useContentListApi(
    workspaceId,
    filters,
    page,
    pageSize,
  );

  const navigation = useNavigation();
  const isWorkspaceSwitching =
    navigation.state === 'loading' &&
    navigation.location?.pathname.match(/\/workspaces\/([^/]+)/)?.[1] !== workspaceId;

  const showSkeleton = isLoading || isWorkspaceSwitching || permissionsLoading;

  const [actionSheetItem, setActionSheetItem] = useState<ContentItem | null>(null);

  const handleRowPress = (item: ContentItem): void => {
    if (isMobile) {
      setActionSheetItem(item);
    } else {
      handleOpenDetail(item);
    }
  };

  const handleDismissActionSheet = (): void => {
    setActionSheetItem(null);
  };

  useEffect(() => {
    document.title = `Content — ${APP_NAME}`;
    return () => { document.title = APP_NAME; };
  }, [workspaceId]);

  return {
    workspaceId,
    permissions,
    isMobile,
    filters,
    setFilters,
    clearFilters,
    hasActiveFilters,
    localSearch,
    handleSearchChange,
    items: connection?.items ?? [],
    isLoading: showSkeleton,
    isError: isError && !showSkeleton,
    refetch,
    totalCount: connection?.totalCount ?? 0,
    page,
    pageSize,
    setPage,
    setPageSize,
    contentId,
    actionSheetItem,
    handleRowPress,
    handleOpenDetail,
    handleCloseDetail,
    handleDismissActionSheet,
    downgradeToViewer,
  };
};
