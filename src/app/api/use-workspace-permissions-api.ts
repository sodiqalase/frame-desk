// GetWorkspacePermissions query hook.
// Fetches role-based capability flags for a specific workspace.
// Operation name must match operationName.GetWorkspacePermissions in graphql-mocks.ts.

import { useQuery } from '@apollo/client/react';

import { operationName } from '@/modules/content/shared/graphql-mocks';
import type { Permissions } from '@/shared/types';

import { GET_WORKSPACE_PERMISSIONS } from './workspace-permissions-document';

// Confirm the operation name matches the mock handler at build time.
const _assertOperationName: typeof operationName.GetWorkspacePermissions =
  'GetWorkspacePermissions';
void _assertOperationName;

interface UseWorkspacePermissionsApiOptions {
  skip?: boolean;
}

interface UseWorkspacePermissionsApiResult {
  permissions: Permissions | null;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export const useWorkspacePermissionsApi = (
  workspaceId: string,
  options?: UseWorkspacePermissionsApiOptions,
): UseWorkspacePermissionsApiResult => {
  const { data, loading, error, refetch: apolloRefetch } = useQuery(GET_WORKSPACE_PERMISSIONS, {
    variables: { workspaceId },
    skip: options?.skip ?? false,
    // cache-first: on initial shell render after boot the cache is already
    // populated, so this returns synchronously with no network round-trip.
    // After a workspace switch the new workspace's permissions are pre-fetched
    // by WorkspaceProvider before navigation, so this is also a cache hit.
    fetchPolicy: 'cache-first',
  });

  return {
    permissions: data?.workspacePermissions ?? null,
    isLoading: loading,
    isError: Boolean(error),
    refetch: () => { void apolloRefetch(); },
  };
};
