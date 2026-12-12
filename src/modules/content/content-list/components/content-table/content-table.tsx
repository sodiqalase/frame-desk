// ContentTable — renders the content list as a full <table>.
//
// All UI states live inside the table so the sticky header is always visible:
//   • Loading  → skeleton rows in <tbody>
//   • Error    → error cell spanning all columns via renderEmptyState
//   • Empty    → empty-state cell spanning all columns via renderEmptyState
//   • Data     → actual rows + sticky pagination bar
//
// React Aria's TableBody.renderEmptyState renders its output inside a <tr>
// with a <td colSpan={columnCount}> so alignment is handled by the browser.

import { Eye, FileText, MoreHorizontal } from 'lucide-react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/design-system/components/table/table';
import { Pagination } from '@/design-system/components/pagination/pagination';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/design-system/components/dropdown-menu/dropdown-menu';
import { contentType, processingStatus } from '@/modules/content/shared/constants';
import type { ContentItem } from '@/modules/content/shared/types';
import { ContentStatusBadge } from '../content-status-badge/content-status-badge';
import type { ContentTableProps } from './types';

const DEFAULT_SKELETON_ROWS = 10;

const contentTypeLabel: Record<string, string> = {
  [contentType.Video]:   'Video',
  [contentType.Article]: 'Article',
  [contentType.Podcast]: 'Podcast',
  [contentType.Image]:   'Image',
};

const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));

// ─── Row actions ─────────────────────────────────────────────────────────────

const RowActions = ({
  item,
  onRowPress,
}: {
  item: ContentItem;
  onRowPress: (item: ContentItem) => void;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger aria-label={`Actions for ${item.title}`}>
      <MoreHorizontal className="size-4" aria-hidden="true" />
    </DropdownMenuTrigger>
    <DropdownMenuContent popoverProps={{ placement: 'bottom end' }}>
      <DropdownMenuItem id="view-details" onAction={() => onRowPress(item)}>
        <Eye className="size-3.5" aria-hidden="true" />
        View details
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

// ─── Skeleton row ─────────────────────────────────────────────────────────────

const SkeletonRow = ({ index }: { index: number }) => (
  <TableRow id={`skel-${index}`} className="pointer-events-none select-none">
    <TableCell>
      <div className="flex items-center gap-3" aria-hidden="true">
        <div className="size-9 shrink-0 animate-pulse rounded-md bg-neutral-100" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3.5 w-4/5 animate-pulse rounded bg-neutral-100" />
          <div className="h-3 w-2/5 animate-pulse rounded bg-neutral-100" />
        </div>
      </div>
    </TableCell>
    <TableCell>
      <div className="h-4 w-full animate-pulse rounded bg-neutral-100" aria-hidden="true" />
    </TableCell>
    <TableCell>
      <div className="h-5 w-20 animate-pulse rounded-full bg-neutral-100" aria-hidden="true" />
    </TableCell>
    <TableCell>
      <div className="h-4 w-full animate-pulse rounded bg-neutral-100" aria-hidden="true" />
    </TableCell>
    <TableCell>
      <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-100" aria-hidden="true" />
    </TableCell>
    {/* Actions column — empty during skeleton */}
    <TableCell aria-hidden="true" />
  </TableRow>
);

// ─── In-body empty state ──────────────────────────────────────────────────────

const EmptyBodyState = ({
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

// ─── In-body error state ──────────────────────────────────────────────────────

const ErrorBodyState = ({ onRetry }: { onRetry: () => void }) => (
  <div
    role="alert"
    className="flex flex-col items-center justify-center py-20 text-center"
  >
    <p className="text-sm font-medium text-error">Failed to load content</p>
    <button
      onClick={onRetry}
      className="mt-3 rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      Try again
    </button>
  </div>
);

// ─── ContentTable ─────────────────────────────────────────────────────────────

export const ContentTable = ({
  items,
  isLoading,
  isError,
  hasFilters,
  skeletonRows = DEFAULT_SKELETON_ROWS,
  onRowPress,
  onRetry,
  onClearFilters,
  totalCount,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ContentTableProps) => {
  const showPagination = !isLoading && !isError && items.length > 0;

  return (
    <div>
      {/* Screen-reader announcement for loading state */}
      {isLoading && (
        <span role="status" aria-live="polite" className="sr-only">
          Loading content…
        </span>
      )}

      <Table aria-label="Content items">
        <TableHeader>
          <TableHead isRowHeader>Title</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Visibility</TableHead>
          <TableHead>Last updated</TableHead>
          <TableHead className="w-12">Action</TableHead>
        </TableHeader>

        {/*
          renderEmptyState is only set when not loading.
          React Aria renders renderEmptyState inside a <tr><td colSpan={n}>
          when the collection is empty (items.length === 0).
        */}
        <TableBody
          renderEmptyState={
            isLoading
              ? undefined
              : () =>
                  isError ? (
                    <ErrorBodyState onRetry={onRetry} />
                  ) : (
                    <EmptyBodyState
                      hasFilters={hasFilters}
                      onClearFilters={onClearFilters}
                    />
                  )
          }
        >
          {isLoading
            ? Array.from({ length: skeletonRows }, (_, i) => (
                <SkeletonRow key={i} index={i} />
              ))
            : items.map((item) => (
                <TableRow
                  key={item.id}
                  id={item.id}
                  onAction={() => onRowPress(item)}
                  className="cursor-pointer"
                >
                  {/* Title + thumbnail */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          className="size-9 shrink-0 rounded-md border border-border object-cover"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface-inset"
                        >
                          <FileText className="size-4 text-subtle" />
                        </div>
                      )}

                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate font-medium text-heading">
                          {item.title}
                        </span>
                        {item.processingStatus === processingStatus.Processing && (
                          <span
                            className="text-2xs text-warning"
                            aria-label="Content is processing"
                          >
                            Processing…
                          </span>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-muted">
                    {contentTypeLabel[item.contentType] ?? item.contentType}
                  </TableCell>

                  <TableCell>
                    <ContentStatusBadge status={item.publicationStatus} />
                  </TableCell>

                  <TableCell className="capitalize text-muted">
                    {item.visibility.toLowerCase()}
                  </TableCell>

                  <TableCell className="text-muted">
                    {formatDate(item.lastUpdatedAt)}
                  </TableCell>

                  <TableCell className="w-12 pr-2">
                    <RowActions item={item} onRowPress={onRowPress} />
                  </TableCell>
                </TableRow>
              ))}
        </TableBody>
      </Table>

      {/* Sticky pagination — only shown when there are rows */}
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
