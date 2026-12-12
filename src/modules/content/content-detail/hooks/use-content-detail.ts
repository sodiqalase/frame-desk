import { useIsMobile } from '@/shared/hooks/use-is-mobile';
import {
  canEditContent,
  canPublishContent,
  canUnpublishContent,
} from '@/modules/content/shared/utils/get-permissions';
import {
  processingStatus,
  publicationStatus,
} from '@/modules/content/shared/constants';

import { useContentDetailApi } from '../api/use-content-detail-api';
import { useContentActions } from './use-content-actions';
import type { ContentDetailProps } from '../types';
import type { UseContentDetailResult } from './types';

export const useContentDetail = ({
  workspaceId,
  contentId,
  permissions,
  onPermissionForbidden,
  onClose,
}: ContentDetailProps): UseContentDetailResult => {
  const isMobile = useIsMobile();

  const { item, isLoading, isNotFound, isError, refetch } = useContentDetailApi(
    workspaceId,
    contentId,
  );

  const isBlocked =
    item?.processingStatus === processingStatus.Processing ||
    item?.processingStatus === processingStatus.Pending ||
    item?.processingStatus === processingStatus.Failed;

  const actions = useContentActions({
    workspaceId,
    contentId,
    isBlocked,
    refetch,
    onPermissionForbidden,
    onClose,
  });

  const canEdit      = canEditContent(permissions);
  const allowPublish = canPublishContent(permissions);
  const allowUnpublish = canUnpublishContent(permissions);

  const isPublished          = item?.publicationStatus === publicationStatus.Published;
  const isCurrentlyProcessing = item?.processingStatus === processingStatus.Processing;

  return {
    isMobile,
    item,
    isLoading,
    isNotFound,
    isError,
    canEdit,
    allowPublish,
    allowUnpublish,
    isPublished,
    isCurrentlyProcessing,
    isBlocked,
    ...actions,
  };
};
