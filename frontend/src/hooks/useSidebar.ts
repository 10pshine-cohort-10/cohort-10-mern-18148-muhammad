import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const STORAGE_KEY = 'notes-sidebar-collapsed';
const DESKTOP_QUERY = '(min-width: 1024px)';

const readCollapsed = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false; // storage blocked: start with the sidebar open
  }
};

/**
 * State of the sidebar.
 * - Desktop (lg and up): it is docked and can be collapsed to an icon rail. The choice is remembered.
 * - Phone and tablet: it is a drawer that opens over the page and closes by itself.
 */
export function useSidebar() {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // A new page was opened: close the drawer.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMobileOpen(false);
  }

  const toggleCollapsed = useCallback(() => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    } catch {
      // storage blocked: the choice just is not remembered
    }
  }, [collapsed]);

  const openMobile = useCallback(() => setMobileOpen(true), []);

  /** The person closed the drawer (X, backdrop, Escape): put the focus back on the menu button. */
  const dismissMobile = useCallback(() => {
    setMobileOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  /** A link inside the drawer was used: the page changes, so the focus is left alone. */
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismissMobile();
    };
    document.addEventListener('keydown', onKeyDown);

    // The page behind the drawer must not scroll.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Growing the window to desktop size turns the drawer into the docked sidebar.
    const query = typeof window.matchMedia === 'function' ? window.matchMedia(DESKTOP_QUERY) : null;
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false);
    };
    query?.addEventListener('change', onChange);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      query?.removeEventListener('change', onChange);
    };
  }, [mobileOpen, dismissMobile]);

  return {
    collapsed,
    mobileOpen,
    menuButtonRef,
    toggleCollapsed,
    openMobile,
    dismissMobile,
    closeMobile,
  };
}
