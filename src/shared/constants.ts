// App-wide constants — global primitives used across app/, modules/ and shared/.
// Content-specific constants (contentType, publicationStatus, etc.) live in
// src/modules/content/shared/constants.ts.

// ─── Workspace IDs ────────────────────────────────────────────────────────────
// Canonical IDs for the two seeded workspaces. Use these everywhere —
// never repeat the string literals.

export const WORKSPACE_ALPHA_ID = 'workspace-alpha' as const;
export const WORKSPACE_BETA_ID = 'workspace-beta' as const;

// ─── Role ─────────────────────────────────────────────────────────────────────
// Used by RoleProvider (app/), WorkspaceSwitcher (app/layouts),
// get-permissions utils (modules/content/shared/utils/) and the mock layer.

export const role = {
  Owner: 'OWNER',
  Editor: 'EDITOR',
  Viewer: 'VIEWER',
} as const;
export type Role = (typeof role)[keyof typeof role];

// ─── Permission ───────────────────────────────────────────────────────────────
// Capability identifiers granted to a role in a workspace.
// A user's active permissions are stored as Permission[] on the Permissions
// object — presence in the array means the capability is granted.

export const permission = {
  ViewContent:  'VIEW_CONTENT',
  EditMetadata: 'EDIT_METADATA',
  Publish:      'PUBLISH',
  Unpublish:    'UNPUBLISH',
} as const;
export type Permission = (typeof permission)[keyof typeof permission];

// ─── Role → permissions lookup ────────────────────────────────────────────────
// Single source of truth for the capability matrix (PRD §4).
// Use this map everywhere a role needs to be converted to a capability list —
// do not duplicate the if/else logic.
//
//   OWNER  → all four capabilities
//   EDITOR → VIEW_CONTENT + EDIT_METADATA
//   VIEWER → VIEW_CONTENT only

export const rolePermissions: Record<Role, readonly Permission[]> = {
  [role.Owner]:  [permission.ViewContent, permission.EditMetadata, permission.Publish, permission.Unpublish],
  [role.Editor]: [permission.ViewContent, permission.EditMetadata],
  [role.Viewer]: [permission.ViewContent],
};
