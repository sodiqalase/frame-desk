import type { Permissions } from '@/shared/types';
import type { ContentItem } from '@/modules/content/shared/types';

export interface ContentDetailProps {
  workspaceId: string;
  contentId: string;
  permissions: Permissions;
  onPermissionForbidden: () => void;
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
