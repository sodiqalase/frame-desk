import { gql } from '@apollo/client';
import type { TypedDocumentNode } from '@apollo/client';

import type { Permissions } from '@/shared/types';

export interface GetWorkspacePermissionsVariables {
  workspaceId: string;
}

export interface GetWorkspacePermissionsData {
  workspacePermissions: Permissions;
}

export const GET_WORKSPACE_PERMISSIONS: TypedDocumentNode<
  GetWorkspacePermissionsData,
  GetWorkspacePermissionsVariables
> = gql`
  query GetWorkspacePermissions($workspaceId: ID!) {
    workspacePermissions(workspaceId: $workspaceId) {
      workspaceId
      role
      permissions
    }
  }
`;
