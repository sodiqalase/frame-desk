import { WORKSPACE_ALPHA_ID } from '@/shared/constants';

export const paths = {
  root: '/',
  content: {
    list: (workspaceId: string) => `/workspaces/${workspaceId}/content`,
    detail: (workspaceId: string, contentId: string) =>
      `/workspaces/${workspaceId}/content?contentId=${contentId}`,
  },
} as const;

export const CONTENT_ID_PARAM = 'contentId';

export const DEFAULT_WORKSPACE_ID = WORKSPACE_ALPHA_ID;
