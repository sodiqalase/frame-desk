import { describe, it, expect } from 'vitest'
import { act, waitFor, renderHookWithProviders } from '@/test-utils/render'
import { CONTENT_PAGE_SIZE } from '@/modules/content/shared/constants'
import { useContentPagination } from '../use-content-pagination'

const OPTIONS = {
  initialPath: '/workspaces/workspace-alpha/content',
  routePath: '/workspaces/:workspaceId/content',
}

describe('useContentPagination', () => {
  it('defaults to page 1 and the standard page size', () => {
    const { result } = renderHookWithProviders(() => useContentPagination(), OPTIONS)
    expect(result.current.page).toBe(1)
    expect(result.current.pageSize).toBe(CONTENT_PAGE_SIZE)
  })

  it('updates page via setPage', async () => {
    const { result } = renderHookWithProviders(() => useContentPagination(), OPTIONS)
    act(() => {
      result.current.setPage(3)
    })
    await waitFor(() => {
      expect(result.current.page).toBe(3)
    })
  })

  it('resets page to 1 when setPage is called with 1', async () => {
    const { result } = renderHookWithProviders(() => useContentPagination(), {
      initialPath: '/workspaces/workspace-alpha/content?page=5',
      routePath: '/workspaces/:workspaceId/content',
    })
    expect(result.current.page).toBe(5)
    act(() => {
      result.current.setPage(1)
    })
    await waitFor(() => {
      expect(result.current.page).toBe(1)
    })
  })

  it('updates pageSize via setPageSize and resets page to 1', async () => {
    const { result } = renderHookWithProviders(() => useContentPagination(), {
      initialPath: '/workspaces/workspace-alpha/content?page=3',
      routePath: '/workspaces/:workspaceId/content',
    })
    act(() => {
      result.current.setPageSize(50)
    })
    await waitFor(() => {
      expect(result.current.pageSize).toBe(50)
      expect(result.current.page).toBe(1)
    })
  })

  it('reads page from the initial URL', () => {
    const { result } = renderHookWithProviders(() => useContentPagination(), {
      initialPath: '/workspaces/workspace-alpha/content?page=4',
      routePath: '/workspaces/:workspaceId/content',
    })
    expect(result.current.page).toBe(4)
  })

  it('defaults to page 1 for an invalid page value', () => {
    const { result } = renderHookWithProviders(() => useContentPagination(), {
      initialPath: '/workspaces/workspace-alpha/content?page=-5',
      routePath: '/workspaces/:workspaceId/content',
    })
    expect(result.current.page).toBe(1)
  })
})
