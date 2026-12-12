import { describe, it, expect } from 'vitest'
import { act, waitFor, renderHookWithProviders } from '@/test-utils/render'
import { createContentItem } from '@/test-utils/factories/content-item'
import { useContentDetailParam } from '../use-content-detail-param'

const OPTIONS = {
  initialPath: '/workspaces/workspace-alpha/content',
  routePath: '/workspaces/:workspaceId/content',
}

describe('useContentDetailParam', () => {
  it('contentId is null when no param is in the URL', () => {
    const { result } = renderHookWithProviders(() => useContentDetailParam(), OPTIONS)
    expect(result.current.contentId).toBeNull()
  })

  it('contentId is populated from the initial URL', () => {
    const { result } = renderHookWithProviders(() => useContentDetailParam(), {
      initialPath: '/workspaces/workspace-alpha/content?contentId=alpha-5',
      routePath: '/workspaces/:workspaceId/content',
    })
    expect(result.current.contentId).toBe('alpha-5')
  })

  it('handleOpenDetail sets contentId to the item id', async () => {
    const item = createContentItem({ id: 'alpha-7' })
    const { result } = renderHookWithProviders(() => useContentDetailParam(), OPTIONS)
    act(() => {
      result.current.handleOpenDetail(item)
    })
    await waitFor(() => {
      expect(result.current.contentId).toBe('alpha-7')
    })
  })

  it('handleCloseDetail removes the contentId param', async () => {
    const item = createContentItem({ id: 'alpha-7' })
    const { result } = renderHookWithProviders(() => useContentDetailParam(), OPTIONS)
    act(() => {
      result.current.handleOpenDetail(item)
    })
    await waitFor(() => expect(result.current.contentId).toBe('alpha-7'))

    act(() => {
      result.current.handleCloseDetail()
    })
    await waitFor(() => {
      expect(result.current.contentId).toBeNull()
    })
  })
})
