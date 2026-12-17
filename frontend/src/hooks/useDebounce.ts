import { useCallback, useEffect, useRef } from 'react';

/**
 * Returns a function that calls `callback` once the calls have stopped for `delay` ms.
 * The newest callback is used, so it never works with old values.
 */
export function useDebounce<T>(callback: (value: T) => void, delay = 300) {
  const callbackRef = useRef(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return useCallback(
    (value: T) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => callbackRef.current(value), delay);
    },
    [delay]
  );
}
