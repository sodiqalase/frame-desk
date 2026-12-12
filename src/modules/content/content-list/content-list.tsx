import { lazy, Suspense } from 'react';

const ContentDetail = lazy(() =>
  import('@/modules/content/content-detail/content-detail').then((m) => ({
    default: m.ContentDetail,
  })),
);

import { ContentCardList } from './components/content-card-list/content-card-list';
import { ContentFilters } from './components/content-filters/content-filters';
import { ContentTable } from './components/content-table/content-table';
import { RowActionsSheet } from './components/row-actions-sheet/row-actions-sheet';
import { useContentList } from './hooks/use-content-list';

export const ContentList = () => {
  const {
    workspaceId,
    permissions,
    isMobile,
    filters,
    setFilters,
    clearFilters,
    hasActiveFilters,
    localSearch,
    handleSearchChange,
    items,
    isLoading,
    isError,
    refetch,
    totalCount,
    page,
    pageSize,
    setPage,
    setPageSize,
    contentId,
    actionSheetItem,
    handleRowPress,
    handleOpenDetail,
    handleCloseDetail,
    handleDismissActionSheet,
    downgradeToViewer,
  } = useContentList();

  return (
    <div className="flex w-full min-w-0">
      <div className="flex min-w-0 flex-1 flex-col">

        <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-base font-semibold text-heading">Content</h1>
            <div className="mt-0.5 h-4">
              {isLoading ? (
                <div className="h-3 w-16 animate-pulse rounded bg-neutral-100" aria-hidden="true" />
              ) : (
                <p className="text-xs text-muted">
                  {totalCount.toLocaleString()} item{totalCount !== 1 ? 's' : ''}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="sticky top-0 z-10 border-b border-border bg-surface px-4 py-3 sm:static sm:px-6">
          <ContentFilters
            filters={filters}
            onFiltersChange={setFilters}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
            localSearch={localSearch}
            handleSearchChange={handleSearchChange}
          />
        </div>

        {isMobile ? (
          <ContentCardList
            items={items}
            isLoading={isLoading}
            isError={isError}
            hasFilters={hasActiveFilters}
            skeletonRows={Math.min(pageSize, 6)}
            onCardPress={handleRowPress}
            onRetry={refetch}
            onClearFilters={clearFilters}
            totalCount={totalCount}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        ) : (
          <ContentTable
            items={items}
            isLoading={isLoading}
            isError={isError}
            hasFilters={hasActiveFilters}
            skeletonRows={Math.min(pageSize, 10)}
            onRowPress={handleRowPress}
            onRetry={refetch}
            onClearFilters={clearFilters}
            totalCount={totalCount}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        )}
      </div>

      {isMobile && actionSheetItem && (
        <RowActionsSheet
          item={actionSheetItem}
          onViewDetails={(item) => {
            handleDismissActionSheet();
            handleOpenDetail(item);
          }}
          onClose={handleDismissActionSheet}
        />
      )}

      {contentId && permissions && (
        <Suspense fallback={null}>
          <ContentDetail
            workspaceId={workspaceId}
            contentId={contentId}
            permissions={permissions}
            onPermissionForbidden={downgradeToViewer}
            onClose={handleCloseDetail}
          />
        </Suspense>
      )}
    </div>
  );
};
