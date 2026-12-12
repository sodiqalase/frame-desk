// All route path constants — defined once, imported everywhere.
// Features never construct path strings themselves; they receive paths
// from app/ as props or via this module.

import { WORKSPACE_ALPHA_ID } from '@/shared/constants';

export const paths = {
  root: '/',
  content: {
    list: (workspaceId: string) => `/workspaces/${workspaceId}/content`,
    // Content detail is a side drawer on the list page — contentId lives in
    // the search param so the list stays mounted and browser Back closes the drawer.
    detail: (workspaceId: string, contentId: string) =>
      `/workspaces/${workspaceId}/content?contentId=${contentId}`,
  },
} as const;

// Search param key used by both the list and the detail drawer.
// Defined once here so it's never a magic string in component code.
export const CONTENT_ID_PARAM = 'contentId';

// Fallback workspace ID used only as a TypeScript safety net in useParams()
// destructuring (the route always supplies a real workspaceId at runtime).
export const DEFAULT_WORKSPACE_ID = WORKSPACE_ALPHA_ID;
