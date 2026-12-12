import { Controller } from 'react-hook-form'
import { Label, TextField, Text } from 'react-aria-components'
import { Loader2 } from 'lucide-react'

import { Input } from '@/design-system/components/input/input'
import {
  SelectRoot,
  SelectLabel,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectErrorMessage,
} from '@/design-system/components/select/select'
import { cn } from '@/shared/lib/cn'
import {
  contentType as contentTypeValues,
  contentTypeLabels,
  visibility as visibilityValues,
  visibilityLabels,
} from '@/modules/content/shared/constants'
import type { ContentType, Visibility } from '@/modules/content/shared/constants'
import type { ContentMetadataFormProps } from './types'
import { useContentMetadataForm } from './use-content-metadata-form'

const CONTENT_TITLE_MAX_LENGTH = 200

const contentTypeOptions: { value: ContentType; label: string }[] = [
  { value: contentTypeValues.Video, label: contentTypeLabels[contentTypeValues.Video] },
  { value: contentTypeValues.Article, label: contentTypeLabels[contentTypeValues.Article] },
  { value: contentTypeValues.Podcast, label: contentTypeLabels[contentTypeValues.Podcast] },
  { value: contentTypeValues.Image, label: contentTypeLabels[contentTypeValues.Image] },
]

const visibilityOptions: { value: Visibility; label: string }[] = [
  { value: visibilityValues.Public, label: visibilityLabels[visibilityValues.Public] },
  { value: visibilityValues.Private, label: visibilityLabels[visibilityValues.Private] },
  { value: visibilityValues.Unlisted, label: visibilityLabels[visibilityValues.Unlisted] },
]

export const ContentMetadataForm = (props: ContentMetadataFormProps) => {
  const { control, isDirty, isUpdating, saveError, onFormSubmit } = useContentMetadataForm(props)

  return (
    <form
      // eslint-disable-next-line @typescript-eslint/no-misused-promises
      onSubmit={onFormSubmit}
      aria-label="Edit content metadata"
      className="space-y-4"
    >
      <Controller
        name="title"
        control={control}
        rules={{
          required: 'Title is required.',
          minLength: { value: 1, message: 'Title must not be empty.' },
          maxLength: {
            value: CONTENT_TITLE_MAX_LENGTH,
            message: `Title must be ${CONTENT_TITLE_MAX_LENGTH} characters or fewer.`,
          },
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

      {saveError && (
        <p role="alert" className="text-xs text-error">
          {saveError}
        </p>
      )}

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={isUpdating || !isDirty}
          className={cn(
            'flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white outline-none',
            'hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary',
            'transition-colors disabled:cursor-not-allowed disabled:opacity-50',
          )}
          aria-disabled={isUpdating || !isDirty}
        >
          {isUpdating && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
          {isUpdating ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}
