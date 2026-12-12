// Shared TypedDocumentNode for the GetWorkspacePermissions query.
// Extracted here so both useWorkspacePermissionsApi (reactive) and any
// future imperative callers can reference the same document without re-defining it.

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
