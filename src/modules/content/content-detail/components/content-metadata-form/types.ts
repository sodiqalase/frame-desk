import type { BaseSyntheticEvent } from 'react';
import type { Control } from 'react-hook-form';
import type { ContentType, Visibility } from '@/modules/content/shared/constants';
import type { ContentItem } from '@/modules/content/shared/types';

export interface FormValues {
  title: string;
  contentType: ContentType;
  visibility: Visibility;
}

export interface ContentMetadataFormProps {
  item: ContentItem;
  workspaceId: string;
  onPermissionRevoked: () => void;
  onSaved: () => void;
}

export interface UseContentMetadataFormResult {
  control: Control<FormValues>;
  isDirty: boolean;
  isUpdating: boolean;
  saveError: string | null;
  onFormSubmit: (e?: BaseSyntheticEvent) => Promise<void>;
}
