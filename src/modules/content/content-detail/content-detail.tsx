// ContentDetail — right-side sheet panel rendered by ContentList when
// ?contentId= is present in the URL. Not a standalone route.
//
// Responsibilities:
//   • Load and display a single content item
//   • Show ContentMetadataForm (Owner/Editor) or ReadOnlyFields (Viewer)
//   • Publish / Unpublish with Scenario B/C/D guards
//   • Banner: PermissionRevokedBanner (Scenario B — PERMISSION_DENIED response)
//   • Banner: UncertainMutationBanner (Scenario C — 8s publish timeout)
//   • Banner: ProcessingStatusBanner (Scenario D — PROCESSING status)

import { useState } from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { Button, Tooltip, TooltipTrigger } from 'react-aria-components';
import { useIsMobile } from '@/shared/hooks/use-is-mobile';
import { toast } from 'sonner';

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
} from '@/design-system/components/sheet/sheet';
import { Badge } from '@/design-system/components/badge/badge';
import {
  canEditContent,
  canPublishContent,
  canUnpublishContent,
} from '@/modules/content/shared/utils/get-permissions';
import {
  publicationStatus,
  processingStatus,
  errorCode,
} from '@/modules/content/shared/constants';
import type { ContentItem } from '@/modules/content/shared/types';

import { useContentDetailApi } from './api/use-content-detail-api';
import { useContentActionsApi } from './api/use-content-actions-api';
import { useMutationStatus } from './hooks/use-mutation-status';
import { ContentMetadataForm } from './components/content-metadata-form/content-metadata-form';
import { PermissionRevokedBanner } from './components/permission-revoked-banner/permission-revoked-banner';
import { UncertainMutationBanner } from './components/uncertain-mutation-banner/uncertain-mutation-banner';
import { ProcessingStatusBanner } from './components/processing-status-banner/processing-status-banner';
import type { ContentDetailProps } from './types';

// ─── Status badge config ──────────────────────────────────────────────────────

const statusBadgeConfig = (
  status: string,
): { label: string; variant: 'success' | 'neutral' | 'info' | 'warning' } => {
  const map: Record<string, { label: string; variant: 'success' | 'neutral' | 'info' | 'warning' }> = {
    [publicationStatus.Published]: { label: 'Published', variant: 'success' },
    [publicationStatus.Draft]:     { label: 'Draft',     variant: 'neutral' },
    [publicationStatus.Scheduled]: { label: 'Scheduled', variant: 'info' },
    [publicationStatus.Archived]:  { label: 'Archived',  variant: 'warning' },
  };
  return map[status] ?? { label: status, variant: 'neutral' as const };
};

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));

// ─── Read-only field ──────────────────────────────────────────────────────────

const ReadOnlyField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-1">
    <span className="text-xs font-medium text-muted">{label}</span>
    <span className="text-sm text-body">{children}</span>
  </div>
);

// ─── Read-only view (Viewer role) ─────────────────────────────────────────────

const ReadOnlyFields = ({ item }: { item: ContentItem }) => (
  <div className="grid grid-cols-2 gap-4 rounded-lg border border-border p-4">
    <ReadOnlyField label="Title">
      <span className="col-span-2 font-medium">{item.title}</span>
    </ReadOnlyField>
    <ReadOnlyField label="Content type">
      {item.contentType.charAt(0) + item.contentType.slice(1).toLowerCase()}
    </ReadOnlyField>
    <ReadOnlyField label="Visibility">
      {item.visibility.charAt(0) + item.visibility.slice(1).toLowerCase()}
    </ReadOnlyField>
    <ReadOnlyField label="Workspace">
      <span className="font-mono text-xs">{item.workspaceId}</span>
    </ReadOnlyField>
    <ReadOnlyField label="Content ID">
      <span className="font-mono text-xs">{item.id}</span>
    </ReadOnlyField>
  </div>
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────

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
);

// ─── ContentDetail ────────────────────────────────────────────────────────────

