import type { Workspace } from '@/shared/types';

export interface GetWorkspacesData {
  workspaces: Workspace[];
}

export interface UseWorkspacesApiResult {
  workspaces: Workspace[];
  isLoading: boolean;
  isError: boolean;
}
