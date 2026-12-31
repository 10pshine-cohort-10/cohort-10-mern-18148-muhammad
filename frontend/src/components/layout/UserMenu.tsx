import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router-dom';
import type { User } from '../../types/auth';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { getInitials } from '../../utils/getInitials';

const itemClasses = 'block w-full px-4 py-2 text-left text-sm hover:bg-slate-100';

interface UserMenuProps {
  user: User;
  onLogout: () => Promise<void>;
}

/** Avatar button that opens Profile / Log out. Closes on Escape, outside click and navigation. */
export default function UserMenu({ user, onLogout }: UserMenuProps) {
  const { pathname } = useLocation();
  // Remembering *where* the menu was opened closes it automatically when the route changes.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const open = openedAt === pathname;

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpenedAt(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpenedAt(null);
      buttonRef.current?.focus();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await onLogout(); // ProtectedRoute then sends the user to /login
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoggingOut(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-label={`Account menu for ${user.name}`}
        onClick={() => setOpenedAt(open ? null : pathname)}
        className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700 hover:bg-brand-200 focus-visible:outline-2 focus-visible:outline-brand-600"
      >
        {getInitials(user.name)}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-md border border-slate-200 bg-white py-1 shadow-lg">
          <div className="border-b border-slate-200 px-4 py-2">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <Link to="/profile" className={itemClasses} onClick={() => setOpenedAt(null)}>
            Profile
          </Link>
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className={itemClasses}
          >
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      )}
    </div>
  );
}
