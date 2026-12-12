// WorkspacePermissionsContext — backward-compatible shim.
//
// WorkspaceProvider now owns permissions state. This module keeps the
// useWorkspacePermissions() hook working for ContentDetail (Scenario B) without
// any import changes there — it simply reads from WorkspaceContext.

import { useWorkspace } from './workspace-context';
import type { WorkspacePermissionsContextValue } from './types';

// Re-export for consumers that only care about permissions + refetch.
export const useWorkspacePermissions = (): WorkspacePermissionsContextValue => {
  const { permissions, refetchPermissions } = useWorkspace();
  return { permissions, refetchPermissions };
};
