import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';

import type { MutationResult } from '@/modules/content/shared/types';
import { UNKNOWN_ERROR_CODE, UNKNOWN_ERROR_MESSAGE } from '@/modules/content/shared/constants';
import type { UpdateMetadataInput, UseUpdateMetadataApiResult } from './types';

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
      refetchQueries: ['GetWorkspaceContent', 'GetContentDetail'],
    });
    return (
      result.data?.updateContentMetadata ?? {
        success: false,
        content: null,
        errorCode: UNKNOWN_ERROR_CODE,
        errorMessage: UNKNOWN_ERROR_MESSAGE,
      }
    );
  };

  return { update, isUpdating: loading };
};
