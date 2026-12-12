import { ChevronLeft, ChevronRight } from 'lucide-react';

import {
  SelectRoot,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from '@/design-system/components/select/select';
import { useIsMobile } from '@/shared/hooks/use-is-mobile';
import { cn } from '@/shared/lib/cn';

export interface PaginationProps {
  totalCount: number;
  page: number;
  pageSize: number;
  pageSizeOptions?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  className?: string;
}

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

import { PAGE_SIZE_OPTIONS } from './constants';
export { PAGE_SIZE_OPTIONS };

export const Pagination = ({
  totalCount,
  page,
  pageSize,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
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

  const pageSizeSelector = (
    <div className="flex items-center gap-2">
      <span className="whitespace-nowrap text-xs text-muted">Rows per page</span>
      <SelectRoot
        aria-label="Rows per page"
        selectedKey={String(pageSize)}
        onSelectionChange={(key) => {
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

  const pageControls = (
    <div className="flex items-center gap-1">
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

      <div className="ml-auto flex flex-wrap items-center gap-3">
        {pageControls}

        <p className="whitespace-nowrap text-xs text-muted" aria-live="polite">
          {summaryText}
        </p>
      </div>
    </nav>
  );
};
