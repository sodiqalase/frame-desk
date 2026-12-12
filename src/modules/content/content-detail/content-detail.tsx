import { FileText, Loader2 } from 'lucide-react'
import { Button, Tooltip, TooltipTrigger } from 'react-aria-components'

import {
  SheetBody,
  SheetCloseButton,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetRoot,
  SheetTitle,
} from '@/design-system/components/sheet/sheet'
import { Badge } from '@/design-system/components/badge/badge'
import {
  contentType,
  contentTypeLabels,
  publicationStatusLabels,
  publicationStatus,
  visibilityLabels,
} from '@/modules/content/shared/constants'
import type { ContentItem } from '@/modules/content/shared/types'

import { ContentMetadataForm } from './components/content-metadata-form/content-metadata-form'
import { PermissionRevokedBanner } from './components/permission-revoked-banner/permission-revoked-banner'
import { UncertainMutationBanner } from './components/uncertain-mutation-banner/uncertain-mutation-banner'
import { ProcessingStatusBanner } from './components/processing-status-banner/processing-status-banner'
import { useContentDetail } from './hooks/use-content-detail'
import type { ContentDetailProps } from './types'

const statusBadgeConfig = (
  status: string,
): { label: string; variant: 'success' | 'neutral' | 'info' | 'warning' } => {
  const map: Record<
    string,
    { label: string; variant: 'success' | 'neutral' | 'info' | 'warning' }
  > = {
    [publicationStatus.Published]: {
      label: publicationStatusLabels[publicationStatus.Published],
      variant: 'success',
    },
    [publicationStatus.Draft]: {
      label: publicationStatusLabels[publicationStatus.Draft],
      variant: 'neutral',
    },
    [publicationStatus.Scheduled]: {
      label: publicationStatusLabels[publicationStatus.Scheduled],
      variant: 'info',
    },
    [publicationStatus.Archived]: {
      label: publicationStatusLabels[publicationStatus.Archived],
      variant: 'warning',
    },
  }
  return map[status] ?? { label: status, variant: 'neutral' as const }
}

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))

const ReadOnlyField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-1">
    <span className="text-xs font-medium text-muted">{label}</span>
    <span className="text-sm text-body">{children}</span>
  </div>
)

const ReadOnlyFields = ({ item }: { item: ContentItem }) => (
  <div className="grid grid-cols-2 gap-4 rounded-lg border border-border p-4">
    <ReadOnlyField label="Title">
      <span className="col-span-2 font-medium">{item.title}</span>
    </ReadOnlyField>
    <ReadOnlyField label="Content type">
      {contentTypeLabels[item.contentType] ?? item.contentType}
    </ReadOnlyField>
    <ReadOnlyField label="Visibility">
      {visibilityLabels[item.visibility] ?? item.visibility}
    </ReadOnlyField>
    <ReadOnlyField label="Workspace">
      <span className="font-mono text-xs">{item.workspaceId}</span>
    </ReadOnlyField>
    <ReadOnlyField label="Content ID">
      <span className="font-mono text-xs">{item.id}</span>
    </ReadOnlyField>
  </div>
)

const DetailSkeleton = () => (
  <div aria-busy="true" aria-label="Loading content detail…" className="space-y-4 p-6">
    <div className="h-5 w-2/3 animate-pulse rounded bg-neutral-100" aria-hidden="true" />
    <div className="h-4 w-1/3 animate-pulse rounded bg-neutral-100" aria-hidden="true" />
    <div className="mt-6 space-y-3">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="h-10 animate-pulse rounded bg-neutral-100" aria-hidden="true" />
      ))}
    </div>
    <span className="sr-only">Loading content detail…</span>
  </div>
)

