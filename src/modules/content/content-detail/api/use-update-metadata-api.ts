// UpdateContentMetadata mutation hook.
// Covers T7 — edit metadata form save action.

import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';

import type { MutationResult } from '@/modules/content/shared/types';
import type { ContentType, Visibility } from '@/modules/content/shared/constants';

const UPDATE_CONTENT_METADATA = gql`
  mutation UpdateContentMetadata(
    $workspaceId: ID!
    $contentId: ID!
    $title: String
    $contentType: String
    $visibility: String
  ) {
    updateContentMetadata(
      workspaceId: $workspaceId
      contentId: $contentId
      title: $title
      contentType: $contentType
      visibility: $visibility
    ) {
      success
      errorCode
      errorMessage
      content {
        id
        workspaceId
        title
        contentType
        visibility
        publicationStatus
        processingStatus
        lastUpdatedAt
      }
    }
  }
`;

export interface UpdateMetadataInput {
  title: string;
  contentType: ContentType;
  visibility: Visibility;
}

interface UseUpdateMetadataApiResult {
  update: (
    workspaceId: string,
    contentId: string,
    input: UpdateMetadataInput,
  ) => Promise<MutationResult>;
  isUpdating: boolean;
}

export const useUpdateMetadataApi = (): UseUpdateMetadataApiResult => {
  const [updateMutation, { loading }] = useMutation<{
    updateContentMetadata: MutationResult;
  }>(UPDATE_CONTENT_METADATA);

  const update = async (
    workspaceId: string,
    contentId: string,
    input: UpdateMetadataInput,
  ): Promise<MutationResult> => {
    const result = await updateMutation({
      variables: { workspaceId, contentId, ...input },
      // Invalidate list + detail so both reflect the updated title/type/visibility.
      refetchQueries: ['GetWorkspaceContent', 'GetContentDetail'],
    });
    return (
      result.data?.updateContentMetadata ?? {
        success: false,
        content: null,
        errorCode: 'UNKNOWN',
        errorMessage: 'Unknown error',
      }
    );
  };

  return { update, isUpdating: loading };
};
