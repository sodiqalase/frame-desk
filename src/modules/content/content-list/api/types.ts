import type { ContentConnection } from '@/modules/content/shared/types';

export interface GetWorkspaceContentVariables {
  workspaceId: string;
  search: string | null;
  contentType: string | null;
  publicationStatus: string | null;
  visibility: string | null;
  page: number;
  pageSize: number;
}

export interface GetWorkspaceContentData {
  workspaceContent: ContentConnection;
}

export interface UseContentListApiResult {
  connection: ContentConnection | null;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}
