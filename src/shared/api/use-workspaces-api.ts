import { gql } from '@apollo/client';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

import { operationName } from '@/shared/lib/graphql-mock-flags';
import type { GetWorkspacesData, UseWorkspacesApiResult } from './types';

const GET_WORKSPACES: TypedDocumentNode<GetWorkspacesData, Record<string, never>> = gql`
  query GetWorkspaces {
    workspaces {
      id
      name
      slug
    }
  }
`;

const _assertOperationName: typeof operationName.GetWorkspaces = 'GetWorkspaces';
void _assertOperationName;

export const useWorkspacesApi = (): UseWorkspacesApiResult => {
  const { data, loading, error } = useQuery(GET_WORKSPACES, {
    fetchPolicy: 'cache-first',
  });

  return {
    workspaces: data?.workspaces ?? [],
    isLoading: loading,
    isError: Boolean(error),
  };
};
