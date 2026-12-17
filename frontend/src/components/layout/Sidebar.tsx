import { FileText, LayoutGrid, User, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid },
  { to: '/notes', label: 'Notes', icon: FileText },
  { to: '/profile', label: 'Profile', icon: User },
];

interface SidebarProps {
  /** Desktop only: show just the icons. */
  collapsed: boolean;
  /** Phone and tablet only: the drawer is open. */
  mobileOpen: boolean;
  onClose: () => void;
  onNavigate: () => void;
}

/**
 * Desktop (lg+): docked on the left, full width or icons only.
 * Phone and tablet: a drawer that slides over the page.
 */
export default function Sidebar({ collapsed, mobileOpen, onClose, onNavigate }: SidebarProps) {
  const closeButton = useRef<HTMLButtonElement>(null);

  // Move the focus into the drawer once it has started to appear (a hidden element cannot take focus).
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const timer = setTimeout(() => closeButton.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [mobileOpen]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-slate-900/40 transition-opacity duration-200 motion-reduce:transition-none lg:hidden ${
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl transition-[transform,visibility] duration-200 motion-reduce:transition-none lg:visible lg:sticky lg:top-0 lg:z-20 lg:h-dvh lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:shadow-none lg:transition-[width] ${
          mobileOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        } ${collapsed ? 'lg:w-[4.5rem]' : 'lg:w-64'}`}
      >
        <div
          className={`flex h-[4.375rem] shrink-0 items-center gap-2 px-4 ${
            collapsed ? 'lg:justify-center lg:px-0' : 'lg:px-5'
          }`}
        >
          <Link
            to="/"
            onClick={onNavigate}
            aria-label="Notes App, go to the dashboard"
            className="flex min-w-0 items-center gap-3 rounded-lg text-lg font-extrabold"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <FileText className="size-5" aria-hidden="true" />
            </span>
            <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>Notes App</span>
          </Link>

          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="ml-auto inline-flex size-10 cursor-pointer items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto p-3">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={onNavigate}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition-colors ${
                  collapsed ? 'lg:justify-center lg:px-0' : ''
                } ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              <span className={collapsed ? 'lg:sr-only' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
