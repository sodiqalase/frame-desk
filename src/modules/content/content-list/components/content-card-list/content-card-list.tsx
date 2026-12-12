// ContentCardList — mobile-only list of content items rendered as cards.
//
// Replaces ContentTable when isMobile is true.
// Tapping a card calls onCardPress, which opens the RowActionsSheet.

import { ChevronRight, FileText } from 'lucide-react';

import { Pagination } from '@/design-system/components/pagination/pagination';
import { processingStatus } from '@/modules/content/shared/constants';
import type { ContentItem } from '@/modules/content/shared/types';
import { ContentStatusBadge } from '../content-status-badge/content-status-badge';
import type { ContentCardListProps } from './types';

const DEFAULT_SKELETON_ROWS = 6;

// ─── Skeleton card ────────────────────────────────────────────────────────────

const SkeletonCard = () => (
  <li
    aria-hidden="true"
    className="flex items-center gap-3 border-b border-border px-4 py-3"
  >
    <div className="size-12 shrink-0 animate-pulse rounded-lg bg-neutral-100" />
    <div className="flex-1 space-y-2">
      <div className="h-3.5 w-3/4 animate-pulse rounded bg-neutral-100" />
      <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-100" />
    </div>
    <div className="h-5 w-16 animate-pulse rounded-full bg-neutral-100" />
  </li>
);

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({
  hasFilters,
  onClearFilters,
}: {
  hasFilters: boolean;
  onClearFilters: () => void;
}) => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <p className="text-sm font-medium text-heading">
      {hasFilters ? 'No results match your filters' : 'No content yet'}
    </p>
    <p className="mt-1 text-xs text-muted">
      {hasFilters
        ? 'Try adjusting or clearing your filters.'
        : 'Create your first piece of content to get started.'}
    </p>
    {hasFilters && (
      <button
        onClick={onClearFilters}
        className="mt-3 rounded text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        Clear filters
      </button>
    )}
  </div>
);

// ─── Error state ──────────────────────────────────────────────────────────────

const ErrorState = ({ onRetry }: { onRetry: () => void }) => (
  <div role="alert" className="flex flex-col items-center justify-center py-20 text-center">
    <p className="text-sm font-medium text-error">Failed to load content</p>
    <button
      onClick={onRetry}
      className="mt-3 rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      Try again
    </button>
  </div>
);

// ─── Content card ─────────────────────────────────────────────────────────────

const ContentCard = ({
  item,
  onPress,
}: {
  item: ContentItem;
  onPress: (item: ContentItem) => void;
}) => (
  <li>
    <button
      type="button"
      onClick={() => onPress(item)}
      className="flex w-full items-center gap-3 border-b border-border px-4 py-3 text-left transition-colors hover:bg-sidebar-accent active:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      aria-label={`Open actions for ${item.title}`}
    >
      {/* Thumbnail */}
      {item.thumbnailUrl ? (
        <img
          src={item.thumbnailUrl}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="size-12 shrink-0 rounded-lg border border-border object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-inset"
        >
          <FileText className="size-5 text-subtle" />
        </div>
      )}

      {/* Text */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-medium text-heading">{item.title}</span>
        <span className="text-xs text-muted capitalize">
          {item.contentType.charAt(0) + item.contentType.slice(1).toLowerCase()}
          {item.processingStatus === processingStatus.Processing && (
            <span className="ml-1 text-warning"> · Processing</span>
          )}
        </span>
      </div>

      {/* Status + chevron */}
      <div className="flex shrink-0 items-center gap-2">
        <ContentStatusBadge status={item.publicationStatus} />
        <ChevronRight className="size-4 text-subtle" aria-hidden="true" />
      </div>
    </button>
  </li>
);

// ─── ContentCardList ──────────────────────────────────────────────────────────

export const ContentCardList = ({
  items,
  isLoading,
  isError,
  hasFilters,
  skeletonRows = DEFAULT_SKELETON_ROWS,
  onCardPress,
  onRetry,
  onClearFilters,
  totalCount,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ContentCardListProps) => {
  const showPagination = !isLoading && !isError && items.length > 0;

  return (
    <div className="flex flex-1 flex-col">
      {isLoading && (
        <span role="status" aria-live="polite" className="sr-only">
          Loading content…
        </span>
      )}

      <ul aria-label="Content items" aria-busy={isLoading}>
        {isLoading
          ? Array.from({ length: skeletonRows }, (_, i) => <SkeletonCard key={i} />)
          : isError
            ? null
            : items.map((item) => (
                <ContentCard key={item.id} item={item} onPress={onCardPress} />
              ))}
      </ul>

      {!isLoading && isError && <ErrorState onRetry={onRetry} />}
      {!isLoading && !isError && items.length === 0 && (
        <EmptyState hasFilters={hasFilters} onClearFilters={onClearFilters} />
      )}

      {showPagination && (
        <div className="sticky bottom-0 z-10">
          <Pagination
            totalCount={totalCount}
            page={page}
            pageSize={pageSize}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
          />
        </div>
      )}
    </div>
  );
};
