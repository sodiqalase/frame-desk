// Tracks uncertain publish mutations (Scenario C).
//
// When a publish request times out before a response arrives, the actual server
// outcome is unknown. This hook provides:
//   • raceWithTimeout — wraps a promise with an 8s client-side deadline.
//     If the deadline fires first, isUncertain becomes true.
//   • clearUncertain — called when the user clicks "Re-check status".

import { useState, useRef } from 'react';

/** How long (ms) to wait for a publish response before marking status UNCERTAIN. */
const PUBLISH_TIMEOUT_MS = 8_000;

interface UseMutationStatusResult {
  /** True when the publish request timed out and the real outcome is unknown. */
  isUncertain: boolean;
  /**
   * Wraps `promise` in a race against PUBLISH_TIMEOUT_MS.
   * If the timeout fires first, sets `isUncertain = true` and rejects
   * with `Error('PUBLISH_TIMEOUT')`.
   */
  raceWithTimeout: <T>(promise: Promise<T>) => Promise<T>;
  /** Clears the uncertain flag — call when user dismisses or re-checks. */
  clearUncertain: () => void;
}

export const useMutationStatus = (): UseMutationStatusResult => {
  const [isUncertain, setIsUncertain] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const raceWithTimeout = <T>(promise: Promise<T>): Promise<T> => {
    // Clear any in-flight timer from a previous attempt.
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsUncertain(false);

    return new Promise<T>((resolve, reject) => {
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null;
        setIsUncertain(true);
        reject(new Error('PUBLISH_TIMEOUT'));
      }, PUBLISH_TIMEOUT_MS);

      promise.then(
        (result) => {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }
          resolve(result);
        },
        (err: unknown) => {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }
          // Wrap non-Error rejections so the caller can safely do `err instanceof Error`.
          reject(err instanceof Error ? err : new Error(String(err)));
        },
      );
    });
  };

  const clearUncertain = () => {
    setIsUncertain(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  return { isUncertain, raceWithTimeout, clearUncertain };
};
