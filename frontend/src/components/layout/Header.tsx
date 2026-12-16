import { Link } from 'react-router-dom';
import { useAuth, useCurrentUser } from '../../hooks/useAuth';
import { buttonClasses } from '../common/buttonClasses';
import UserMenu from './UserMenu';

export default function Header() {
  const user = useCurrentUser();
  const { logout } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold whitespace-nowrap">
          <img src="/favicon.svg" alt="" className="size-7" />
          Notes App
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/notes/new" className={`${buttonClasses()} whitespace-nowrap`}>
            New Note
          </Link>
          <UserMenu user={user} onLogout={logout} />
        </div>
      </div>
    </header>
  );
}
