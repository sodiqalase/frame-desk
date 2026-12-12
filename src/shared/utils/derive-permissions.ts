import { rolePermissions } from '@/shared/constants';
import type { Role } from '@/shared/constants';
import type { Permissions } from '@/shared/types';

export const derivePermissions = (workspaceId: string, userRole: Role): Permissions => ({
  workspaceId,
  role: userRole,
  permissions: [...rolePermissions[userRole]],
});
