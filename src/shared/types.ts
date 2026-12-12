// App-wide domain types — consumed by app/ providers, layouts, and multiple modules.
// Content-specific types (ContentItem, ContentConnection, etc.) live in
// src/modules/content/shared/types.ts.

import type { Permission, Role } from './constants';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
}

// Permissions describes what a user may do in a specific workspace.
// `permissions` is an array of capability identifiers — presence means granted.
// Use the helpers in modules/content/shared/utils/get-permissions.ts to check
// individual capabilities rather than inspecting the array directly.
export interface Permissions {
  workspaceId: string;
  role: Role;
  permissions: Permission[];
}

// WorkspaceOutletContext is the typed shape passed through <Outlet context={…}> by AppShell.
// Modules consume it via the useWorkspaceContext() hook in shared/hooks/ — they never
// import from app/ directly.
export interface WorkspaceOutletContext {
  workspaceId: string;
  permissions: Permissions | null;
  permissionsLoading: boolean;
  refetchPermissions: () => void;
}
