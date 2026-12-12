// GetContentDetail query hook.

import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

import type { ContentItem } from '@/modules/content/shared/types';

const GET_CONTENT_DETAIL = gql`
  query GetContentDetail($workspaceId: ID!, $contentId: ID!) {
    contentDetail(workspaceId: $workspaceId, contentId: $contentId) {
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
  }
`;

interface UseContentDetailApiResult {
  item: ContentItem | null;
  isLoading: boolean;
  isNotFound: boolean;
  isError: boolean;
  /** Re-fetches the content detail — used by the "Re-check status" action (Scenario C). */
  refetch: () => void;
}

export const useContentDetailApi = (
  workspaceId: string,
  contentId: string,
): UseContentDetailApiResult => {
  // network-only: detail view should always reflect the latest server state.
  // Apollo 4 returns DeepPartialObject for cache-based policies; network-only
  // guarantees a full ContentItem | null type on every read.
  const { data, loading, error, refetch: apolloRefetch } = useQuery<{
    contentDetail: ContentItem | null;
  }>(GET_CONTENT_DETAIL, {
    variables: { workspaceId, contentId },
    fetchPolicy: 'cache-and-network',
  });

  // The mock returns data: { contentDetail: null } for NOT_FOUND items.
  const isNotFound = !loading && data !== undefined && data.contentDetail === null;

  return {
    item: data?.contentDetail ?? null,
    isLoading: loading,
    isNotFound,
    isError: Boolean(error) && !isNotFound,
    refetch: () => { void apolloRefetch(); },
  };
};
