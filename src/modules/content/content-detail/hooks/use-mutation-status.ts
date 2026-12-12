import { useState, useRef } from 'react';

import type { UseMutationStatusResult } from './types';

const PUBLISH_TIMEOUT_MS = 8_000;

export const PUBLISH_TIMEOUT_ERROR = 'PUBLISH_TIMEOUT';

export const useMutationStatus = (): UseMutationStatusResult => {
  const [isUncertain, setIsUncertain] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const raceWithTimeout = <T>(promise: Promise<T>): Promise<T> => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsUncertain(false);

    return new Promise<T>((resolve, reject) => {
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null;
        setIsUncertain(true);
        reject(new Error(PUBLISH_TIMEOUT_ERROR));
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
