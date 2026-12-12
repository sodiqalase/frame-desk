// Publish / Unpublish mutation hooks.

import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';

import type { MutationResult } from '@/modules/content/shared/types';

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

interface UseContentActionsApiResult {
  publish: (workspaceId: string, contentId: string) => Promise<MutationResult>;
  unpublish: (workspaceId: string, contentId: string) => Promise<MutationResult>;
  isSubmitting: boolean;
}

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
      refetchQueries: ['GetWorkspaceContent', 'GetContentDetail'],
    });
    return (
      result.data?.publishContent ?? {
        success: false,
        content: null,
        errorCode: 'UNKNOWN',
        errorMessage: 'Unknown error',
      }
    );
  };

  const unpublish = async (
    workspaceId: string,
    contentId: string,
  ): Promise<MutationResult> => {
    const result = await unpublishMutation({
      variables: { workspaceId, contentId },
      refetchQueries: ['GetWorkspaceContent', 'GetContentDetail'],
    });
    return (
      result.data?.unpublishContent ?? {
        success: false,
        content: null,
        errorCode: 'UNKNOWN',
        errorMessage: 'Unknown error',
      }
    );
  };

  return {
    publish,
    unpublish,
    isSubmitting: isPublishing || isUnpublishing,
  };
};
