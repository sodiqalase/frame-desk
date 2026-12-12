// App-provider types — interfaces that cannot live in .tsx files per components.mdc.

import type { Role } from '@/shared/constants';
import type { Permissions } from '@/shared/types';

export interface RoleContextValue {
  role: Role;
  setRole: (role: Role) => void;
}

export interface WorkspacePermissionsContextValue {
  permissions: Permissions | null;
  refetchPermissions: () => void;
}

// Unified context owned by WorkspaceProvider.
// Provides role state + workspace-switch logic inside AppShell.
// Permissions (from Apollo) are exposed via WorkspaceOutletContext through the
// React Router Outlet — consumers outside the provider tree use useWorkspaceContext().
export interface WorkspaceContextValue {
  /** Current workspace ID (from props, originally from URL params). */
  workspaceId: string;
  /** Apollo-sourced permissions for the active workspace × role combination. Null while loading. */
  permissions: Permissions | null;
  /** True on the first load when no permissions are available yet. False once any data has resolved. */
  permissionsLoading: boolean;
  /** True when the permissions query has failed and no previous data is available. */
  permissionsError: boolean;
  /** Current user role. */
  role: Role;
  /**
   * Atomically updates the mock session role, local React state, and
   * refetches the Apollo permissions cache. Returns a promise that resolves
   * when the new permissions have been written to cache.
   */
  switchRole: (role: Role) => Promise<void>;
  /** Navigate to a different workspace. Shows a spinner on the switcher while in-flight. */
  switchWorkspace: (targetId: string) => void;
  /** True while a workspace navigation is in-flight. */
  isSwitching: boolean;
  /** Force-refetch permissions from the server. Used by ContentDetail after a FORBIDDEN response. */
  refetchPermissions: () => void;
}
