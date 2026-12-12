// ContentMetadataForm — editable form for content title, type, and visibility.
// Rendered when the user's role is Owner or Editor (canEditMetadata = true).
// Uses react-hook-form for state/validation + design-system Select + Input.

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Label, TextField, Text } from 'react-aria-components';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { Input } from '@/design-system/components/input/input';
import {
  SelectRoot,
  SelectLabel,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectErrorMessage,
} from '@/design-system/components/select/select';
import { cn } from '@/shared/lib/cn';
import {
  contentType as contentTypeValues,
  visibility as visibilityValues,
  errorCode,
} from '@/modules/content/shared/constants';
import type { ContentType, Visibility } from '@/modules/content/shared/constants';
import type { ContentItem } from '@/modules/content/shared/types';
import { useUpdateMetadataApi } from '../../api/use-update-metadata-api';

// ─── Types ────────────────────────────────────────────────────────────────────

interface FormValues {
  title: string;
  contentType: ContentType;
  visibility: Visibility;
}

interface ContentMetadataFormProps {
  item: ContentItem;
  workspaceId: string;
  /** Called when the server rejects the update with PERMISSION_DENIED. */
  onPermissionRevoked: () => void;
  /** Called after a successful save so the parent can close the sheet. */
  onSaved: () => void;
}

// ─── Options ──────────────────────────────────────────────────────────────────

const contentTypeOptions: { value: ContentType; label: string }[] = [
  { value: contentTypeValues.Video,   label: 'Video' },
  { value: contentTypeValues.Article, label: 'Article' },
  { value: contentTypeValues.Podcast, label: 'Podcast' },
  { value: contentTypeValues.Image,   label: 'Image' },
];

const visibilityOptions: { value: Visibility; label: string }[] = [
  { value: visibilityValues.Public,   label: 'Public' },
  { value: visibilityValues.Private,  label: 'Private' },
  { value: visibilityValues.Unlisted, label: 'Unlisted' },
];

// ─── ContentMetadataForm ──────────────────────────────────────────────────────

export const ContentMetadataForm = ({
  item,
  workspaceId,
  onPermissionRevoked,
  onSaved,
}: ContentMetadataFormProps) => {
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
      reset(data); // clear dirty state before closing
      toast.success('Changes saved successfully.');
      onSaved();
    } else if (result.errorCode === errorCode.PermissionDenied) {
      onPermissionRevoked();
    } else {
      setSaveError(result.errorMessage ?? 'Save failed. Please try again.');
    }
  };

  return (
    <form
      // eslint-disable-next-line @typescript-eslint/no-misused-promises
      onSubmit={handleSubmit(onSubmit)}
      aria-label="Edit content metadata"
      className="space-y-4"
    >
      {/* ── Title ───────────────────────────────────────── */}
      <Controller
        name="title"
        control={control}
        rules={{
          required: 'Title is required.',
          minLength: { value: 1, message: 'Title must not be empty.' },
          maxLength: { value: 200, message: 'Title must be 200 characters or fewer.' },
        }}
        render={({ field: { onChange, onBlur, value, ref }, fieldState: { error } }) => (
          <TextField
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            isInvalid={Boolean(error)}
            validationBehavior="aria"
            className="flex flex-col gap-1.5"
          >
            <Label className="text-sm font-medium text-heading">Title</Label>
            <Input ref={ref} placeholder="Content title…" />
            {error && (
              <Text slot="errorMessage" className="text-xs text-error">
                {error.message}
              </Text>
            )}
          </TextField>
        )}
      />

      {/* ── Content type ────────────────────────────────── */}
      <Controller
        name="contentType"
        control={control}
        rules={{ required: 'Content type is required.' }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
          <SelectRoot
            aria-label="Content type"
            selectedKey={value}
            onSelectionChange={(key) => onChange(key)}
            isInvalid={Boolean(error)}
          >
            <SelectLabel>Content type</SelectLabel>
            <SelectTrigger />
            {error && <SelectErrorMessage>{error.message}</SelectErrorMessage>}
            <SelectContent>
              {contentTypeOptions.map((opt) => (
                <SelectItem key={opt.value} id={opt.value} textValue={opt.label}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </SelectRoot>
        )}
      />

      {/* ── Visibility ──────────────────────────────────── */}
      <Controller
        name="visibility"
        control={control}
        rules={{ required: 'Visibility is required.' }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
          <SelectRoot
            aria-label="Visibility"
            selectedKey={value}
            onSelectionChange={(key) => onChange(key)}
            isInvalid={Boolean(error)}
          >
            <SelectLabel>Visibility</SelectLabel>
            <SelectTrigger />
            {error && <SelectErrorMessage>{error.message}</SelectErrorMessage>}
            <SelectContent>
              {visibilityOptions.map((opt) => (
                <SelectItem key={opt.value} id={opt.value} textValue={opt.label}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </SelectRoot>
        )}
      />

      {/* ── Feedback ────────────────────────────────────── */}
      {saveError && (
        <p role="alert" className="text-xs text-error">
          {saveError}
        </p>
      )}

      {/* ── Save button ─────────────────────────────────── */}
      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={isUpdating || !isDirty}
          className={cn(
            'flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white outline-none',
            'hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary',
            'disabled:cursor-not-allowed disabled:opacity-50 transition-colors',
          )}
          aria-disabled={isUpdating || !isDirty}
        >
          {isUpdating && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
          {isUpdating ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
};