export const ContentDetail = (props: ContentDetailProps) => {
  const {
    isMobile,
    item,
    isLoading,
    isNotFound,
    isError,
    canEdit,
    allowPublish,
    allowUnpublish,
    isPublished,
    isCurrentlyProcessing,
    isBlocked,
    permissionRevoked,
    permissionRevokedVariant,
    isUncertain,
    isPublishPending,
    isUnpublishing,
    isRechecking,
    actionError,
    handlePublish,
    handleUnpublish,
    handleRecheck,
    handleDismissPermissionBanner,
  } = useContentDetail(props)

  const { onClose, workspaceId } = props

  const renderMediaPreview = (mediaItem: ContentItem) => {
    if (mediaItem.contentType === contentType.Video && mediaItem.mediaUrl) {
      return (
        <video
          src={mediaItem.mediaUrl}
          controls
          preload="metadata"
          className="w-full rounded-md border border-border bg-black"
          style={{ maxHeight: 200 }}
          aria-label={`Video preview for ${mediaItem.title}`}
        />
      )
    }
    if (mediaItem.thumbnailUrl) {
      return (
        <img
          src={mediaItem.thumbnailUrl}
          alt={`Thumbnail for ${mediaItem.title}`}
          loading="lazy"
          className="w-full rounded-md border border-border object-cover"
          style={{ maxHeight: 180 }}
        />
      )
    }
    return (
      <div
        aria-label="No media available"
        className="flex h-28 w-full items-center justify-center rounded-md border border-border bg-surface-inset"
      >
        <FileText className="size-8 text-subtle" aria-hidden="true" />
      </div>
    )
  }

  return (
    <SheetRoot
      isOpen
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      isDismissable
    >
      <SheetOverlay />
      <SheetContent aria-label="Content detail" className={isMobile ? 'max-w-full' : undefined}>
        <SheetHeader>
          <div className="flex flex-col gap-0.5">
            <SheetTitle>{isLoading ? 'Loading…' : (item?.title ?? 'Content Detail')}</SheetTitle>
            {item && (
              <SheetDescription>Last updated {formatDate(item.lastUpdatedAt)}</SheetDescription>
            )}
          </div>
          <SheetCloseButton />
        </SheetHeader>

        <SheetBody>
          {isLoading && <DetailSkeleton />}

          {isNotFound && (
            <div role="alert" className="py-10 text-center">
              <FileText className="mx-auto mb-3 size-8 text-muted" aria-hidden="true" />
              <p className="text-sm font-medium text-heading">Content not found</p>
              <p className="mt-1 text-xs text-muted">This item may have been deleted or moved.</p>
              <Button
                onPress={onClose}
                className="mt-4 rounded text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary"
              >
                Go back
              </Button>
            </div>
          )}

          {isError && !isNotFound && (
            <div role="alert" className="py-10 text-center">
              <p className="text-sm font-medium text-error">Failed to load content detail</p>
            </div>
          )}

          {item && !isLoading && (
            <div className="space-y-5">
              {renderMediaPreview(item)}

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={statusBadgeConfig(item.publicationStatus).variant}>
                  {statusBadgeConfig(item.publicationStatus).label}
                </Badge>
                {isCurrentlyProcessing && (
                  <Badge variant="warning">
                    <span className="sr-only">Processing status: </span>Processing
                  </Badge>
                )}
              </div>

              {isCurrentlyProcessing && <ProcessingStatusBanner />}

              {permissionRevokedVariant && (
                <PermissionRevokedBanner
                  variant={permissionRevokedVariant}
                  onDismiss={handleDismissPermissionBanner}
                />
              )}

              {isUncertain && (
                <UncertainMutationBanner
                  onRecheck={() => {
                    void handleRecheck()
                  }}
                  isRechecking={isRechecking}
                />
              )}

              {canEdit ? (
                <ContentMetadataForm
                  item={item}
                  workspaceId={workspaceId}
                  onPermissionRevoked={handleDismissPermissionBanner}
                  onSaved={onClose}
                />
              ) : (
                <>
                  <p className="text-xs text-muted" role="note">
                    You have view-only access. Contact an Owner or Editor to make changes.
                  </p>
                  <ReadOnlyFields item={item} />
                </>
              )}

              {actionError && (
                <p role="alert" className="text-xs text-error">
                  {actionError}
                </p>
              )}
            </div>
          )}
        </SheetBody>

        {item && !isLoading && (
          <SheetFooter>
            {isPublished && allowUnpublish && !permissionRevoked && (
              <Button
                onPress={() => {
                  void handleUnpublish()
                }}
                isDisabled={isUnpublishing}
                aria-label="Unpublish content"
                className="flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium text-secondary outline-none hover:bg-surface-inset focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isUnpublishing && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
                {isUnpublishing ? 'Unpublishing…' : 'Unpublish'}
              </Button>
            )}

            {!isPublished && allowPublish && !permissionRevoked && (
              <TooltipTrigger isDisabled={!isBlocked} delay={300}>
                <Button
                  onPress={() => {
                    if (!isBlocked) void handlePublish()
                  }}
                  isDisabled={isPublishPending || isUncertain}
                  aria-disabled={isBlocked ? 'true' : undefined}
                  aria-label={
                    isBlocked ? 'Cannot publish: content is still processing' : 'Publish content'
                  }
                  className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white outline-none hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
                >
                  {isPublishPending && (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  )}
                  {isPublishPending ? 'Publishing…' : 'Publish'}
                </Button>
                <Tooltip
                  offset={8}
                  className="rounded-md bg-heading px-2.5 py-1.5 text-xs text-white shadow-md"
                >
                  Content is still processing
                </Tooltip>
              </TooltipTrigger>
            )}
          </SheetFooter>
        )}
      </SheetContent>
    </SheetRoot>
  )
}
