import { describe, it, expect } from 'vitest'
import { act, waitFor, renderHookWithProviders } from '@/test-utils/render'
import { useContentFilters } from '../use-content-filters'

const OPTIONS = {
  initialPath: '/workspaces/workspace-alpha/content',
  routePath: '/workspaces/:workspaceId/content',
}

describe('useContentFilters', () => {
  it('starts with all filters empty and hasActiveFilters false', () => {
    const { result } = renderHookWithProviders(() => useContentFilters(), OPTIONS)
    expect(result.current.filters.search).toBe('')
    expect(result.current.filters.contentType).toBe('')
    expect(result.current.filters.publicationStatus).toBe('')
    expect(result.current.filters.visibility).toBe('')
    expect(result.current.hasActiveFilters).toBe(false)
  })

  it('sets hasActiveFilters to true after a filter is applied', async () => {
    const { result } = renderHookWithProviders(() => useContentFilters(), OPTIONS)
    act(() => {
      result.current.setFilters({ contentType: 'VIDEO' })
    })
    await waitFor(() => {
      expect(result.current.hasActiveFilters).toBe(true)
    })
  })

  it('updates filters.contentType via setFilters', async () => {
    const { result } = renderHookWithProviders(() => useContentFilters(), OPTIONS)
    act(() => {
      result.current.setFilters({ contentType: 'VIDEO' })
    })
    await waitFor(() => {
      expect(result.current.filters.contentType).toBe('VIDEO')
    })
  })

  it('updates filters.publicationStatus via setFilters', async () => {
    const { result } = renderHookWithProviders(() => useContentFilters(), OPTIONS)
    act(() => {
      result.current.setFilters({ publicationStatus: 'DRAFT' })
    })
    await waitFor(() => {
      expect(result.current.filters.publicationStatus).toBe('DRAFT')
    })
  })

  it('clears all filters and resets hasActiveFilters via clearFilters', async () => {
    const { result } = renderHookWithProviders(() => useContentFilters(), OPTIONS)
    act(() => {
      result.current.setFilters({ contentType: 'VIDEO', publicationStatus: 'DRAFT' })
    })
    await waitFor(() => expect(result.current.hasActiveFilters).toBe(true))

    act(() => {
      result.current.clearFilters()
    })
    await waitFor(() => {
      expect(result.current.filters.contentType).toBe('')
      expect(result.current.filters.publicationStatus).toBe('')
      expect(result.current.hasActiveFilters).toBe(false)
    })
  })

  it('updates localSearch immediately via handleSearchChange', () => {
    const { result } = renderHookWithProviders(() => useContentFilters(), OPTIONS)
    act(() => {
      result.current.handleSearchChange('streaming')
    })
    expect(result.current.localSearch).toBe('streaming')
  })

  it('propagates the debounced search to filters.search', async () => {
    const { result } = renderHookWithProviders(() => useContentFilters(), OPTIONS)
    expect(result.current.filters.search).toBe('')
    act(() => {
      result.current.handleSearchChange('streaming')
    })
    expect(result.current.filters.search).toBe('')
    await waitFor(
      () => {
        expect(result.current.filters.search).toBe('streaming')
      },
      { timeout: 1000 },
    )
  })

  it('reads existing filter values from the initial URL', () => {
    const { result } = renderHookWithProviders(() => useContentFilters(), {
      initialPath: '/workspaces/workspace-alpha/content?contentType=ARTICLE',
      routePath: '/workspaces/:workspaceId/content',
    })
    expect(result.current.filters.contentType).toBe('ARTICLE')
    expect(result.current.hasActiveFilters).toBe(true)
  })
})
