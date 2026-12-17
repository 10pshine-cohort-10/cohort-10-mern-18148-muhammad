import { Outlet } from 'react-router-dom';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import '../components/layout/theme.css';
import { useSidebar } from '../hooks/useSidebar';

/** The shell of every logged-in screen: sidebar, header on top, the current page below. */
export default function MainLayout() {
  const sidebar = useSidebar();

  return (
    <div className="app-shell flex min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to content
      </a>

      <Sidebar
        collapsed={sidebar.collapsed}
        mobileOpen={sidebar.mobileOpen}
        onClose={sidebar.dismissMobile}
        onNavigate={sidebar.closeMobile}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          sidebarCollapsed={sidebar.collapsed}
          drawerOpen={sidebar.mobileOpen}
          onToggleSidebar={sidebar.toggleCollapsed}
          onOpenDrawer={sidebar.openMobile}
          drawerButtonRef={sidebar.menuButtonRef}
        />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 focus:outline-none sm:px-6 sm:py-7"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
