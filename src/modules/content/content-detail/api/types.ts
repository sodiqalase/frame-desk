import type { MutationResult } from '@/modules/content/shared/types';
import type { ContentItem } from '@/modules/content/shared/types';
import type { ContentType, Visibility } from '@/modules/content/shared/constants';

export interface UseContentActionsApiResult {
  publish: (workspaceId: string, contentId: string) => Promise<MutationResult>;
  unpublish: (workspaceId: string, contentId: string) => Promise<MutationResult>;
  isPublishing: boolean;
  isUnpublishing: boolean;
  isSubmitting: boolean;
}

export interface UseContentDetailApiResult {
  item: ContentItem | null;
  isLoading: boolean;
  isNotFound: boolean;
  isError: boolean;
  refetch: () => Promise<unknown>;
}

export interface UpdateMetadataInput {
  title: string;
  contentType: ContentType;
  visibility: Visibility;
}

export interface UseUpdateMetadataApiResult {
  update: (
    workspaceId: string,
    contentId: string,
    input: UpdateMetadataInput,
  ) => Promise<MutationResult>;
  isUpdating: boolean;
}
