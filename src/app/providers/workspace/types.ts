import type { Role } from '@/shared/constants';
import type { Permissions } from '@/shared/types';

export interface WorkspaceContextValue {
  workspaceId: string;
  permissions: Permissions | null;
  permissionsLoading: boolean;
  permissionsError: boolean;
  role: Role;
  switchRole: (role: Role) => void;
  switchWorkspace: (targetId: string) => void;
  isSwitching: boolean;
  refetchPermissions: () => void;
  downgradeToViewer: () => void;
}
