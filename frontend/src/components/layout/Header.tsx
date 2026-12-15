import {
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  User,
} from 'lucide-react';
import { type FormEvent, type RefObject, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, useCurrentUser } from '../../hooks/useAuth';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { getInitials } from '../../utils/getInitials';
import { readFilters, toSearchParams } from '../../utils/noteFilters';

const getTitle = (path: string) => {
  if (path === '/') return 'Dashboard';
  if (path === '/notes') return 'My Notes';
  if (path === '/profile') return 'Profile';
  if (path === '/notes/new') return 'New Note';
  return 'Edit Note';
};

const iconButton =
  'size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900';

const menuItem =
  'flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-sm font-medium';

interface HeaderProps {
  /** Desktop: the sidebar shows only icons. */
  sidebarCollapsed: boolean;
  /** Phone and tablet: the drawer is open. */
  drawerOpen: boolean;
  onToggleSidebar: () => void;
  onOpenDrawer: () => void;
  drawerButtonRef: RefObject<HTMLButtonElement | null>;
}

export default function Header({
  sidebarCollapsed,
  drawerOpen,
  onToggleSidebar,
  onOpenDrawer,
  drawerButtonRef,
}: HeaderProps) {
  const user = useCurrentUser();
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  // Close the account menu when the person clicks anywhere else.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [menuOpen]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const params = toSearchParams({ ...readFilters(new URLSearchParams()), search });
    navigate({ pathname: '/notes', search: new URLSearchParams(params).toString() });
    setSearch('');
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      await logout(); // ProtectedRoute then sends the user to /login
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-2 gap-y-3 border-b border-slate-200 bg-white/90 px-3 py-3 backdrop-blur sm:gap-x-3 sm:px-6">
      <button
        ref={drawerButtonRef}
        type="button"
        aria-label="Open menu"
        aria-controls="app-sidebar"
        aria-expanded={drawerOpen}
        onClick={onOpenDrawer}
        className={`${iconButton} inline-flex lg:hidden`}
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-controls="app-sidebar"
        aria-expanded={!sidebarCollapsed}
        onClick={onToggleSidebar}
        className={`${iconButton} hidden lg:inline-flex`}
      >
        {sidebarCollapsed ? (
          <PanelLeftOpen className="size-5" aria-hidden="true" />
        ) : (
          <PanelLeftClose className="size-5" aria-hidden="true" />
        )}
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-extrabold tracking-tight sm:text-xl">
          {getTitle(pathname)}
        </p>
        {/* <p className="hidden text-xs whitespace-nowrap text-slate-500 sm:block">
          {new Date().toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </p> */}
      </div>

      <form
        onSubmit={handleSearch}
        className="relative order-last basis-full md:order-none md:basis-56 xl:basis-80"
      >
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Search all notes"
          placeholder="Search notes and press Enter"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="min-h-11 w-full rounded-full border border-slate-200 bg-slate-100 pr-4 pl-10 text-sm focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100 focus:outline-none"
        />
      </form>

      <Link
        to="/notes/new"
        aria-label="New Note"
        className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-full bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 sm:px-4"
      >
        <Plus className="size-5 sm:size-4" aria-hidden="true" />
        <span className="hidden sm:inline">New Note</span>
      </Link>

      <div
        ref={accountRef}
        className="relative"
        onKeyDown={(event) => event.key === 'Escape' && setMenuOpen(false)}
      >
        <button
          type="button"
          aria-label="Account menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white p-1 xl:pr-3"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
            {getInitials(user.name)}
          </span>
          <span className="hidden max-w-32 truncate text-sm font-semibold xl:block">
            {user.name}
          </span>
          <ChevronDown className="hidden size-4 text-slate-500 xl:block" aria-hidden="true" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-60 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
            <div className="border-b border-slate-100 px-3 py-2">
              <p className="truncate text-sm font-bold">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
            <Link
              to="/profile"
              onClick={() => setMenuOpen(false)}
              className={`${menuItem} mt-1 hover:bg-slate-100`}
            >
              <User className="size-4" aria-hidden="true" />
              Profile
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className={`${menuItem} text-red-700 hover:bg-red-50`}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
