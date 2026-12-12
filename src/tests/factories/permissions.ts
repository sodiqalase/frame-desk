// Prototype factory for Permissions.
// Defaults to Owner in workspace-alpha with all four capabilities granted.

import { permission, role, WORKSPACE_ALPHA_ID } from '@/shared/constants';
import type { Permissions } from '@/shared/types';

const permissionsPrototype: Permissions = {
  workspaceId: WORKSPACE_ALPHA_ID,
  role: role.Owner,
  permissions: [
    permission.ViewContent,
    permission.EditMetadata,
    permission.Publish,
    permission.Unpublish,
  ],
};

export const createPermissions = (overrides: Partial<Permissions> = {}): Permissions => ({
  ...permissionsPrototype,
  ...overrides,
});
