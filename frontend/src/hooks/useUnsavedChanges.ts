import { useCallback, useEffect, useRef } from 'react';
import { useBlocker } from 'react-router-dom';

/**
 * Stops the user from losing work. `hasChanges` is a function, so it is checked at the moment
 * of leaving. Covers links, Cancel and the Back button (`blocker`, needs a data router) and
 * closing or reloading the tab (beforeunload, where the browser shows its own message).
 */
export const useUnsavedChanges = (hasChanges: () => boolean) => {
  const allowedRef = useRef(false);

  const blocker = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) =>
        !allowedRef.current && currentLocation.pathname !== nextLocation.pathname && hasChanges(),
      [hasChanges]
    )
  );

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasChanges()) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasChanges]);

  /** Call just before navigating away after a successful save. */
  const allowLeave = useCallback(() => {
    allowedRef.current = true;
  }, []);

  return { blocker, allowLeave };
};
