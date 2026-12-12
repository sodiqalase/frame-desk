import { describe, it, expect, afterEach } from 'vitest';
import { act, waitFor, renderHookWithProviders } from '@/test-utils/render';
import { WORKSPACE_ALPHA_ID } from '@/shared/constants';
import {
  scenarioFlag,
  setScenarioFlag,
  clearAllFlags,
} from '@/shared/lib/graphql-mock-flags';
import { useContentActionsApi } from '../use-content-actions-api';

const OPTIONS = {
  initialPath: `/workspaces/${WORKSPACE_ALPHA_ID}/content`,
  routePath: '/workspaces/:workspaceId/content',
  workspaceId: WORKSPACE_ALPHA_ID,
};

afterEach(() => { clearAllFlags(); });

describe('useContentActionsApi', () => {
  it('publish resolves with success: true and PUBLISHED status by default', async () => {
    const { result } = renderHookWithProviders(() => useContentActionsApi(), OPTIONS);

    let publishResult: Awaited<ReturnType<typeof result.current.publish>> | undefined;
    await act(async () => {
      publishResult = await result.current.publish(WORKSPACE_ALPHA_ID, 'alpha-2');
    });

    expect(publishResult!.success).toBe(true);
    expect(publishResult!.content?.publicationStatus).toBe('PUBLISHED');
  });

  it('publish resolves with success: false and PERMISSION_DENIED when the flag is active', async () => {
    setScenarioFlag(scenarioFlag.PublishPermissionDenied);
    const { result } = renderHookWithProviders(() => useContentActionsApi(), OPTIONS);

    let publishResult: Awaited<ReturnType<typeof result.current.publish>> | undefined;
    await act(async () => {
      publishResult = await result.current.publish(WORKSPACE_ALPHA_ID, 'alpha-2');
    });

    expect(publishResult!.success).toBe(false);
    expect(publishResult!.errorCode).toBe('PERMISSION_DENIED');
  });

  it('unpublish resolves with success: true and DRAFT status by default', async () => {
    const { result } = renderHookWithProviders(() => useContentActionsApi(), OPTIONS);

    let unpublishResult: Awaited<ReturnType<typeof result.current.unpublish>> | undefined;
    await act(async () => {
      unpublishResult = await result.current.unpublish(WORKSPACE_ALPHA_ID, 'alpha-1');
    });

    expect(unpublishResult!.success).toBe(true);
    expect(unpublishResult!.content?.publicationStatus).toBe('DRAFT');
  });

  it('isSubmitting is false when no mutation is in flight', () => {
    const { result } = renderHookWithProviders(() => useContentActionsApi(), OPTIONS);
    expect(result.current.isSubmitting).toBe(false);
  });

  it('publish reflects CONTENT_NOT_READY when that flag is active', async () => {
    setScenarioFlag(scenarioFlag.PublishNotReady);
    const { result } = renderHookWithProviders(() => useContentActionsApi(), OPTIONS);

    let publishResult: Awaited<ReturnType<typeof result.current.publish>> | undefined;
    await act(async () => {
      publishResult = await result.current.publish(WORKSPACE_ALPHA_ID, 'alpha-7');
    });

    expect(publishResult!.success).toBe(false);
    expect(publishResult!.errorCode).toBe('CONTENT_NOT_READY');
  });

  it('publish reflects FORBIDDEN when the ActionForbidden flag is active', async () => {
    setScenarioFlag(scenarioFlag.ActionForbidden);
    const { result } = renderHookWithProviders(() => useContentActionsApi(), OPTIONS);

    let publishResult: Awaited<ReturnType<typeof result.current.publish>> | undefined;
    await act(async () => {
      publishResult = await result.current.publish(WORKSPACE_ALPHA_ID, 'alpha-2');
    });

    expect(publishResult!.success).toBe(false);
    expect(publishResult!.errorCode).toBe('FORBIDDEN');
  });

  it('unpublish reflects PERMISSION_DENIED when the UnpublishPermissionDenied flag is active', async () => {
    setScenarioFlag(scenarioFlag.UnpublishPermissionDenied);
    const { result } = renderHookWithProviders(() => useContentActionsApi(), OPTIONS);

    let unpublishResult: Awaited<ReturnType<typeof result.current.unpublish>> | undefined;
    await act(async () => {
      unpublishResult = await result.current.unpublish(WORKSPACE_ALPHA_ID, 'alpha-1');
    });

    await waitFor(() => { expect(unpublishResult!.success).toBe(false); });
    expect(unpublishResult!.errorCode).toBe('PERMISSION_DENIED');
  });
});
