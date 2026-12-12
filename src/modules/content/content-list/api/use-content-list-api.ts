import { gql } from '@apollo/client';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

import { operationName } from '@/shared/lib/graphql-mock-flags';
import { CONTENT_PAGE_SIZE } from '@/modules/content/shared/constants';
import type { ContentListFilters } from '../types';
import type {
  GetWorkspaceContentVariables,
  GetWorkspaceContentData,
  UseContentListApiResult,
} from './types';

const GET_WORKSPACE_CONTENT: TypedDocumentNode<
  GetWorkspaceContentData,
  GetWorkspaceContentVariables
> = gql`
  query GetWorkspaceContent(
    $workspaceId: ID!
    $search: String
    $contentType: String
    $publicationStatus: String
    $visibility: String
    $page: Int
    $pageSize: Int
  ) {
    workspaceContent(
      workspaceId: $workspaceId
      search: $search
      contentType: $contentType
      publicationStatus: $publicationStatus
      visibility: $visibility
      page: $page
      pageSize: $pageSize
    ) {
      items {
        id
        workspaceId
        title
        thumbnailUrl
        mediaUrl
        contentType
        publicationStatus
        visibility
        processingStatus
        lastUpdatedAt
      }
      totalCount
      hasNextPage
      endCursor
    }
  }
`;

const _assertOperationName: typeof operationName.GetWorkspaceContent =
  'GetWorkspaceContent';
void _assertOperationName;

export const useContentListApi = (
  workspaceId: string,
  filters: ContentListFilters,
  page = 1,
  pageSize = CONTENT_PAGE_SIZE,
): UseContentListApiResult => {
  const {
    data,
    loading,
    error,
    refetch: apolloRefetch,
    variables: queryVariables,
  } = useQuery(GET_WORKSPACE_CONTENT, {
    variables: {
      workspaceId,
      search: filters.search || null,
      contentType: filters.contentType || null,
      publicationStatus: filters.publicationStatus || null,
      visibility: filters.visibility || null,
      page,
      pageSize,
    },
    fetchPolicy: 'cache-and-network',
  });

  const isCurrentWorkspace = queryVariables?.workspaceId === workspaceId;

  return {
    connection: isCurrentWorkspace ? (data?.workspaceContent ?? null) : null,
    isLoading: loading,
    isError: Boolean(error),
    refetch: () => { void apolloRefetch(); },
  };
};
