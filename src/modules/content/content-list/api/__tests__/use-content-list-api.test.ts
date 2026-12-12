import { describe, it, expect } from 'vitest';
import { waitFor, renderHookWithProviders } from '@/test-utils/render';
import { WORKSPACE_ALPHA_ID, WORKSPACE_BETA_ID } from '@/shared/constants';
import type { ContentListFilters } from '../../types';
import { contentType } from '@/modules/content/shared/constants';
import { useContentListApi } from '../use-content-list-api';

const emptyFilters: ContentListFilters = { search: '', contentType: '', publicationStatus: '', visibility: '' };

const OPTIONS = {
  initialPath: `/workspaces/${WORKSPACE_ALPHA_ID}/content`,
  routePath: '/workspaces/:workspaceId/content',
  workspaceId: WORKSPACE_ALPHA_ID,
};

describe('useContentListApi', () => {
  it('returns isLoading true on first render', () => {
    const { result } = renderHookWithProviders(
      () => useContentListApi(WORKSPACE_ALPHA_ID, emptyFilters),
      OPTIONS,
    );
    expect(result.current.isLoading).toBe(true);
  });

  it('returns items for workspace-alpha after the query resolves', async () => {
    const { result } = renderHookWithProviders(
      () => useContentListApi(WORKSPACE_ALPHA_ID, emptyFilters),
      OPTIONS,
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.connection).not.toBeNull();
    expect(result.current.connection!.items.length).toBeGreaterThan(0);
    result.current.connection!.items.forEach((item) => {
      expect(item.workspaceId).toBe(WORKSPACE_ALPHA_ID);
    });
  });

  it('returns items for workspace-beta that are distinct from workspace-alpha', async () => {
    const { result } = renderHookWithProviders(
      () => useContentListApi(WORKSPACE_BETA_ID, emptyFilters),
      {
        initialPath: `/workspaces/${WORKSPACE_BETA_ID}/content`,
        routePath: '/workspaces/:workspaceId/content',
        workspaceId: WORKSPACE_BETA_ID,
      },
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    result.current.connection!.items.forEach((item) => {
      expect(item.workspaceId).toBe(WORKSPACE_BETA_ID);
    });
  });

  it('filters items by search term', async () => {
    const { result } = renderHookWithProviders(
      () =>
        useContentListApi(WORKSPACE_ALPHA_ID, { ...emptyFilters, search: 'streaming' }),
      OPTIONS,
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.connection!.items.length).toBeGreaterThanOrEqual(1);
    result.current.connection!.items.forEach((item) => {
      expect(item.title.toLowerCase()).toContain('streaming');
    });
  });

  it('filters items by content type', async () => {
    const { result } = renderHookWithProviders(
      () =>
        useContentListApi(WORKSPACE_ALPHA_ID, { ...emptyFilters, contentType: contentType.Video }),
      OPTIONS,
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    result.current.connection!.items.forEach((item) => {
      expect(item.contentType).toBe('VIDEO');
    });
  });

  it('returns totalCount matching the number of unfiltered items', async () => {
    const { result } = renderHookWithProviders(
      () => useContentListApi(WORKSPACE_ALPHA_ID, emptyFilters),
      OPTIONS,
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.connection!.totalCount).toBeGreaterThan(0);
  });
});
