// ContentList — main feature page. Renders a filtered, paginated table of
// content items for the current workspace.
//
// Filter state lives in URL search params (useContentFilters) so the view is
// shareable and browser-back navigable.
// Search input is debounced 300ms inside ContentFilters.
// Page / page-size live in URL search params too.
//
// Mobile layout: ContentCardList replaces ContentTable. Tapping a card opens
// RowActionsSheet (bottom sheet) with "View details". Tapping "View details"
// sets ?contentId= to open ContentDetail full-screen.

import { lazy, Suspense, useEffect, useState } from 'react';
import { useNavigation, useSearchParams } from 'react-router';

const ContentDetail = lazy(() =>
  import('@/modules/content/content-detail/content-detail').then((m) => ({
    default: m.ContentDetail,
  })),
);

import { CONTENT_PAGE_SIZE } from '@/modules/content/shared/constants';
import type { ContentItem } from '@/modules/content/shared/types';
import { useIsMobile } from '@/shared/hooks/use-is-mobile';
import { useWorkspaceContext } from '@/shared/hooks/use-workspace-context';

import { useContentListApi } from './api/use-content-list-api';
import { useContentFilters } from './hooks/use-content-filters';
import { ContentCardList } from './components/content-card-list/content-card-list';
import { ContentFilters } from './components/content-filters/content-filters';
import { ContentTable } from './components/content-table/content-table';
import { RowActionsSheet } from './components/row-actions-sheet/row-actions-sheet';


// ─── ContentList ──────────────────────────────────────────────────────────────

export const ContentList = () => {
  // workspaceId, permissions and permission-loading state are injected by
  // AppShell via <Outlet context={…}>. useWorkspaceContext() is the typed
  // consumer — modules never import from app/.
  const { workspaceId, permissions, permissionsLoading, refetchPermissions } = useWorkspaceContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const isMobile = useIsMobile();

  // Filters from URL search params.
  const { filters, setFilters, clearFilters, hasActiveFilters } = useContentFilters();

  // Pagination state in URL search params.
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'));
  const pageSize = Number(searchParams.get('pageSize') ?? String(CONTENT_PAGE_SIZE));
  const validPageSize = [10, 20, 50].includes(pageSize) ? pageSize : CONTENT_PAGE_SIZE;

  const setPage = (p: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (p === 1) next.delete('page');
      else next.set('page', String(p));
      return next;
    }, { replace: true });
  };

  const setPageSize = (ps: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('pageSize', String(ps));
      next.delete('page'); // reset to page 1
      return next;
    }, { replace: true });
  };

  const { connection, isLoading, isError, refetch } = useContentListApi(
    workspaceId,
    filters,
    page,
    validPageSize,
  );

  // Show the skeleton while content is loading or while workspace permissions
  // are still being fetched (first visit to a workspace).
  const navigation = useNavigation();
  const isWorkspaceSwitching =
    navigation.state === 'loading' &&
    navigation.location?.pathname.match(/\/workspaces\/([^/]+)/)?.[1] !== workspaceId;

  const showSkeleton = isLoading || isWorkspaceSwitching || permissionsLoading;

  // ?contentId= drives the detail drawer / full-screen detail on mobile.
  const contentId = searchParams.get('contentId');

  // Mobile: track which item's action sheet is open.
  const [actionSheetItem, setActionSheetItem] = useState<ContentItem | null>(null);

  const handleOpenDetail = (item: ContentItem) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('contentId', item.id);
      return next;
    });
  };

  const handleCloseDetail = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('contentId');
      return next;
    });
  };

  // Desktop: clicking a row opens the detail directly.
  // Mobile: clicking a card opens the action sheet first.
  const handleRowPress = (item: ContentItem) => {
    if (isMobile) {
      setActionSheetItem(item);
    } else {
      handleOpenDetail(item);
    }
  };

  // Update document title on workspace change.
  useEffect(() => {
    document.title = `Content — FrameDesk`;
    return () => { document.title = 'FrameDesk'; };
  }, [workspaceId]);

  const totalCount = connection?.totalCount ?? 0;

  return (
    <div className="flex w-full min-w-0">
      {/* ── Main list pane ──────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Page header */}
        <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-base font-semibold text-heading">Content</h1>
            <div className="mt-0.5 h-4">
              {showSkeleton ? (
                <div className="h-3 w-16 animate-pulse rounded bg-neutral-100" aria-hidden="true" />
              ) : (
                <p className="text-xs text-muted">
                  {totalCount.toLocaleString()} item{totalCount !== 1 ? 's' : ''}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Filters — sticky below the app bar on mobile */}
        <div className="sticky top-0 z-10 border-b border-border bg-surface px-4 py-3 sm:static sm:px-6">
          <ContentFilters
            filters={filters}
            onFiltersChange={setFilters}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
          />
        </div>

        {/* Mobile: card list / Desktop: table */}
        {isMobile ? (
          <ContentCardList
            items={connection?.items ?? []}
            isLoading={showSkeleton}
            isError={isError && !showSkeleton}
            hasFilters={hasActiveFilters}
            skeletonRows={Math.min(validPageSize, 6)}
            onCardPress={handleRowPress}
            onRetry={refetch}
            onClearFilters={clearFilters}
            totalCount={totalCount}
            page={page}
            pageSize={validPageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        ) : (
          <ContentTable
            items={connection?.items ?? []}
            isLoading={showSkeleton}
            isError={isError && !showSkeleton}
            hasFilters={hasActiveFilters}
            skeletonRows={Math.min(validPageSize, 10)}
            onRowPress={handleRowPress}
            onRetry={refetch}
            onClearFilters={clearFilters}
            totalCount={totalCount}
            page={page}
            pageSize={validPageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        )}
      </div>

      {/* ── Mobile action sheet ──────────────────────────── */}
      {isMobile && actionSheetItem && (
        <RowActionsSheet
          item={actionSheetItem}
          onViewDetails={(item) => {
            setActionSheetItem(null);
            handleOpenDetail(item);
          }}
          onClose={() => setActionSheetItem(null)}
        />
      )}

      {/* ── Detail drawer (desktop) / full-screen (mobile) ── */}
      {/* Only open ContentDetail once permissions are known — prevents a null permissions flash. */}
      {/* Suspense fallback is null — the panel is an overlay so a blank mount is imperceptible. */}
      {contentId && permissions && (
        <Suspense fallback={null}>
          <ContentDetail
            workspaceId={workspaceId}
            contentId={contentId}
            permissions={permissions}
            refetchPermissions={refetchPermissions}
            onClose={handleCloseDetail}
          />
        </Suspense>
      )}
    </div>
  );
};
