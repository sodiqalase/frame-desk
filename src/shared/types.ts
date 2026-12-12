import type { Permission, Role } from './constants';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
}

export interface Permissions {
  workspaceId: string;
  role: Role;
  permissions: Permission[];
}
