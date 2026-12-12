import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useQuery, useApolloClient } from '@apollo/client/react';
import { toast } from 'sonner';

import { setMockRole } from '@/shared/lib/graphql-mock-flags';
import { role, WORKSPACE_ALPHA_ID, WORKSPACE_BETA_ID } from '@/shared/constants';
import type { Role } from '@/shared/constants';
import type { Permissions } from '@/shared/types';
import { derivePermissions } from '@/shared/utils/derive-permissions';
import { paths } from '@/app/routes/paths';
import { GET_WORKSPACE_PERMISSIONS } from '@/shared/api/workspace-permissions-document';

import { WorkspaceContext } from '@/shared/context/workspace-context';

const workspaceDefaultRoles: Record<string, Role> = {
  [WORKSPACE_ALPHA_ID]: role.Owner,
  [WORKSPACE_BETA_ID]:  role.Editor,
};

const getDefaultRole = (workspaceId: string): Role =>
  workspaceDefaultRoles[workspaceId] ?? role.Owner;

interface WorkspaceProviderProps {
  workspaceId: string;
  children: ReactNode;
}

export const WorkspaceProvider = ({ workspaceId, children }: WorkspaceProviderProps) => {
  const navigate = useNavigate();
  const client = useApolloClient();

  const [currentRole, setCurrentRole] = useState<Role>(() => {
    const defaultRole = getDefaultRole(workspaceId);
    setMockRole(defaultRole);
    return defaultRole;
  });

  const queryResult = useQuery(GET_WORKSPACE_PERMISSIONS, {
    variables: { workspaceId },
    fetchPolicy: 'cache-first',
  });
  const { data, previousData, loading, refetch: apolloRefetch } = queryResult;

  const permissions: Permissions | null =
    data?.workspacePermissions
    ?? previousData?.workspacePermissions
    ?? null;

  const permissionsLoading = loading && !permissions;
  const permissionsError = queryResult.error !== undefined && !permissions;

  const [isSwitching, setIsSwitching] = useState(false);

  const switchRole = (newRole: Role): void => {
    setMockRole(newRole);
    setCurrentRole(newRole);
    client.writeQuery({
      query: GET_WORKSPACE_PERMISSIONS,
      variables: { workspaceId },
      data: {
        workspacePermissions: derivePermissions(workspaceId, newRole),
      },
    });
  };

  const switchWorkspace = (targetId: string): void => {
    if (isSwitching || targetId === workspaceId) return;
    setIsSwitching(true);

    setMockRole(getDefaultRole(targetId));

    void client
      .query({
        query: GET_WORKSPACE_PERMISSIONS,
        variables: { workspaceId: targetId },
        fetchPolicy: 'network-only',
      })
      .then(() => {
        void navigate(paths.content.list(targetId));
      })
      .catch(() => {
        setMockRole(currentRole);
        setIsSwitching(false);
        toast.error('Failed to switch workspace', {
          action: {
            label: 'Retry',
            onClick: () => { switchWorkspace(targetId); },
          },
        });
      });
  };

  const refetchPermissions = (): void => {
    void apolloRefetch();
  };

  const downgradeToViewer = (): void => {
    setMockRole(role.Viewer);
    setCurrentRole(role.Viewer);
    client.writeQuery({
      query: GET_WORKSPACE_PERMISSIONS,
      variables: { workspaceId },
      data: {
        workspacePermissions: derivePermissions(workspaceId, role.Viewer),
      },
    });
  };

  return (
    <WorkspaceContext.Provider
      value={{
        workspaceId,
        permissions,
        permissionsLoading,
        permissionsError,
        role: currentRole,
        switchRole,
        switchWorkspace,
        isSwitching,
        refetchPermissions,
        downgradeToViewer,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};
