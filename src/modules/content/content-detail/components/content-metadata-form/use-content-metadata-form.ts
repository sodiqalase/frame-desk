import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { errorCode } from '@/modules/content/shared/constants';

import { useUpdateMetadataApi } from '../../api/use-update-metadata-api';
import type { ContentMetadataFormProps, FormValues, UseContentMetadataFormResult } from './types';

export const useContentMetadataForm = ({
  item,
  workspaceId,
  onPermissionRevoked,
  onSaved,
}: ContentMetadataFormProps): UseContentMetadataFormResult => {
  const { update, isUpdating } = useUpdateMetadataApi();
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isDirty },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      title: item.title,
      contentType: item.contentType,
      visibility: item.visibility,
    },
  });

  const onSubmit = async (data: FormValues): Promise<void> => {
    setSaveError(null);

    const result = await update(workspaceId, item.id, data);

    if (result.success) {
      reset(data);
      toast.success('Changes saved successfully.');
      onSaved();
    } else if (result.errorCode === errorCode.PermissionDenied) {
      onPermissionRevoked();
    } else {
      setSaveError(result.errorMessage ?? 'Save failed. Please try again.');
    }
  };

  return {
    control,
    isDirty,
    isUpdating,
    saveError,
    onFormSubmit: handleSubmit(onSubmit),
  };
};
