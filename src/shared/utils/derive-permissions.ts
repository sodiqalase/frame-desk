// derivePermissions — builds a Permissions object for a workspace × role pair.
//
// Looks up the capability list directly from rolePermissions in shared/constants.
// The matrix itself lives there — not here.
//
// Pure function: no side-effects, no React, no external dependencies.
// Used by WorkspaceProvider (app) and the GraphQL mock layer (modules/shared).

import { rolePermissions } from '@/shared/constants';
import type { Role } from '@/shared/constants';
import type { Permissions } from '@/shared/types';

export const derivePermissions = (workspaceId: string, userRole: Role): Permissions => ({
  workspaceId,
  role: userRole,
  permissions: [...rolePermissions[userRole]],
});