export const ContentDetail = ({ workspaceId, contentId, permissions, refetchPermissions, onClose }: ContentDetailProps) => {
  const isMobile = useIsMobile();
  const { item, isLoading, isNotFound, isError, refetch } = useContentDetailApi(
    workspaceId,
    contentId,
  );
  const { publish, unpublish, isSubmitting } = useContentActionsApi();
  const { isUncertain, raceWithTimeout, clearUncertain } = useMutationStatus();

  const [permissionRevoked, setPermissionRevoked] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isRechecking, setIsRechecking] = useState(false);

  const canEdit    = canEditContent(permissions);
  const allowPublish   = canPublishContent(permissions);
  const allowUnpublish = canUnpublishContent(permissions);

  // Scenario D: block publish when content is not ready.
  // PROCESSING and PENDING are both blocking states.
  const isBlocked =
    item?.processingStatus === processingStatus.Processing ||
    item?.processingStatus === processingStatus.Pending ||
    item?.processingStatus === processingStatus.Failed;

  const isCurrentlyProcessing = item?.processingStatus === processingStatus.Processing;
  const isPublished = item?.publicationStatus === publicationStatus.Published;

  // ── Publish handler (Scenario B + C) ───────────────────────────────────────

  const handlePublish = async (): Promise<void> => {
    if (isBlocked) return; // extra guard — button should be aria-disabled
    setActionError(null);
    clearUncertain();

    try {
      const result = await raceWithTimeout(publish(workspaceId, contentId));
      if (result.success) {
        toast.success('Content published successfully.');
        onClose();
      } else if (
        result.errorCode === errorCode.PermissionDenied ||
        result.errorCode === errorCode.Forbidden
      ) {
        // Scenario B / E: server rejected — permissions have changed server-side.
        setPermissionRevoked(true);
        refetchPermissions();
      } else {
        setActionError(result.errorMessage ?? 'Failed to publish.');
      }
    } catch (err) {
      // raceWithTimeout rejects with 'PUBLISH_TIMEOUT' and sets isUncertain.
      // Any other error is surfaced as a generic message.
      if (!(err instanceof Error && err.message === 'PUBLISH_TIMEOUT')) {
        setActionError('An unexpected error occurred.');
      }
    }
  };

  // ── Unpublish handler (Scenario B) ─────────────────────────────────────────

  const handleUnpublish = async (): Promise<void> => {
    setActionError(null);
    const result = await unpublish(workspaceId, contentId);
    if (result.success) {
      toast.success('Content unpublished successfully.');
      onClose();
    } else if (
      result.errorCode === errorCode.PermissionDenied ||
      result.errorCode === errorCode.Forbidden
    ) {
      setPermissionRevoked(true);
      refetchPermissions();
    } else {
      setActionError(result.errorMessage ?? 'Failed to unpublish.');
    }
  };

  // ── Re-check handler (Scenario C) ──────────────────────────────────────────

  const handleRecheck = (): void => {
    setIsRechecking(true);
    clearUncertain();
    refetch();
    // Fake a brief loading state so the button feels responsive.
    setTimeout(() => setIsRechecking(false), 800);
  };

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <SheetRoot isOpen onOpenChange={(open) => { if (!open) onClose(); }} isDismissable>
      <SheetOverlay />
      {/* On mobile: expand to full screen. On desktop: right-side drawer (max-w-[480px]). */}
      <SheetContent
        aria-label="Content detail"
        className={isMobile ? 'max-w-full' : undefined}
      >
        {/* ── Header ──────────────────────────────────────── */}
        <SheetHeader>
          <div className="flex flex-col gap-0.5">
            <SheetTitle>
              {isLoading ? 'Loading…' : (item?.title ?? 'Content Detail')}
            </SheetTitle>
            {item && (
              <SheetDescription>
                Last updated {formatDate(item.lastUpdatedAt)}
              </SheetDescription>
            )}
          </div>
          <SheetCloseButton />
        </SheetHeader>

        {/* ── Body ────────────────────────────────────────── */}
        <SheetBody>
          {isLoading && <DetailSkeleton />}

          {isNotFound && (
            <div role="alert" className="py-10 text-center">
              <FileText className="mx-auto mb-3 size-8 text-muted" aria-hidden="true" />
              <p className="text-sm font-medium text-heading">Content not found</p>
              <p className="mt-1 text-xs text-muted">
                This item may have been deleted or moved.
              </p>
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
              {/* ── Media preview ─────────────────────────── */}
              {item.contentType === 'VIDEO' && item.mediaUrl ? (
                // eslint-disable-next-line jsx-a11y/media-has-caption
                <video
                  src={item.mediaUrl}
                  controls
                  preload="metadata"
                  className="w-full rounded-md border border-border bg-black"
                  style={{ maxHeight: 200 }}
                  aria-label={`Video preview for ${item.title}`}
                />
              ) : item.thumbnailUrl ? (
                <img
                  src={item.thumbnailUrl}
                  alt={`Thumbnail for ${item.title}`}
                  loading="lazy"
                  className="w-full rounded-md border border-border object-cover"
                  style={{ maxHeight: 180 }}
                />
              ) : (
                <div
                  aria-label="No media available"
                  className="flex h-28 w-full items-center justify-center rounded-md border border-border bg-surface-inset"
                >
                  <FileText className="size-8 text-subtle" aria-hidden="true" />
                </div>
              )}

              {/* ── Status badges ─────────────────────────── */}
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

              {/* ── Scenario banners ──────────────────────── */}
              {isCurrentlyProcessing && <ProcessingStatusBanner />}

              {permissionRevoked && (
                <PermissionRevokedBanner onDismiss={() => setPermissionRevoked(false)} />
              )}

              {isUncertain && (
                <UncertainMutationBanner
                  onRecheck={handleRecheck}
                  isRechecking={isRechecking}
                />
              )}

              {/* ── Editable form or read-only view ───────── */}
              {canEdit ? (
                <ContentMetadataForm
                  item={item}
                  workspaceId={workspaceId}
                  onPermissionRevoked={() => setPermissionRevoked(true)}
                  onSaved={onClose}
                />
              ) : (
                <>
                  {/* Viewer role: read-only layout with accessible notice */}
                  <p className="text-xs text-muted" role="note">
                    You have view-only access. Contact an Owner or Editor to make changes.
                  </p>
                  <ReadOnlyFields item={item} />
                </>
              )}

              {/* ── Action error ───────────────────────────── */}
              {actionError && (
                <p role="alert" className="text-xs text-error">
                  {actionError}
                </p>
              )}
            </div>
          )}
        </SheetBody>

        {/* ── Footer: Publish / Unpublish ─────────────────── */}
        {item && !isLoading && (
          <SheetFooter>
            {isPublished && allowUnpublish && !permissionRevoked && (
              <Button
                onPress={() => { void handleUnpublish(); }}
                isDisabled={isSubmitting}
                aria-label="Unpublish content"
                className="flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium text-secondary outline-none hover:bg-surface-inset focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
                {isSubmitting ? 'Unpublishing…' : 'Unpublish'}
              </Button>
            )}

            {!isPublished && allowPublish && !permissionRevoked && (
              <TooltipTrigger isDisabled={!isBlocked} delay={300}>
                {/* Scenario D: use aria-disabled so the button is focusable
                    and the tooltip is discoverable even when blocked. */}
                <Button
                  onPress={() => { if (!isBlocked) void handlePublish(); }}
                  isDisabled={isSubmitting || isUncertain}
                  aria-disabled={isBlocked ? 'true' : undefined}
                  aria-label={
                    isBlocked
                      ? 'Cannot publish: content is still processing'
                      : 'Publish content'
                  }
                  className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white outline-none hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
                >
                  {isSubmitting && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
                  {isSubmitting ? 'Publishing…' : 'Publish'}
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
  );
};
