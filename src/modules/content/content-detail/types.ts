import type { Permissions } from '@/shared/types';
import type { ContentItem } from '@/modules/content/shared/types';

export interface ContentDetailProps {
  workspaceId: string;
  contentId: string;
  permissions: Permissions;
  /** Called after a FORBIDDEN or PERMISSION_DENIED server response to sync the Apollo cache. */
  refetchPermissions: () => void;
  onClose: () => void;
}

export interface DetailPanelProps {
  item: ContentItem;
  workspaceId: string;
  onClose: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  isSubmitting: boolean;
}
