import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'

import type { ContentItem } from '@/modules/content/shared/types'
import type { UseContentDetailApiResult } from './types'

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
`

export const useContentDetailApi = (
  workspaceId: string,
  contentId: string,
): UseContentDetailApiResult => {
  const {
    data,
    previousData,
    loading,
    error,
    refetch: apolloRefetch,
  } = useQuery<{
    contentDetail: ContentItem | null
  }>(GET_CONTENT_DETAIL, {
    variables: { workspaceId, contentId },
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
  })

  const item = data?.contentDetail ?? previousData?.contentDetail ?? null

  const isNotFound = !loading && data !== undefined && data.contentDetail === null

  return {
    item,
    isLoading: loading && item === null,
    isNotFound,
    isError: Boolean(error) && !isNotFound,
    refetch: () => apolloRefetch(),
  }
}
