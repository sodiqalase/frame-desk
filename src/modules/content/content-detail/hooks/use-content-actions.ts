import { useState } from 'react';
import { toast } from 'sonner';

import { errorCode } from '@/modules/content/shared/constants';

import { useContentActionsApi } from '../api/use-content-actions-api';
import { useMutationStatus, PUBLISH_TIMEOUT_ERROR } from './use-mutation-status';
import type { UseContentActionsParams, UseContentActionsResult } from './types';

export const useContentActions = ({
  workspaceId,
  contentId,
  isBlocked,
  refetch,
  onPermissionForbidden,
  onClose,
}: UseContentActionsParams): UseContentActionsResult => {
  const { publish, unpublish, isUnpublishing } = useContentActionsApi();
  const { isUncertain, raceWithTimeout, clearUncertain } = useMutationStatus();

  const [isPublishPending, setIsPublishPending] = useState(false);
  const [permissionRevokedVariant, setPermissionRevokedVariant] =
    useState<'forbidden' | 'permission-denied' | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isRechecking, setIsRechecking] = useState(false);

  const handlePublish = async (): Promise<void> => {
    if (isBlocked) return;
    setActionError(null);
    clearUncertain();
    setIsPublishPending(true);

    try {
      const result = await raceWithTimeout(publish(workspaceId, contentId));
      if (result.success) {
        toast.success('Content published successfully.');
        onClose();
      } else if (result.errorCode === errorCode.Forbidden) {
        setPermissionRevokedVariant('forbidden');
        onPermissionForbidden();
      } else if (result.errorCode === errorCode.PermissionDenied) {
        setPermissionRevokedVariant('permission-denied');
      } else {
        setActionError(result.errorMessage ?? 'Failed to publish.');
      }
    } catch (err) {
      if (!(err instanceof Error && err.message === PUBLISH_TIMEOUT_ERROR)) {
        setActionError('An unexpected error occurred.');
      }
    } finally {
      setIsPublishPending(false);
    }
  };

  const handleUnpublish = async (): Promise<void> => {
    setActionError(null);
    try {
      const result = await unpublish(workspaceId, contentId);
      if (result.success) {
        toast.success('Content unpublished successfully.');
        onClose();
      } else if (result.errorCode === errorCode.Forbidden) {
        setPermissionRevokedVariant('forbidden');
        onPermissionForbidden();
      } else if (result.errorCode === errorCode.PermissionDenied) {
        setPermissionRevokedVariant('permission-denied');
      } else {
        setActionError(result.errorMessage ?? 'Failed to unpublish.');
      }
    } catch {
      setActionError('An unexpected error occurred.');
    }
  };

  const handleRecheck = async (): Promise<void> => {
    setIsRechecking(true);
    try {
      await refetch();
      clearUncertain();
    } finally {
      setIsRechecking(false);
    }
  };

  const handleDismissPermissionBanner = (): void => {
    setPermissionRevokedVariant(null);
  };

  return {
    isPublishPending,
    isUnpublishing,
    isRechecking,
    isUncertain,
    permissionRevokedVariant,
    permissionRevoked: permissionRevokedVariant !== null,
    actionError,
    handlePublish,
    handleUnpublish,
    handleRecheck,
    handleDismissPermissionBanner,
  };
};
