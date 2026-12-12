// GetWorkspaces query hook.
// Fetches the list of available workspaces for the authenticated user.
// Operation name must match operationName.GetWorkspaces in graphql-mocks.ts.

import { gql } from '@apollo/client';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

import { operationName } from '@/modules/content/shared/graphql-mocks';
import type { Workspace } from '@/shared/types';

interface GetWorkspacesData {
  workspaces: Workspace[];
}

const GET_WORKSPACES: TypedDocumentNode<GetWorkspacesData, Record<string, never>> = gql`
  query GetWorkspaces {
    workspaces {
      id
      name
      slug
    }
  }
`;

// Confirm the operation name matches the mock handler at build time.
const _assertOperationName: typeof operationName.GetWorkspaces = 'GetWorkspaces';
void _assertOperationName;

interface UseWorkspacesApiResult {
  workspaces: Workspace[];
  isLoading: boolean;
  isError: boolean;
}

export const useWorkspacesApi = (): UseWorkspacesApiResult => {
  const { data, loading, error } = useQuery(GET_WORKSPACES, {
    // cache-first: return immediately from cache on subsequent renders (e.g.
    // when WorkspaceSwitcher mounts inside the shell after the boot sequence
    // already populated the cache).
    fetchPolicy: 'cache-first',
  });

  return {
    workspaces: data?.workspaces ?? [],
    isLoading: loading,
    isError: Boolean(error),
  };
};
