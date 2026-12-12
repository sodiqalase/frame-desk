import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';

import type { MutationResult } from '@/modules/content/shared/types';
import { UNKNOWN_ERROR_CODE, UNKNOWN_ERROR_MESSAGE } from '@/modules/content/shared/constants';
import type { UseContentActionsApiResult } from './types';

const PUBLISH_CONTENT = gql`
  mutation PublishContent($workspaceId: ID!, $contentId: ID!) {
    publishContent(workspaceId: $workspaceId, contentId: $contentId) {
      success
      errorCode
      errorMessage
      content {
        id
        workspaceId
        publicationStatus
        processingStatus
        lastUpdatedAt
      }
    }
  }
`;

const UNPUBLISH_CONTENT = gql`
  mutation UnpublishContent($workspaceId: ID!, $contentId: ID!) {
    unpublishContent(workspaceId: $workspaceId, contentId: $contentId) {
      success
      errorCode
      errorMessage
      content {
        id
        workspaceId
        publicationStatus
        lastUpdatedAt
      }
    }
  }
`;

export const useContentActionsApi = (): UseContentActionsApiResult => {
  const [publishMutation, { loading: isPublishing }] = useMutation<{
    publishContent: MutationResult;
  }>(PUBLISH_CONTENT);

  const [unpublishMutation, { loading: isUnpublishing }] = useMutation<{
    unpublishContent: MutationResult;
  }>(UNPUBLISH_CONTENT);

  const publish = async (
    workspaceId: string,
    contentId: string,
  ): Promise<MutationResult> => {
    const result = await publishMutation({
      variables: { workspaceId, contentId },
      refetchQueries: (res) =>
        res.data?.publishContent?.success ? ['GetWorkspaceContent'] : [],
    });
    return (
      result.data?.publishContent ?? {
        success: false,
        content: null,
        errorCode: UNKNOWN_ERROR_CODE,
        errorMessage: UNKNOWN_ERROR_MESSAGE,
      }
    );
  };

  const unpublish = async (
    workspaceId: string,
    contentId: string,
  ): Promise<MutationResult> => {
    const result = await unpublishMutation({
      variables: { workspaceId, contentId },
      refetchQueries: (res) =>
        res.data?.unpublishContent?.success ? ['GetWorkspaceContent'] : [],
    });
    return (
      result.data?.unpublishContent ?? {
        success: false,
        content: null,
        errorCode: UNKNOWN_ERROR_CODE,
        errorMessage: UNKNOWN_ERROR_MESSAGE,
      }
    );
  };

  return {
    publish,
    unpublish,
    isPublishing,
    isUnpublishing,
    isSubmitting: isPublishing || isUnpublishing,
  };
};
