import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMutationStatus, PUBLISH_TIMEOUT_ERROR } from '../use-mutation-status';

afterEach(() => { vi.useRealTimers(); });

describe('useMutationStatus', () => {
  it('isUncertain starts as false', () => {
    const { result } = renderHook(() => useMutationStatus());
    expect(result.current.isUncertain).toBe(false);
  });

  it('raceWithTimeout resolves when the promise settles before 8 s', async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useMutationStatus());

    const fastPromise = Promise.resolve({ success: true });
    let resolved: { success: boolean } | undefined;

    await act(async () => {
      resolved = await result.current.raceWithTimeout(fastPromise);
    });

    expect(resolved).toEqual({ success: true });
    expect(result.current.isUncertain).toBe(false);
  });

  it('sets isUncertain to true and rejects with PUBLISH_TIMEOUT_ERROR after 8 s', async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useMutationStatus());

    const neverResolving = new Promise<never>(() => {});
    let caughtError: Error | undefined;

    act(() => {
      result.current
        .raceWithTimeout(neverResolving)
        .catch((err: Error) => { caughtError = err; });
    });

    await act(async () => { await vi.advanceTimersByTimeAsync(8_000); });

    expect(result.current.isUncertain).toBe(true);
    expect(caughtError?.message).toBe(PUBLISH_TIMEOUT_ERROR);
  });

  it('clearUncertain resets isUncertain to false', async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useMutationStatus());

    act(() => {
      result.current.raceWithTimeout(new Promise<never>(() => {})).catch(() => {});
    });
    await act(async () => { await vi.advanceTimersByTimeAsync(8_000); });
    expect(result.current.isUncertain).toBe(true);

    act(() => { result.current.clearUncertain(); });
    expect(result.current.isUncertain).toBe(false);
  });

  it('clearUncertain cancels the pending timeout before it fires', async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useMutationStatus());

    let rejected = false;
    act(() => {
      result.current
        .raceWithTimeout(new Promise<never>(() => {}))
        .catch(() => { rejected = true; });
    });

    act(() => { result.current.clearUncertain(); });
    await act(async () => { await vi.advanceTimersByTimeAsync(8_000); });

    expect(rejected).toBe(false);
    expect(result.current.isUncertain).toBe(false);
  });
});
