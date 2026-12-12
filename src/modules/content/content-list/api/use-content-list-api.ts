// GetWorkspaceContent query hook.
// Operation name must match operationName.GetWorkspaceContent in graphql-mocks.ts.

import { gql } from '@apollo/client';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

import { operationName } from '@/modules/content/shared/graphql-mocks';
import { CONTENT_PAGE_SIZE } from '@/modules/content/shared/constants';
import type { ContentConnection } from '@/modules/content/shared/types';
import type { ContentListFilters } from '../types';

interface GetWorkspaceContentVariables {
  workspaceId: string;
  search: string | null;
  contentType: string | null;
  publicationStatus: string | null;
  visibility: string | null;
  page: number;
  pageSize: number;
}

interface GetWorkspaceContentData {
  workspaceContent: ContentConnection;
}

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

// Confirm the operation name matches the mock handler at build time.
const _assertOperationName: typeof operationName.GetWorkspaceContent =
  'GetWorkspaceContent';
void _assertOperationName;

interface UseContentListApiResult {
  connection: ContentConnection | null;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

/**
 * Fetches a paginated, filtered list of content items for a workspace.
 *
 * @param workspaceId  - Current workspace.
 * @param filters      - Active search / filter values.
 * @param page         - 1-indexed page number (default 1).
 * @param pageSize     - Items per page (default CONTENT_PAGE_SIZE = 20).
 */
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

  // Scenario A race guard: Apollo's cache keys prevent cross-workspace data
  // contamination, but we add an explicit check here as documentation and
  // defence-in-depth. Any response whose workspaceId differs from the current
  // URL workspaceId is silently discarded.
  const isCurrentWorkspace = queryVariables?.workspaceId === workspaceId;

  return {
    connection: isCurrentWorkspace ? (data?.workspaceContent ?? null) : null,
    isLoading: loading,
    isError: Boolean(error),
    refetch: () => { void apolloRefetch(); },
  };
};
