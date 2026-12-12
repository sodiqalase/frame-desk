import type { ContentItem } from '@/modules/content/shared/types';

export interface UseMutationStatusResult {
  isUncertain: boolean;
  raceWithTimeout: <T>(promise: Promise<T>) => Promise<T>;
  clearUncertain: () => void;
}

export interface UseContentActionsParams {
  workspaceId: string;
  contentId: string;
  isBlocked: boolean;
  refetch: () => Promise<unknown>;
  onPermissionForbidden: () => void;
  onClose: () => void;
}

export interface UseContentActionsResult {
  isPublishPending: boolean;
  isUnpublishing: boolean;
  isRechecking: boolean;
  isUncertain: boolean;
  permissionRevokedVariant: 'forbidden' | 'permission-denied' | null;
  permissionRevoked: boolean;
  actionError: string | null;
  handlePublish: () => Promise<void>;
  handleUnpublish: () => Promise<void>;
  handleRecheck: () => Promise<void>;
  handleDismissPermissionBanner: () => void;
}

export interface UseContentDetailResult {
  isMobile: boolean;
  item: ContentItem | null;
  isLoading: boolean;
  isNotFound: boolean;
  isError: boolean;
  canEdit: boolean;
  allowPublish: boolean;
  allowUnpublish: boolean;
  isPublished: boolean;
  isCurrentlyProcessing: boolean;
  isBlocked: boolean;
  permissionRevoked: boolean;
  permissionRevokedVariant: 'forbidden' | 'permission-denied' | null;
  isUncertain: boolean;
  isPublishPending: boolean;
  isUnpublishing: boolean;
  isRechecking: boolean;
  actionError: string | null;
  handlePublish: () => Promise<void>;
  handleUnpublish: () => Promise<void>;
  handleRecheck: () => Promise<void>;
  handleDismissPermissionBanner: () => void;
}
