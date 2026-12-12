// Pagination — accessible page navigator + rows-per-page selector.
//
// Layout (matches reference design):
//   [Rows per page ▾]   ←   [1] [2] [3] … [N]   →   Showing X–Y of Z
//
// Accessibility:
//   • <nav aria-label="Pagination"> wraps all controls.
//   • Current page button has aria-current="page".
//   • Prev/Next buttons are aria-disabled when at bounds.
//   • Rows-per-page uses the design-system SelectRoot.

import { ChevronLeft, ChevronRight } from 'lucide-react';

import {
  SelectRoot,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from '@/design-system/components/select/select';
import { useIsMobile } from '@/shared/hooks/use-is-mobile';
import { cn } from '@/shared/lib/cn';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PaginationProps {
  /** Total number of items across all pages. */
  totalCount: number;
  /** Current 1-indexed page number. */
  page: number;
  /** Number of items shown per page. */
  pageSize: number;
  /** Available page-size options (default: [10, 20, 50]). */
  pageSizeOptions?: number[];
  /** Called when the user changes the page. */
  onPageChange: (page: number) => void;
  /** Called when the user changes the page size. */
  onPageSizeChange: (pageSize: number) => void;
  className?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Builds the page number list with ellipsis markers. */
const buildPageList = (currentPage: number, totalPages: number): (number | '…')[] => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | '…')[] = [1];

  if (currentPage > 3) pages.push('…');

  const rangeStart = Math.max(2, currentPage - 1);
  const rangeEnd = Math.min(totalPages - 1, currentPage + 1);
  for (let i = rangeStart; i <= rangeEnd; i++) pages.push(i);

  if (currentPage < totalPages - 2) pages.push('…');

  pages.push(totalPages);
  return pages;
};

// ─── Page button ──────────────────────────────────────────────────────────────

interface PageButtonProps {
  page: number;
  isActive: boolean;
  onClick: () => void;
}

const PageButton = ({ page, isActive, onClick }: PageButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`Page ${page}`}
    aria-current={isActive ? 'page' : undefined}
    className={cn(
      'flex size-8 items-center justify-center rounded-lg text-xs outline-none transition-colors',
      'focus-visible:ring-2 focus-visible:ring-primary',
      isActive
        ? 'border border-primary bg-sidebar-accent font-semibold text-primary'
        : 'text-body hover:bg-sidebar-accent',
    )}
  >
    {page}
  </button>
);

// ─── Pagination ───────────────────────────────────────────────────────────────

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50];

export const Pagination = ({
  totalCount,
  page,
  pageSize,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPageChange,
  onPageSizeChange,
  className,
}: PaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const firstItem = Math.min((page - 1) * pageSize + 1, totalCount);
  const lastItem = Math.min(page * pageSize, totalCount);

  const pageList = buildPageList(page, totalPages);

  const isMobile = useIsMobile();

  const handlePrev = () => { if (page > 1) onPageChange(page - 1); };
  const handleNext = () => { if (page < totalPages) onPageChange(page + 1); };

  // ── Rows-per-page selector (shared between both layouts) ──────────────────
  const pageSizeSelector = (
    <div className="flex items-center gap-2">
      <span className="whitespace-nowrap text-xs text-muted">Rows per page</span>
      <SelectRoot
        aria-label="Rows per page"
        selectedKey={String(pageSize)}
        onSelectionChange={(key) => {
          // onPageSizeChange is responsible for resetting the page to 1.
          // Calling onPageChange(1) here as well causes a double setSearchParams
          // race: both calls receive the same stale `prev` URL and the second
          // overwrites the page-size update with the original URL.
          onPageSizeChange(Number(key));
        }}
      >
        <SelectTrigger className="h-8 w-20 text-xs" />
        <SelectContent>
          {pageSizeOptions.map((size) => (
            <SelectItem key={size} id={String(size)} textValue={String(size)}>
              {size}
            </SelectItem>
          ))}
        </SelectContent>
      </SelectRoot>
    </div>
  );

  // ── Page nav controls (shared between both layouts) ───────────────────────
  const pageControls = (
    <div className="flex items-center gap-1">
      {/* Previous */}
      <button
        type="button"
        onClick={handlePrev}
        disabled={page <= 1}
        aria-label="Previous page"
        aria-disabled={page <= 1}
        className={cn(
          'flex size-8 items-center justify-center rounded-lg outline-none transition-colors',
          'focus-visible:ring-2 focus-visible:ring-primary',
          'hover:bg-sidebar-accent disabled:cursor-not-allowed disabled:opacity-40',
        )}
      >
        <ChevronLeft className="size-3.5" aria-hidden="true" />
      </button>

      {pageList.map((item, idx) =>
        item === '…' ? (
          <span
            key={`ellipsis-${idx}`}
            aria-hidden="true"
            className="flex size-8 items-center justify-center text-sm text-muted"
          >
            …
          </span>
        ) : (
          <PageButton
            key={item}
            page={item}
            isActive={item === page}
            onClick={() => onPageChange(item)}
          />
        ),
      )}

      {/* Next */}
      <button
        type="button"
        onClick={handleNext}
        disabled={page >= totalPages}
        aria-label="Next page"
        aria-disabled={page >= totalPages}
        className={cn(
          'flex size-8 items-center justify-center rounded-lg outline-none transition-colors',
          'focus-visible:ring-2 focus-visible:ring-primary',
          'hover:bg-sidebar-accent disabled:cursor-not-allowed disabled:opacity-40',
        )}
      >
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );

  // ── Summary text ──────────────────────────────────────────────────────────
  const summaryText = totalCount === 0
    ? 'No items'
    : `Showing ${firstItem}–${lastItem} of ${totalCount.toLocaleString()} item${totalCount !== 1 ? 's' : ''}`;

  if (isMobile) {
    return (
      <nav
        aria-label="Pagination"
        className={cn(
          'flex flex-col items-center gap-2.5 border-t border-border bg-surface px-4 py-3',
          className,
        )}
      >
        {pageControls}
        {pageSizeSelector}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        'flex flex-wrap items-center gap-4 border-t border-border bg-surface px-6 py-3',
        className,
      )}
    >
      {pageSizeSelector}

      {/* ── Page controls + summary (right) ─────── */}
      <div className="ml-auto flex flex-wrap items-center gap-3">
        {pageControls}

        {/* Summary */}
        <p className="whitespace-nowrap text-xs text-muted" aria-live="polite">
          {summaryText}
        </p>
      </div>
    </nav>
  );
};
